import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, companies, companyMembers, buyerProfiles, buyerCompanyProfiles, sellerProfiles } from '@/db/schema';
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

    const [bcp] =
      user.accountType === 'company'
        ? await db
            .select()
            .from(buyerCompanyProfiles)
            .where(eq(buyerCompanyProfiles.userId, userId))
            .limit(1)
        : [null];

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
            websiteUrl: company.websiteUrl || '',
            linkedinUrl: company.linkedinUrl || '',
            operationType: company.operationType || '',
            country: company.country || '',
            stateRegion: company.stateRegion || '',
            city: company.city || '',
          }
        : null,
      // Shared buyer_profiles + company-only buyer_company_profiles (when accountType === 'company')
      buyerProfile: bp
        ? {
            buyerRole: bp.buyerRole || '',
            companyDescription: bp.companyDescription || '',
            headquarters: bp.headquarters || '',
            capitalValue: bp.capitalValue || '',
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
            // Company-only fields sourced from buyer_company_profiles
            secId: bcp?.secId || '',
            aumStatementUrl: bcp?.aumStatementUrl || '',
            secRegistrationUrl: bcp?.secRegistrationUrl || '',
            foundedYear: bcp?.foundedYear || '',
            teamSize: bcp?.teamSize || '',
            keyPartners: Array.isArray(bcp?.keyPartners) ? bcp.keyPartners : [],
          }
        : null,
      // Full seller_profiles fields
      sellerProfile: sp
        ? {
            licenseNumber: sp.licenseNumber || '',
            proofOfAuthorityUrl: sp.proofOfAuthorityUrl || '',
            additionalDocumentUrl: sp.additionalDocumentUrl || '',
          }
        : null,
      // Top-level convenience fields kept for existing UI compatibility
      companyDescription: bp?.companyDescription || '',
      foundedYear: bcp?.foundedYear || '',
      headquarters: bp?.headquarters || '',
      teamSize: bcp?.teamSize || '',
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

    // Seller / Fund Raiser profile + company details update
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

      // Update linked companies record (location, website, linkedin, description, type)
      let companyValues = null;
      const [member] = await db
        .select({ companyId: companyMembers.companyId })
        .from(companyMembers)
        .where(eq(companyMembers.userId, userId))
        .limit(1);

      if (member?.companyId) {
        companyValues = {
          companyType: sanitizeString(body.companyType, 120),
          description: sanitizeString(body.companyDescription, 2000),
          websiteUrl: sanitizeUrl(body.websiteUrl),
          linkedinUrl: sanitizeUrl(body.linkedinUrl),
          country: sanitizeString(body.country, 100),
          stateRegion: sanitizeString(body.stateRegion, 100),
          city: sanitizeString(body.city, 100),
          updatedAt: new Date(),
        };
        const cleanCompanyName = sanitizeString(body.companyName, 200);
        if (cleanCompanyName) {
          companyValues.name = cleanCompanyName;
        }
        await db.update(companies).set(companyValues).where(eq(companies.id, member.companyId));
      }

      return NextResponse.json(
        {
          success: true,
          message: 'Seller profile saved successfully.',
          data: { ...sellerValues, ...(companyValues || {}) },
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

    // Shared mandate fields -> buyer_profiles (for both individual and company)
    const values = {
      buyerRole: sanitizeString(body.buyerRole, 80) || (isIndividual ? 'Individual' : 'Company'),
      companyDescription: sanitizeString(body.companyDescription, 2000),
      headquarters: sanitizeString(body.headquarters, 200),
      capitalValue: sanitizeString(body.capitalValue, 120),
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

    // Company-only fields -> buyer_company_profiles (ONLY for company accounts -> Zero-NULL)
    let companyValues = null;
    if (!isIndividual) {
      const [member] = await db
        .select({ companyId: companyMembers.companyId })
        .from(companyMembers)
        .where(eq(companyMembers.userId, userId))
        .limit(1);

      if (member?.companyId) {
        companyValues = {
          companyId: member.companyId,
          secId: sanitizeString(body.secId, 120),
          aumStatementUrl: sanitizeUrl(body.aumStatementUrl),
          secRegistrationUrl: sanitizeUrl(body.secRegistrationUrl),
          foundedYear: sanitizeString(body.foundedYear, 10),
          teamSize: sanitizeString(body.teamSize, 80),
          keyPartners: sanitizeStringArray(body.keyPartners),
          updatedAt: new Date(),
        };

        const [existingCompanyProfile] = await db
          .select({ id: buyerCompanyProfiles.id })
          .from(buyerCompanyProfiles)
          .where(eq(buyerCompanyProfiles.userId, userId))
          .limit(1);

        if (existingCompanyProfile) {
          await db
            .update(buyerCompanyProfiles)
            .set(companyValues)
            .where(eq(buyerCompanyProfiles.userId, userId));
        } else {
          await db.insert(buyerCompanyProfiles).values({ userId, ...companyValues });
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Profile saved successfully.',
        data: { ...values, ...(companyValues || {}) },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Failed to update buyer profile:', error);
    return NextResponse.json({ error: 'Failed to save profile.' }, { status: 500 });
  }
}
