import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { db } from '@/db';
import {
  users,
  companies,
  companyMembers,
  sellerProfiles,
  buyerInvestorCompanyProfiles,
} from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

const BUCKET_NAME = 'verification_documents';
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const IMAGE_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

const DOC_TYPE_CONFIG = {
  proof_of_authority: {
    table: 'seller',
    column: 'proofOfAuthorityUrl',
  },
  additional_document: {
    table: 'seller',
    column: 'additionalDocumentUrl',
  },
  aum_statement: {
    table: 'buyer_investor_company',
    column: 'aumStatementUrl',
  },
  sec_registration: {
    table: 'buyer_investor_company',
    column: 'secRegistrationUrl',
  },
  company_logo: {
    table: 'company',
    column: 'logoUrl',
    imagesOnly: true,
    maxBytes: 5 * 1024 * 1024,
  },
  company_banner: {
    table: 'company',
    column: 'bannerUrl',
    imagesOnly: true,
    maxBytes: 5 * 1024 * 1024,
  },
};

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error('Supabase storage credentials are not configured.');
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function ensureBucketExists(supabase) {
  const { data: buckets, error } = await supabase.storage.listBuckets();
  if (error) return;
  const exists = Array.isArray(buckets) && buckets.some((b) => b.name === BUCKET_NAME);
  if (!exists) {
    await supabase.storage.createBucket(BUCKET_NAME, {
      public: true,
      fileSizeLimit: MAX_FILE_SIZE_BYTES,
    });
  }
}

export async function POST(req) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = session.sub;

    const formData = await req.formData();
    const file = formData.get('file');
    const docType = (formData.get('docType') || '').toString().trim();

    const config = DOC_TYPE_CONFIG[docType];
    if (!config) {
      return NextResponse.json({ error: 'Invalid document type.' }, { status: 400 });
    }

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'Please select a file to upload.' }, { status: 400 });
    }

    const maxBytes = config.maxBytes || MAX_FILE_SIZE_BYTES;
    if (file.size <= 0 || file.size > maxBytes) {
      return NextResponse.json(
        { error: `File size must be between 1 byte and ${Math.round(maxBytes / (1024 * 1024))} MB.` },
        { status: 400 }
      );
    }

    if (config.imagesOnly && !IMAGE_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported image type. Upload PNG, JPG, or WEBP.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Upload PDF, PNG, JPG, WEBP, DOC, or DOCX.' },
        { status: 400 }
      );
    }

    const [user] = await db
      .select({ id: users.id, role: users.role, accountType: users.accountType })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    // Authorize role matches target document slot
    if (config.table === 'seller' && user.role !== 'seller' && user.role !== 'fund_raiser') {
      return NextResponse.json({ error: 'Not allowed for your account role.' }, { status: 403 });
    }
    if (
      config.table === 'buyer_investor_company' &&
      (user.accountType !== 'company' || (user.role !== 'buyer' && user.role !== 'fund_investor'))
    ) {
      return NextResponse.json({ error: 'Not allowed for your account type.' }, { status: 403 });
    }
    if (config.table === 'company' && user.accountType !== 'company') {
      return NextResponse.json({ error: 'Only company accounts can upload company media.' }, { status: 403 });
    }

    const supabase = getSupabaseAdmin();
    await ensureBucketExists(supabase);

    const safeFileName = (file.name || 'document')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(-80);
    const storagePath = `${userId}/${docType}/${Date.now()}_${safeFileName}`;

    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error('Supabase upload error:', uploadError);
      return NextResponse.json(
        { error: uploadError.message || 'Failed to upload document.' },
        { status: 500 }
      );
    }

    const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(storagePath);
    const publicUrl = urlData?.publicUrl;

    if (!publicUrl) {
      return NextResponse.json({ error: 'Could not generate document URL.' }, { status: 500 });
    }

    // Save the URL directly into the appropriate table
    if (config.table === 'seller') {
      const [existing] = await db
        .select({ id: sellerProfiles.id })
        .from(sellerProfiles)
        .where(eq(sellerProfiles.userId, userId))
        .limit(1);

      const updateFields = { [config.column]: publicUrl, updatedAt: new Date() };
      if (existing) {
        await db.update(sellerProfiles).set(updateFields).where(eq(sellerProfiles.userId, userId));
      } else {
        await db.insert(sellerProfiles).values({ userId, ...updateFields });
      }
    } else if (config.table === 'company') {
      const [member] = await db
        .select({ companyId: companyMembers.companyId })
        .from(companyMembers)
        .where(eq(companyMembers.userId, userId))
        .limit(1);

      if (!member?.companyId) {
        return NextResponse.json({ error: 'No linked company found.' }, { status: 400 });
      }

      await db
        .update(companies)
        .set({ [config.column]: publicUrl, updatedAt: new Date() })
        .where(eq(companies.id, member.companyId));
    } else {
      const [member] = await db
        .select({ companyId: companyMembers.companyId })
        .from(companyMembers)
        .where(eq(companyMembers.userId, userId))
        .limit(1);

      if (!member?.companyId) {
        return NextResponse.json({ error: 'No linked company found.' }, { status: 400 });
      }

      const [existing] = await db
        .select({ id: buyerInvestorCompanyProfiles.id })
        .from(buyerInvestorCompanyProfiles)
        .where(eq(buyerInvestorCompanyProfiles.userId, userId))
        .limit(1);

      const updateFields = {
        companyId: member.companyId,
        [config.column]: publicUrl,
        updatedAt: new Date(),
      };
      if (existing) {
        await db
          .update(buyerInvestorCompanyProfiles)
          .set(updateFields)
          .where(eq(buyerInvestorCompanyProfiles.userId, userId));
      } else {
        await db.insert(buyerInvestorCompanyProfiles).values({ userId, ...updateFields });
      }
    }

    return NextResponse.json(
      {
        success: true,
        url: publicUrl,
        docType,
        column: config.column,
        fileName: safeFileName,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('Upload document API error:', err);
    return NextResponse.json({ error: err.message || 'Upload failed.' }, { status: 500 });
  }
}
