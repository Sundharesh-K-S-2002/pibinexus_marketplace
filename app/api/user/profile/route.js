import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, companies, companyMembers, buyerProfiles, sellerProfiles } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

function sanitizeString(val, maxLen = 1000) {
  if (val === undefined || val === null) return null;
  const s = val.toString().trim();
  return s ? s.slice(0, maxLen) : null;
}

function sanitizeStringArray(val) {
  if (Array.isArray(val)) {
    return val
      .map((item) => item?.toString().trim())
      .filter(Boolean)
      .slice(0, 30);
  }
  if (typeof val === 'string') {
    return val
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 30);
  }
  return [];
}

function sanitizeUrl(val) {
  const s = sanitizeString(val, 500);
  if (!s) return null;
  if (s.startsWith('https://') || s.startsWith('http://') || s.startsWith('/')) {
    return s;
  }
  return null;
}

function sanitizePositiveInt(val) {
  if (val === undefined || val === null || val === '') return null;
  const num = parseInt(val, 10);
  if (!Number.isFinite(num) || num < 0 || num > 3650) return null;
  return num;
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = session.sub;

    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const [joined] = await db
      .select({ company: companies })
      .from(companyMembers)
      .innerJoin(companies, eq(companyMembers.companyId, companies.id))
      .where(eq(companyMembers.userId, userId))
      .limit(1);
    const company = joined?.company || null;

    const [bp] = await db
      .select()
      .from(buyerProfiles)
      .where(eq(buyerProfiles.userId, userId))
      .limit(1);

    const [sp] = await db
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.userId, userId))
      .limit(1);

    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      dmsRole: user.role,
      accountType: user.accountType,
      status: user.status,
      verificationStatus: user.status === 'active' ? 'verified' : user.status,
      companyId: company?.id || null,
      phoneNumber: user.phoneNumber || '',
      companyType: company?.companyType || '',
      companyName: company?.name || '',
      websiteUrl: company?.websiteUrl || '',
      // Full buyer_profiles fields
      buyerProfile: bp
        ? {
            buyerRole: bp.buyerRole || '',
            secId: bp.secId || '',
            aumStatementUrl: bp.aumStatementUrl || '',
            secRegistrationUrl: bp.secRegistrationUrl || '',
            companyDescription: bp.companyDescription || '',
            foundedYear: bp.foundedYear || '',
            headquarters: bp.headquarters || '',
            capitalValue: bp.capitalValue || '',
            teamSize: bp.teamSize || '',
            keyPartners: Array.isArray(bp.keyPartners) ? bp.keyPartners : [],
            fundingSource: bp.fundingSource || '',
            targetIndustries: Array.isArray(bp.targetIndustries) ? bp.targetIndustries : [],
            revenueRange: bp.revenueRange || '',
            ebitdaRange: bp.ebitdaRange || '',
            equityRange: bp.equityRange || '',
            geography: bp.geography || '',
            ownershipStakeSought: Array.isArray(bp.ownershipStakeSought) ? bp.ownershipStakeSought : [],
            businessTraitsWanted: bp.businessTraitsWanted || '',
            managementPreference: Array.isArray(bp.managementPreference) ? bp.managementPreference : [],
            financingMethods: Array.isArray(bp.financingMethods) ? bp.financingMethods : [],
            timelineToCloseDays: bp.timelineToCloseDays ?? '',
            dealBreakers: bp.dealBreakers || '',
          }
        : null,
      // Full seller_profiles fields
      sellerProfile: sp
        ? {
            sellerRole: sp.sellerRole || '',
            licenseNumber: sp.licenseNumber || '',
            proofOfAuthorityUrl: sp.proofOfAuthorityUrl || '',
            additionalDocumentUrl: sp.additionalDocumentUrl || '',
          }
        : null,
      // Top-level convenience fields kept for existing UI compatibility
      companyDescription: bp?.companyDescription || '',
      foundedYear: bp?.foundedYear || '',
      headquarters: bp?.headquarters || '',
      teamSize: bp?.teamSize || '',
      dealBreakers: bp?.dealBreakers || '',
      timelineToCloseDays: bp?.timelineToCloseDays ?? null,
    };

    return NextResponse.json({ data: userData }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch user profile:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = session.sub;

    const [user] = await db
      .select({ id: users.id, role: users.role, accountType: users.accountType })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await req.json().catch(() => ({}));

    // Seller / Fund Raiser profile update
    if (user.role === 'seller' || user.role === 'fund_raiser') {
      const sellerValues = {
        sellerRole: sanitizeString(body.sellerRole, 120) || user.role,
        licenseNumber: sanitizeString(body.licenseNumber, 120),
        proofOfAuthorityUrl: sanitizeUrl(body.proofOfAuthorityUrl),
        additionalDocumentUrl: sanitizeUrl(body.additionalDocumentUrl),
        updatedAt: new Date(),
      };

      const [existingSeller] = await db
        .select({ id: sellerProfiles.id })
        .from(sellerProfiles)
        .where(eq(sellerProfiles.userId, userId))
        .limit(1);

      if (existingSeller) {
        await db.update(sellerProfiles).set(sellerValues).where(eq(sellerProfiles.userId, userId));
      } else {
        await db.insert(sellerProfiles).values({ userId, ...sellerValues });
      }

      return NextResponse.json(
        { success: true, message: 'Seller profile saved successfully.', data: sellerValues },
        { status: 200 }
      );
    }

    if (user.role !== 'buyer' && user.role !== 'fund_investor') {
      return NextResponse.json(
        { error: 'Unsupported account role for profile updates.' },
        { status: 403 }
      );
    }

    const isIndividual = user.accountType === 'individual';

    const values = {
      buyerRole: sanitizeString(body.buyerRole, 80) || (isIndividual ? 'Individual' : 'Company'),
      secId: sanitizeString(body.secId, 120),
      aumStatementUrl: sanitizeUrl(body.aumStatementUrl),
      secRegistrationUrl: sanitizeUrl(body.secRegistrationUrl),
      companyDescription: sanitizeString(body.companyDescription, 2000),
      foundedYear: isIndividual ? null : sanitizeString(body.foundedYear, 10),
      headquarters: sanitizeString(body.headquarters, 200),
      capitalValue: sanitizeString(body.capitalValue, 120),
      teamSize: isIndividual ? null : sanitizeString(body.teamSize, 80),
      keyPartners: isIndividual ? [] : sanitizeStringArray(body.keyPartners),
      fundingSource: sanitizeString(body.fundingSource, 200),
      targetIndustries: sanitizeStringArray(body.targetIndustries),
      revenueRange: sanitizeString(body.revenueRange, 120),
      ebitdaRange: sanitizeString(body.ebitdaRange, 120),
      equityRange: sanitizeString(body.equityRange, 120),
      geography: sanitizeString(body.geography, 200),
      ownershipStakeSought: sanitizeStringArray(body.ownershipStakeSought),
      businessTraitsWanted: sanitizeString(body.businessTraitsWanted, 1500),
      managementPreference: sanitizeStringArray(body.managementPreference),
      financingMethods: sanitizeStringArray(body.financingMethods),
      timelineToCloseDays: sanitizePositiveInt(body.timelineToCloseDays),
      dealBreakers: sanitizeString(body.dealBreakers, 1500),
      updatedAt: new Date(),
    };

    const [existing] = await db
      .select({ id: buyerProfiles.id })
      .from(buyerProfiles)
      .where(eq(buyerProfiles.userId, userId))
      .limit(1);

    if (existing) {
      await db.update(buyerProfiles).set(values).where(eq(buyerProfiles.userId, userId));
    } else {
      await db.insert(buyerProfiles).values({ userId, ...values });
    }

    return NextResponse.json(
      { success: true, message: 'Profile saved successfully.', data: values },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to update buyer profile:', error);
    return NextResponse.json({ error: 'Failed to save profile.' }, { status: 500 });
  }
}
