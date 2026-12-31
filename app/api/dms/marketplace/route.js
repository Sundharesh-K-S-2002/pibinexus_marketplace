import { db } from '../../../../db';
import {
  dmsTeasers,
  dmsProjects,
  projectCompanies,
  users,
  companies,
  companyMembers,
  investmentMandates,
  individualBuyerProfiles,
  buyerInvestorCompanyProfiles,
} from '../../../../db/schema';
import { eq, inArray } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { formatFullName } from '@/lib/user-name';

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
        firstName: users.firstName,
        lastName: users.lastName,
        companyName: companies.name,
        companyLogoUrl: companies.logoUrl,
        companyBannerUrl: companies.bannerUrl,
        companyDescriptionFromCompany: companies.description,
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
        individualBio: individualBuyerProfiles.bio,
        individualLocation: individualBuyerProfiles.location,
        foundedYear: buyerInvestorCompanyProfiles.foundedYear,
        capitalAvailable: investmentMandates.capitalAvailable,
        fundingSource: investmentMandates.fundingSource,
        teamSize: buyerInvestorCompanyProfiles.teamSize,
        timelineToCloseDays: investmentMandates.timelineToCloseDays,
        dealBreakers: investmentMandates.dealBreakers,
        buyerRole: investmentMandates.buyerRole,
        targetIndustries: investmentMandates.targetIndustries,
        revenueRange: investmentMandates.revenueRange,
        ebitdaRange: investmentMandates.ebitdaRange,
        equityRange: investmentMandates.equityRange,
        targetGeography: investmentMandates.targetGeography,
        ownershipStakeSought: investmentMandates.ownershipStakeSought,
        businessTraitsWanted: investmentMandates.businessTraitsWanted,
        managementPreference: investmentMandates.managementPreference,
        financingMethods: investmentMandates.financingMethods,
      })
      .from(users)
      .leftJoin(companyMembers, eq(users.id, companyMembers.userId))
      .leftJoin(companies, eq(companyMembers.companyId, companies.id))
      .leftJoin(investmentMandates, eq(users.id, investmentMandates.userId))
      .leftJoin(individualBuyerProfiles, eq(users.id, individualBuyerProfiles.userId))
      .leftJoin(buyerInvestorCompanyProfiles, eq(users.id, buyerInvestorCompanyProfiles.userId))
      .where(inArray(users.role, ['buyer', 'fund_investor']));

    const [activeTeasers, activeBuyersRaw] = await Promise.all([
      activeTeasersPromise,
      activeBuyersPromise,
    ]);

    const activeBuyers = activeBuyersRaw.map((buyer) => {
      const userName = formatFullName(buyer.firstName, buyer.lastName, buyer.email);
      const companyDescription =
        buyer.accountType === 'company'
          ? buyer.companyDescriptionFromCompany || ''
          : buyer.individualBio || '';
      const headquarters =
        buyer.accountType === 'company'
          ? [buyer.city, buyer.stateRegion, buyer.country].filter(Boolean).join(', ')
          : buyer.individualLocation || '';
      const location = headquarters || buyer.targetGeography || '';
      return {
        ...buyer,
        userName,
        name: buyer.companyName || userName,
        companyDescription,
        headquarters,
        location,
        // Backward-compatible aliases for existing UI components
        capitalValue: buyer.capitalAvailable,
        geography: buyer.targetGeography,
      };
    });

    return NextResponse.json({ teasers: activeTeasers, buyers: activeBuyers }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch marketplace deals:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
