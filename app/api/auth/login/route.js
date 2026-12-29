import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, companies, companyMembers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { logAuthActivity } from '@/lib/auth-audit';
import { setSessionCookie } from '@/lib/session';
import { loginSchema, mapZodErrors } from '@/lib/validation';

export async function POST(req) {
  let attemptedEmail = '';
  try {
    const { email, password } = await req.json();
    attemptedEmail = (email || '').trim().toLowerCase();

    const parsed = loginSchema.safeParse({ email: attemptedEmail, password: password || '' });
    if (!parsed.success) {
      const fieldErrors = mapZodErrors(parsed.error);
      await logAuthActivity({
        userId: null,
        email: attemptedEmail || 'unknown',
        eventType: 'LOGIN',
        status: 'FAILURE',
        failureReason: Object.values(fieldErrors)[0] || 'Validation failed',
      });
      return NextResponse.json(
        { error: Object.values(fieldErrors)[0] || 'Email and password are required', fieldErrors },
        { status: 400 }
      );
    }

    const userList = await db
      .select({
        id: users.id,
        companyId: companyMembers.companyId,
        companyName: companies.name,
        name: users.name,
        email: users.email,
        passwordHash: users.passwordHash,
        role: users.role,
        accountType: users.accountType,
        status: users.status,
      })
      .from(users)
      .leftJoin(companyMembers, eq(users.id, companyMembers.userId))
      .leftJoin(companies, eq(companyMembers.companyId, companies.id))
      .where(eq(users.email, attemptedEmail))
      .limit(1);

    const user = userList[0];

    if (!user) {
      await logAuthActivity({
        userId: null,
        email: attemptedEmail,
        eventType: 'LOGIN',
        status: 'FAILURE',
        failureReason: 'Invalid email or password',
      });
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    const isMatch = user.passwordHash?.startsWith('$2')
      ? await bcrypt.compare(password, user.passwordHash)
      : false;

    if (!isMatch) {
      await logAuthActivity({
        userId: user.id,
        email: user.email,
        eventType: 'LOGIN',
        status: 'FAILURE',
        failureReason: 'Invalid email or password',
      });
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
    }

    if (user.status === 'suspended') {
      await logAuthActivity({
        userId: user.id,
        email: user.email,
        eventType: 'LOGIN',
        status: 'FAILURE',
        failureReason: 'Account suspended',
      });
      return NextResponse.json(
        { error: 'This account has been suspended. Please contact your Administrator.' },
        { status: 403 }
      );
    }

    if (user.status === 'rejected') {
      await logAuthActivity({
        userId: user.id,
        email: user.email,
        eventType: 'LOGIN',
        status: 'FAILURE',
        failureReason: 'Account rejected',
      });
      return NextResponse.json(
        { error: 'Your account verification was rejected. Please contact support.' },
        { status: 403 }
      );
    }

    if (user.status === 'pending_verification') {
      await logAuthActivity({
        userId: user.id,
        email: user.email,
        eventType: 'LOGIN',
        status: 'FAILURE',
        failureReason: 'Account under verification',
      });
      return NextResponse.json(
        { error: 'Your account is under verification. Please wait for admin approval.' },
        { status: 403 }
      );
    }

    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));

    await logAuthActivity({
      userId: user.id,
      email: user.email,
      eventType: 'LOGIN',
      status: 'SUCCESS',
      failureReason: null,
    });

    const safeUser = {
      id: user.id,
      company_id: user.companyId || null,
      companyName: user.companyName || '',
      name: user.name,
      email: user.email,
      role: user.role,
      dmsRole: user.role,
      accountType: user.accountType,
      status: user.status,
      verification_status: 'verified',
    };

    const res = NextResponse.json({ data: safeUser }, { status: 200 });
    await setSessionCookie(res, {
      userId: user.id,
      role: user.role,
      dmsRole: user.role,
      accountType: user.accountType,
      companyId: user.companyId || null,
    });
    return res;
  } catch (error) {
    console.error('Login API error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
