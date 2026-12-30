import { db } from '../../../../db';
import { dmsTeasers, dmsProjects, projectCompanies, users, companies, companyMembers, buyerProfiles, buyerCompanyProfiles } from '../../../../db/schema';
import { eq, inArray } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const activeTeasersPromise = db
      .select({
        id: dmsTeasers.id,
        projectId: dmsTeasers.projectId,
        ownerUserId: dmsProjects.ownerUserId,
        companyId: projectCompanies.companyId,
        projectName: dmsProjects.name,
        projectType: dmsProjects.projectType,
        projectDescription: dmsProjects.description,
        name: dmsTeasers.businessSummary,
        sector: dmsTeasers.industry,
        industry: dmsTeasers.industry,
        subIndustry: dmsTeasers.subIndustry,
        geography: dmsTeasers.headquarters,
        headquarters: dmsTeasers.headquarters,
        businessModel: dmsTeasers.businessModel,
        yearFounded: dmsTeasers.yearFounded,
        legalStructure: dmsTeasers.legalStructure,
        overview: dmsTeasers.businessSummary,
        businessSummary: dmsTeasers.businessSummary,
        revenue: dmsTeasers.revenue,
        ebitda: dmsTeasers.ebitdaBand,
        ebitdaBand: dmsTeasers.ebitdaBand,
        profitabilityEbitdaPercent: dmsTeasers.profitabilityEbitdaPercent,
        grossMarginPercent: dmsTeasers.grossMarginPercent,
        netProfit: dmsTeasers.netProfit,
        recurringRevenuePercent: dmsTeasers.recurringRevenuePercent,
        growth: dmsTeasers.growthRatePercent,
        growthRatePercent: dmsTeasers.growthRatePercent,
        employees: dmsTeasers.employees,
        debtOnBusiness: dmsTeasers.debtOnBusiness,
        workingCapital: dmsTeasers.workingCapital,
        addBacks: dmsTeasers.addBacks,
        revenueBand: dmsTeasers.revenueBand,
        keyHighlights: dmsTeasers.keyHighlights,
        investmentMandate: dmsTeasers.investmentMandate,
        askingPrice: dmsTeasers.askingPrice,
        valuationExpectation: dmsTeasers.valuationExpectation,
        preferredBuyerTypes: dmsTeasers.preferredBuyerTypes,
        reasonForSale: dmsTeasers.reasonForSale,
        profitAndLossUrl: dmsTeasers.profitAndLossUrl,
        balanceSheetUrl: dmsTeasers.balanceSheetUrl,
        status: dmsTeasers.status,
      })
      .from(dmsTeasers)
      .innerJoin(dmsProjects, eq(dmsTeasers.projectId, dmsProjects.id))
      .leftJoin(projectCompanies, eq(dmsProjects.id, projectCompanies.projectId))
      .where(eq(dmsTeasers.status, 'active'));

    const activeBuyersPromise = db
      .select({
        id: users.id,
        userName: users.name,
        companyName: companies.name,
        accountType: users.accountType,
        role: users.role,
        dmsRole: users.role,
        investorType: companies.operationType,
        companyType: companies.companyType,
        verificationStatus: users.status,
        email: users.email,
        phone: users.phoneNumber,
        city: companies.city,
        country: companies.country,
        stateRegion: companies.stateRegion,
        websiteUrl: companies.websiteUrl,
        linkedinUrl: companies.linkedinUrl,
        createdAt: users.createdAt,
        companyDescription: buyerProfiles.companyDescription,
        foundedYear: buyerCompanyProfiles.foundedYear,
        headquarters: buyerProfiles.headquarters,
        capitalValue: buyerProfiles.capitalValue,
        teamSize: buyerCompanyProfiles.teamSize,
        timelineToCloseDays: buyerProfiles.timelineToCloseDays,
        dealBreakers: buyerProfiles.dealBreakers,
        buyerRole: buyerProfiles.buyerRole,
        targetIndustries: buyerProfiles.targetIndustries,
        revenueRange: buyerProfiles.revenueRange,
        ebitdaRange: buyerProfiles.ebitdaRange,
        equityRange: buyerProfiles.equityRange,
        geography: buyerProfiles.geography,
        ownershipStakeSought: buyerProfiles.ownershipStakeSought,
        businessTraitsWanted: buyerProfiles.businessTraitsWanted,
      })
      .from(users)
      .leftJoin(companyMembers, eq(users.id, companyMembers.userId))
      .leftJoin(companies, eq(companyMembers.companyId, companies.id))
      .leftJoin(buyerProfiles, eq(users.id, buyerProfiles.userId))
      .leftJoin(buyerCompanyProfiles, eq(users.id, buyerCompanyProfiles.userId))
      .where(inArray(users.role, ['buyer', 'fund_investor']));

    const [activeTeasers, activeBuyersRaw] = await Promise.all([activeTeasersPromise, activeBuyersPromise]);

    const activeBuyers = activeBuyersRaw.map((buyer) => ({
      ...buyer,
      name: buyer.companyName || buyer.userName,
      location: [buyer.city, buyer.stateRegion, buyer.country].filter(Boolean).join(', ') || buyer.geography || '',
    }));

    return NextResponse.json({ teasers: activeTeasers, buyers: activeBuyers }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch marketplace deals:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
