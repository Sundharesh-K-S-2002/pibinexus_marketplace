import { NextResponse } from 'next/server';
import { db } from '@/db';
import {
  users,
  companies,
  companyMembers,
  investmentMandates,
  individualBuyerProfiles,
  buyerInvestorCompanyProfiles,
  sellerProfiles,
} from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getSession } from '@/lib/session';
import { formatFullName } from '@/lib/user-name';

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

    const [mandate] = await db
      .select()
      .from(investmentMandates)
      .where(eq(investmentMandates.userId, userId))
      .limit(1);

    const [ibp] =
      user.accountType === 'individual' && (user.role === 'buyer' || user.role === 'fund_investor')
        ? await db
            .select()
            .from(individualBuyerProfiles)
            .where(eq(individualBuyerProfiles.userId, userId))
            .limit(1)
        : [null];

    const [bcp] =
      user.accountType === 'company'
        ? await db
            .select()
            .from(buyerInvestorCompanyProfiles)
            .where(eq(buyerInvestorCompanyProfiles.userId, userId))
            .limit(1)
        : [null];

    const [sp] = await db
      .select()
      .from(sellerProfiles)
      .where(eq(sellerProfiles.userId, userId))
      .limit(1);

    const fullName = formatFullName(user.firstName, user.lastName, user.email);
    const isCompany = user.accountType === 'company';
    const resolvedDescription = isCompany ? company?.description || '' : ibp?.bio || '';
    const resolvedHeadquarters = isCompany
      ? [company?.city, company?.stateRegion, company?.country].filter(Boolean).join(', ')
      : ibp?.location || '';

    const mandatePayload = mandate
      ? {
          buyerRole: mandate.buyerRole || '',
          companyDescription: resolvedDescription,
          headquarters: resolvedHeadquarters,
          bio: ibp?.bio || '',
          location: ibp?.location || '',
          capitalAvailable: mandate.capitalAvailable || '',
          fundingSource: mandate.fundingSource || '',
          targetGeography: mandate.targetGeography || '',
          targetIndustries: Array.isArray(mandate.targetIndustries) ? mandate.targetIndustries : [],
          revenueRange: mandate.revenueRange || '',
          ebitdaRange: mandate.ebitdaRange || '',
          equityRange: mandate.equityRange || '',
          ownershipStakeSought: Array.isArray(mandate.ownershipStakeSought)
            ? mandate.ownershipStakeSought
            : [],
          businessTraitsWanted: mandate.businessTraitsWanted || '',
          managementPreference: Array.isArray(mandate.managementPreference)
            ? mandate.managementPreference
            : [],
          financingMethods: Array.isArray(mandate.financingMethods) ? mandate.financingMethods : [],
          timelineToCloseDays: mandate.timelineToCloseDays ?? '',
          dealBreakers: mandate.dealBreakers || '',
          // Backward-compatible aliases
          capitalValue: mandate.capitalAvailable || '',
          geography: mandate.targetGeography || '',
          // Company-only fields sourced from buyer_investor_company_profiles
          secId: bcp?.secId || '',
          aumStatementUrl: bcp?.aumStatementUrl || '',
          secRegistrationUrl: bcp?.secRegistrationUrl || '',
          foundedYear: bcp?.foundedYear || '',
          teamSize: bcp?.teamSize || '',
          keyPartners: Array.isArray(bcp?.keyPartners) ? bcp.keyPartners : [],
        }
      : null;

    const userData = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      name: fullName,
      email: user.email,
      role: user.role,
      dmsRole: user.role,
      accountType: user.accountType,
      status: user.status,
      verificationStatus: user.status === 'active' ? 'verified' : user.status,
      twoFaEnabled: Boolean(user.twoFaEnabled),
      createdAt: user.createdAt || null,
      companyId: company?.id || null,
      phoneNumber: user.phoneNumber || '',
      companyType: company?.companyType || '',
      companyName: company?.name || '',
      websiteUrl: company?.websiteUrl || '',
      company: company
        ? {
            id: company.id,
            name: company.name || '',
            companyType: company.companyType || '',
            description: company.description || '',
            logoUrl: company.logoUrl || '',
            bannerUrl: company.bannerUrl || '',
            websiteUrl: company.websiteUrl || '',
            linkedinUrl: company.linkedinUrl || '',
            operationType: company.operationType || '',
            country: company.country || '',
            stateRegion: company.stateRegion || '',
            city: company.city || '',
          }
        : null,
      investmentMandate: mandatePayload,
      // Backward-compatible alias for existing UI consumers
      buyerProfile: mandatePayload,
      sellerProfile: sp
        ? {
            licenseNumber: sp.licenseNumber || '',
            proofOfAuthorityUrl: sp.proofOfAuthorityUrl || '',
            additionalDocumentUrl: sp.additionalDocumentUrl || '',
          }
        : null,
      companyDescription: resolvedDescription,
      foundedYear: bcp?.foundedYear || '',
      headquarters: resolvedHeadquarters,
      individualProfile: ibp
        ? {
            bio: ibp.bio || '',
            location: ibp.location || '',
          }
        : null,
      capitalAvailable: mandate?.capitalAvailable || '',
      targetGeography: mandate?.targetGeography || '',
      teamSize: bcp?.teamSize || '',
      dealBreakers: mandate?.dealBreakers || '',
      timelineToCloseDays: mandate?.timelineToCloseDays ?? null,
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
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        phoneNumber: users.phoneNumber,
        role: users.role,
        accountType: users.accountType,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await req.json().catch(() => ({}));

    // Optional basic identity updates on users (first_name, last_name, phone_number)
    const userUpdates = {};
    if (body.firstName !== undefined) {
      const fn = sanitizeString(body.firstName, 60);
      if (fn) userUpdates.firstName = fn;
    }
    if (body.lastName !== undefined) {
      userUpdates.lastName = sanitizeString(body.lastName, 60) || '';
    }
    if (body.phoneNumber !== undefined) {
      userUpdates.phoneNumber = sanitizeString(body.phoneNumber, 30);
    }
    if (Object.keys(userUpdates).length > 0) {
      userUpdates.updatedAt = new Date();
      await db.update(users).set(userUpdates).where(eq(users.id, userId));
    }

    // Helper: update shared `companies` row if the user belongs to a company
    const updateLinkedCompany = async () => {
      const [member] = await db
        .select({ companyId: companyMembers.companyId })
        .from(companyMembers)
        .where(eq(companyMembers.userId, userId))
        .limit(1);

      if (!member?.companyId) return { companyId: null, companyValues: null };

      const companyValues = { updatedAt: new Date() };
      const cleanCompanyName = sanitizeString(body.companyName, 200);
      if (cleanCompanyName) companyValues.name = cleanCompanyName;
      if (body.companyType !== undefined) companyValues.companyType = sanitizeString(body.companyType, 120);
      if (body.companyDescription !== undefined) {
        companyValues.description = sanitizeString(body.companyDescription, 2000);
      }
      if (body.logoUrl !== undefined || body.companyLogoUrl !== undefined) {
        companyValues.logoUrl = sanitizeUrl(body.logoUrl ?? body.companyLogoUrl);
      }
      if (body.bannerUrl !== undefined || body.companyBannerUrl !== undefined) {
        companyValues.bannerUrl = sanitizeUrl(body.bannerUrl ?? body.companyBannerUrl);
      }
      if (body.websiteUrl !== undefined) companyValues.websiteUrl = sanitizeUrl(body.websiteUrl);
      if (body.linkedinUrl !== undefined) companyValues.linkedinUrl = sanitizeUrl(body.linkedinUrl);
      if (body.country !== undefined) companyValues.country = sanitizeString(body.country, 100);
      if (body.stateRegion !== undefined) companyValues.stateRegion = sanitizeString(body.stateRegion, 100);
      if (body.city !== undefined) companyValues.city = sanitizeString(body.city, 100);

      await db.update(companies).set(companyValues).where(eq(companies.id, member.companyId));
      return { companyId: member.companyId, companyValues };
    };

    // Seller / Fund Raiser profile + shared companies update
    if (user.role === 'seller' || user.role === 'fund_raiser') {
      const sellerValues = {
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

      const { companyValues } = await updateLinkedCompany();

      return NextResponse.json(
        {
          success: true,
          message: 'Seller profile saved successfully.',
          data: { ...userUpdates, ...sellerValues, ...(companyValues || {}) },
        },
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

    // Investment mandate & deployable capital fields -> investment_mandates (individual & company)
    const capitalAvailable = sanitizeString(body.capitalAvailable ?? body.capitalValue, 120);
    const targetGeography = sanitizeString(body.targetGeography ?? body.geography, 200);

    const mandateValues = {
      buyerRole: sanitizeString(body.buyerRole, 80) || (isIndividual ? 'Individual' : 'Company'),
      capitalAvailable,
      fundingSource: sanitizeString(body.fundingSource, 200),
      targetGeography,
      targetIndustries: sanitizeStringArray(body.targetIndustries),
      revenueRange: sanitizeString(body.revenueRange, 120),
      ebitdaRange: sanitizeString(body.ebitdaRange, 120),
      equityRange: sanitizeString(body.equityRange, 120),
      ownershipStakeSought: sanitizeStringArray(body.ownershipStakeSought),
      businessTraitsWanted: sanitizeString(body.businessTraitsWanted, 1500),
      managementPreference: sanitizeStringArray(body.managementPreference),
      financingMethods: sanitizeStringArray(body.financingMethods),
      timelineToCloseDays: sanitizePositiveInt(body.timelineToCloseDays),
      dealBreakers: sanitizeString(body.dealBreakers, 1500),
      updatedAt: new Date(),
    };

    const [existingMandate] = await db
      .select({ id: investmentMandates.id })
      .from(investmentMandates)
      .where(eq(investmentMandates.userId, userId))
      .limit(1);

    if (existingMandate) {
      await db
        .update(investmentMandates)
        .set(mandateValues)
        .where(eq(investmentMandates.userId, userId));
    } else {
      await db.insert(investmentMandates).values({ userId, ...mandateValues });
    }

    // Individual-only bio & location -> individual_buyer_profiles (companies have NO row -> Zero-NULL)
    let individualValues = null;
    if (isIndividual) {
      individualValues = {
        bio: sanitizeString(body.bio ?? body.companyDescription, 2000),
        location: sanitizeString(body.location ?? body.headquarters, 200),
        updatedAt: new Date(),
      };

      const [existingIndividual] = await db
        .select({ id: individualBuyerProfiles.id })
        .from(individualBuyerProfiles)
        .where(eq(individualBuyerProfiles.userId, userId))
        .limit(1);

      if (existingIndividual) {
        await db
          .update(individualBuyerProfiles)
          .set(individualValues)
          .where(eq(individualBuyerProfiles.userId, userId));
      } else {
        await db.insert(individualBuyerProfiles).values({ userId, ...individualValues });
      }
    }

    // Company accounts: update shared `companies` row + `buyer_investor_company_profiles`
    let companyProfileValues = null;
    let companyValues = null;
    if (!isIndividual) {
      const updatedCompany = await updateLinkedCompany();
      companyValues = updatedCompany.companyValues;

      if (updatedCompany.companyId) {
        companyProfileValues = {
          companyId: updatedCompany.companyId,
          secId: sanitizeString(body.secId, 120),
          aumStatementUrl: sanitizeUrl(body.aumStatementUrl),
          secRegistrationUrl: sanitizeUrl(body.secRegistrationUrl),
          foundedYear: sanitizeString(body.foundedYear, 10),
          teamSize: sanitizeString(body.teamSize, 80),
          keyPartners: sanitizeStringArray(body.keyPartners),
          updatedAt: new Date(),
        };

        const [existingCompanyProfile] = await db
          .select({ id: buyerInvestorCompanyProfiles.id })
          .from(buyerInvestorCompanyProfiles)
          .where(eq(buyerInvestorCompanyProfiles.userId, userId))
          .limit(1);

        if (existingCompanyProfile) {
          await db
            .update(buyerInvestorCompanyProfiles)
            .set(companyProfileValues)
            .where(eq(buyerInvestorCompanyProfiles.userId, userId));
        } else {
          await db
            .insert(buyerInvestorCompanyProfiles)
            .values({ userId, ...companyProfileValues });
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Profile saved successfully.',
        data: {
          ...userUpdates,
          ...mandateValues,
          ...(individualValues || {}),
          ...(companyValues || {}),
          ...(companyProfileValues || {}),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to update user profile:', error);
    return NextResponse.json({ error: 'Failed to save profile.' }, { status: 500 });
  }
}
