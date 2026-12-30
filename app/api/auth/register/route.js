import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, companies, companyMembers, buyerProfiles, sellerProfiles, emailOtps } from '@/db/schema';
import { and, desc, eq, gt } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { logAuthActivity } from '@/lib/auth-audit';
import { registerSchema, mapZodErrors } from '@/lib/validation';

const ALLOWED_ROLES = ['buyer', 'seller', 'fund_investor', 'fund_raiser'];

export async function POST(req) {
  let attemptedEmail = '';
  try {
    const contentType = req.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const getVal = isJson
      ? (() => {
          return (obj, k) => obj?.[k] ?? null;
        })()
      : (fd, k) => fd.get(k);

    const payload = isJson ? await req.json() : await req.formData();

    const firstName = (getVal(payload, 'firstName') || '').toString().trim();
    const lastName = (getVal(payload, 'lastName') || '').toString().trim();
    const email = (getVal(payload, 'email') || '').toString().trim().toLowerCase();
    const password = (getVal(payload, 'password') || '').toString();
    const participantType = (getVal(payload, 'participantType') || getVal(payload, 'role') || 'buyer').toString();
    const buyerType = (getVal(payload, 'buyerType') || getVal(payload, 'accountType') || 'individual').toString();
    const companyName = (getVal(payload, 'companyName') || '').toString().trim();
    const companyType = getVal(payload, 'companyType')?.toString() || null;
    const dealType = getVal(payload, 'dealType')?.toString() || null;
    const phoneNumber = getVal(payload, 'phoneNumber')?.toString() || null;
    const websiteUrl = getVal(payload, 'websiteUrl')?.toString() || null;
    const linkedinUrl = getVal(payload, 'linkedinUrl')?.toString() || null;
    const country = getVal(payload, 'country')?.toString() || null;
    const stateRegion = getVal(payload, 'stateRegion')?.toString() || null;
    const city = getVal(payload, 'city')?.toString() || null;
    const sellerRole = getVal(payload, 'sellerRole')?.toString() || null;
    const buyerSubRole = getVal(payload, 'buyerSubRole')?.toString() || null;

    attemptedEmail = email;

    const rawRole = participantType.toLowerCase().trim().replace(/\s+/g, '_');
    const isSellerHint = rawRole === 'seller' || rawRole === 'fund_raiser';
    const isIndividualHint = !isSellerHint && buyerType.toLowerCase() === 'individual';

    const parsed = registerSchema.safeParse({
      role: rawRole,
      accountType: isIndividualHint ? 'individual' : 'company',
      companyName,
      firstName,
      lastName,
      email,
      phoneNumber: phoneNumber || '',
      password,
    });

    if (!parsed.success) {
      const fieldErrors = mapZodErrors(parsed.error);
      await logAuthActivity({
        userId: null,
        email: attemptedEmail || 'unknown',
        eventType: 'SIGNUP',
        status: 'FAILURE',
        failureReason: Object.values(fieldErrors)[0] || 'Validation failed',
      });
      return NextResponse.json(
        { error: Object.values(fieldErrors)[0] || 'Validation failed', fieldErrors },
        { status: 400 }
      );
    }

    const normalizedRole = parsed.data.role;
    const isSellerSide = normalizedRole === 'seller' || normalizedRole === 'fund_raiser';
    const hasRealCompany = isSellerSide || parsed.data.accountType === 'company';
    const accountType = hasRealCompany ? 'company' : 'individual';

    // Require server-verified email OTP before creating the account (prevents OTP bypass)
    const [verifiedOtp] = await db
      .select({ id: emailOtps.id })
      .from(emailOtps)
      .where(
        and(
          eq(emailOtps.email, email),
          eq(emailOtps.verified, true),
          gt(emailOtps.expiresAt, new Date())
        )
      )
      .orderBy(desc(emailOtps.createdAt))
      .limit(1);

    if (!verifiedOtp) {
      return NextResponse.json(
        { error: 'Please verify your email address with the OTP before creating an account.' },
        { status: 403 }
      );
    }

    const fullName = `${firstName} ${lastName}`.trim();
    const passwordHash = await bcrypt.hash(password, 12);

    // 1. Insert user (single role enum, single status enum, ZERO company_id)
    const [newUser] = await db
      .insert(users)
      .values({
        name: fullName,
        email,
        passwordHash,
        phoneNumber,
        role: normalizedRole,
        accountType,
        status: 'active',
      })
      .returning({ id: users.id });

    // 2. Only create a real company + company_members junction row when needed
    let finalCompanyId = null;
    if (hasRealCompany) {
      const [newCompany] = await db
        .insert(companies)
        .values({
          name: companyName,
          companyType,
          websiteUrl,
          linkedinUrl,
          operationType: dealType,
          country,
          stateRegion,
          city,
        })
        .returning({ id: companies.id });

      finalCompanyId = newCompany.id;

      await db.insert(companyMembers).values({
        userId: newUser.id,
        companyId: finalCompanyId,
        memberRole: 'owner',
      });
    }

    // 3. Create 1-to-1 starter profile (buyer_profiles or seller_profiles)
    if (isSellerSide) {
      await db.insert(sellerProfiles).values({
        userId: newUser.id,
        sellerRole: sellerRole || normalizedRole,
      });
    } else {
      await db.insert(buyerProfiles).values({
        userId: newUser.id,
        buyerRole: buyerSubRole || (hasRealCompany ? 'Company' : 'Individual'),
      });
    }

    // Mark verified OTP as consumed (expire immediately) while keeping row for audit trail
    await db
      .update(emailOtps)
      .set({ expiresAt: new Date(0) })
      .where(eq(emailOtps.id, verifiedOtp.id));

    await logAuthActivity({
      userId: newUser.id,
      email,
      eventType: 'SIGNUP',
      status: 'SUCCESS',
      failureReason: null,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'User registered successfully',
        userId: newUser.id,
        companyId: finalCompanyId,
        role: normalizedRole,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration Error:', error);
    const errorCode = error.code || (error.cause && error.cause.code);
    if (errorCode === '23505') {
      await logAuthActivity({
        userId: null,
        email: attemptedEmail || 'unknown',
        eventType: 'SIGNUP',
        status: 'FAILURE',
        failureReason: 'An account with this email already exists',
      });
      return NextResponse.json({ error: 'An account with this email already exists' }, { status: 409 });
    }

    await logAuthActivity({
      userId: null,
      email: attemptedEmail || 'unknown',
      eventType: 'SIGNUP',
      status: 'FAILURE',
      failureReason: error.message || 'Internal server error',
    });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
