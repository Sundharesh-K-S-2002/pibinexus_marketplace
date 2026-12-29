import { NextResponse } from 'next/server';
import { db } from '@/db';
import { dmsProjects, projectCompanies, companyMembers, companies, dmsTeasers } from '@/db/schema';
import { eq, inArray, and, gte } from 'drizzle-orm';
import { createClient } from '@supabase/supabase-js';
import { getSession } from '@/lib/session';

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY // Service Role required for backend storage
);

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get('companyId');
    const userId = searchParams.get('userId');
    const role = searchParams.get('role');

    if (!companyId && !userId) {
      return NextResponse.json({ error: 'Missing companyId or userId' }, { status: 400 });
    }

    const attachEmptyCounts = (projectList) =>
      (projectList || []).map((project) => ({
        ...project,
        pendingProposalsCount: 0,
        approvedDealsCount: 0,
        latestProposalTime: 0,
        pendingProposalIds: [],
      }));

    let projects = [];
    if (companyId) {
      projects = await db
        .select({
          id: dmsProjects.id,
          ownerUserId: dmsProjects.ownerUserId,
          name: dmsProjects.name,
          status: dmsProjects.status,
          projectType: dmsProjects.projectType,
          description: dmsProjects.description,
          createdAt: dmsProjects.createdAt,
          updatedAt: dmsProjects.updatedAt,
        })
        .from(dmsProjects)
        .innerJoin(projectCompanies, eq(dmsProjects.id, projectCompanies.projectId))
        .where(eq(projectCompanies.companyId, companyId));
    } else if (userId) {
      projects = await db.select().from(dmsProjects).where(eq(dmsProjects.ownerUserId, userId));
    }

    return NextResponse.json({ projects: attachEmptyCounts(projects) }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch projects:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const formData = await req.formData();
    const name = formData.get('name');
    const companyId = formData.get('companyId');
    const ownerUserId = formData.get('userId') || formData.get('ownerUserId');
    const dealType = formData.get('dealType');
    const projectType = formData.get('projectType');
    const description = formData.get('description');
    
    // Extracted teaser fields
    const businessModel = formData.get('businessModel');
    const industry = formData.get('industry');
    const subIndustry = formData.get('subIndustry');
    const yearFounded = formData.get('yearFounded');
    const numberOfEmployees = formData.get('numberOfEmployees');
    const legalStructure = formData.get('legalStructure');
    const headquarters = formData.get('headquarters');
    const operationsLocationsStr = formData.get('operationsLocations');
    const customerCount = formData.get('customerCount');
    const topCustomerRevenue = formData.get('topCustomerRevenue');
    const revenue = formData.get('revenue');
    const ebitda = formData.get('ebitda');
    const grossMargin = formData.get('grossMargin');
    const netProfit = formData.get('netProfit');
    const recurringRevenue = formData.get('recurringRevenue');
    const growthRate = formData.get('growthRate');
    const debt = formData.get('debt');
    const workingCapital = formData.get('workingCapital');
    const addBacks = formData.get('addBacks');
    const revenueBandDropdown = formData.get('revenueBandDropdown');
    const keyHighlights = formData.get('keyHighlights');
    const reasonForSale = formData.get('reasonForSale');
    const askingPrice = formData.get('askingPrice');
    const valuationExpectation = formData.get('valuationExpectation');
    const preferredBuyerTypesStr = formData.get('preferredBuyerTypes');
    const ebitdaBandDropdown = formData.get('ebitdaBandDropdown');
    const mandate = formData.get('mandate');

    const profitAndLossFile = formData.get('profitAndLossFile');
    const balanceSheetFile = formData.get('balanceSheetFile');

    if (!name || (!companyId && !ownerUserId)) {
      return NextResponse.json({ error: 'Missing name or owner identifier' }, { status: 400 });
    }

    // Prevent accidental duplicate project creation from double-clicks
    const tenSecondsAgo = new Date(Date.now() - 10000);
    let recentDuplicate = null;
    if (companyId) {
      const [dup] = await db
        .select({ id: dmsProjects.id, name: dmsProjects.name })
        .from(dmsProjects)
        .innerJoin(projectCompanies, eq(dmsProjects.id, projectCompanies.projectId))
        .where(
          and(
            eq(projectCompanies.companyId, companyId),
            eq(dmsProjects.name, name),
            gte(dmsProjects.createdAt, tenSecondsAgo)
          )
        )
        .limit(1);
      recentDuplicate = dup;
    } else if (ownerUserId) {
      const [dup] = await db
        .select()
        .from(dmsProjects)
        .where(
          and(
            eq(dmsProjects.ownerUserId, ownerUserId),
            eq(dmsProjects.name, name),
            gte(dmsProjects.createdAt, tenSecondsAgo)
          )
        )
        .limit(1);
      recentDuplicate = dup;
    }

    if (recentDuplicate) {
      return NextResponse.json({ project: recentDuplicate, duplicatePrevented: true }, { status: 200 });
    }

    // Resolve ownerUserId from company_members if only companyId was passed
    let resolvedOwnerId = ownerUserId || null;
    if (!resolvedOwnerId && companyId) {
      const [ownerMember] = await db
        .select({ userId: companyMembers.userId })
        .from(companyMembers)
        .where(eq(companyMembers.companyId, companyId))
        .limit(1);
      resolvedOwnerId = ownerMember?.userId || null;
    }

    // Parse JSON strings
    let operationsLocations = [];
    try { if (operationsLocationsStr) operationsLocations = JSON.parse(operationsLocationsStr); } catch(e){}
    let preferredBuyerTypes = [];
    try { if (preferredBuyerTypesStr) preferredBuyerTypes = JSON.parse(preferredBuyerTypesStr); } catch(e){}

    const [newProject] = await db.insert(dmsProjects).values({
      name,
      ownerUserId: resolvedOwnerId,
      projectType: dealType || projectType,
      description,
      status: 'draft'
    }).returning();

    // Link project to company ONLY when a real company exists (Zero-NULL join table)
    if (companyId) {
      await db.insert(projectCompanies).values({
        projectId: newProject.id,
        companyId,
      }).onConflictDoNothing();
    }

    // Fetch company name for the bucket folder structure
    let companyName = 'Unknown_Company';
    try {
      const [companyRecord] = await db.select({ name: companies.name }).from(companies).where(eq(companies.id, companyId));
      if (companyRecord && companyRecord.name) {
        companyName = companyRecord.name.replace(/[^a-zA-Z0-9_-]/g, '_'); // sanitize
      }
    } catch(e) {
      console.error("Could not fetch company name", e);
    }

    const uploadBaseFolder = `${companyName}/${newProject.id}`;

    // Upload files
    let profitAndLossUrl = null;
    let balanceSheetUrl = null;
    const bucketName = 'teaser_documents';

    // Helper to upload
    const uploadFile = async (file) => {
      if (!file || typeof file === 'string') return null;
      const fileName = file.name.replace(/[^a-zA-Z0-9_.-]/g, '_');
      const filePath = `${uploadBaseFolder}/${Date.now()}_${fileName}`;
      
      const buffer = Buffer.from(await file.arrayBuffer());
      const { data, error } = await supabase.storage
        .from(bucketName)
        .upload(filePath, buffer, { contentType: file.type, upsert: false });
        
      if (error) {
        console.error('File upload error:', error);
        return null;
      }
      
      const { data: publicUrlData } = supabase.storage.from(bucketName).getPublicUrl(filePath);
      return publicUrlData.publicUrl;
    };

    try {
      profitAndLossUrl = await uploadFile(profitAndLossFile);
      balanceSheetUrl = await uploadFile(balanceSheetFile);
    } catch (uploadError) {
      console.error("Failed uploading files to Supabase", uploadError);
    }

    // Create teaser with the collected details and URLs
    try {
      const { dmsTeasers } = require('@/db/schema');
      await db.insert(dmsTeasers).values({
        projectId: newProject.id,
        businessModel: businessModel || '',
        industry: industry || '',
        subIndustry: subIndustry || '',
        yearFounded: yearFounded || '',
        employees: numberOfEmployees || '',
        legalStructure: legalStructure || '',
        headquarters: headquarters || '',
        operationsLocation: operationsLocations || [],
        totalCustomerCount: customerCount ? parseInt(customerCount, 10) : null,
        topCustomerPercentRevenue: topCustomerRevenue || '',
        revenue: revenue || '',
        profitabilityEbitdaPercent: ebitda || '',
        ebitdaBand: ebitdaBandDropdown || '',
        grossMarginPercent: grossMargin || '',
        netProfit: netProfit || '',
        recurringRevenuePercent: recurringRevenue || '',
        growthRatePercent: growthRate || '',
        debtOnBusiness: debt || '',
        workingCapital: workingCapital || '',
        addBacks: addBacks || '',
        revenueBand: revenueBandDropdown || '',
        investmentMandate: mandate || '',
        businessSummary: description || '',
        keyHighlights: keyHighlights || '',
        askingPrice: askingPrice || '',
        valuationExpectation: valuationExpectation || '',
        preferredBuyerTypes: preferredBuyerTypes || [],
        reasonForSale: reasonForSale || '',
        profitAndLossUrl: profitAndLossUrl || null,
        balanceSheetUrl: balanceSheetUrl || null,
        status: 'draft'
      });
    } catch(teaserErr) {
      console.error('Failed to create initial teaser:', teaserErr);
    }

    return NextResponse.json({ project: newProject }, { status: 201 });
  } catch (error) {
    console.error('Failed to create project:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing project id' }, { status: 400 });
    }

    await db.delete(dmsTeasers).where(eq(dmsTeasers.projectId, id));
    await db.delete(dmsProjects).where(eq(dmsProjects.id, id));

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Failed to delete project:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
