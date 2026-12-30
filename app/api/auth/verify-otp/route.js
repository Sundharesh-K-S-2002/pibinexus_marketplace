import { NextResponse } from 'next/server';
import { db } from '@/db';
import { emailOtps } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';
import {
  clearFailedOtpAttempts,
  normalizeEmail,
  OTP_MAX_ATTEMPTS,
  OTP_VERIFIED_WINDOW_MS,
  recordFailedOtpAttempt,
  verifyOtpHash,
} from '@/lib/otp';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = normalizeEmail(body.email);
    const otp = (body.otp || '').toString().trim();

    if (!email || !/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { error: 'Please enter a valid 6-digit verification code.' },
        { status: 400 }
      );
    }

    const [record] = await db
      .select()
      .from(emailOtps)
      .where(eq(emailOtps.email, email))
      .orderBy(desc(emailOtps.createdAt))
      .limit(1);

    if (!record || record.verified || !record.otp) {
      return NextResponse.json(
        { error: 'Invalid or expired code. Please request a new one.' },
        { status: 400 }
      );
    }

    if (new Date(record.expiresAt) < new Date()) {
      await db
        .update(emailOtps)
        .set({ otp: '' })
        .where(eq(emailOtps.id, record.id));
      return NextResponse.json(
        { error: 'This code has expired. Please request a new one.' },
        { status: 400 }
      );
    }

    const isValid = verifyOtpHash(email, otp, record.otp);
    if (!isValid) {
      const attempts = recordFailedOtpAttempt(email);
      if (attempts >= OTP_MAX_ATTEMPTS) {
        // Lock out & invalidate hash while keeping row for audit trail
        await db
          .update(emailOtps)
          .set({ otp: '', expiresAt: new Date(0) })
          .where(eq(emailOtps.id, record.id));
        clearFailedOtpAttempts(email);
        return NextResponse.json(
          { error: 'Too many failed attempts. Please request a new verification code.' },
          { status: 429 }
        );
      }
      const remaining = OTP_MAX_ATTEMPTS - attempts;
      return NextResponse.json(
        { error: `Incorrect verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.` },
        { status: 400 }
      );
    }

    // Mark as verified and wipe hash so the OTP can never be reused
    clearFailedOtpAttempts(email);
    await db
      .update(emailOtps)
      .set({
        verified: true,
        otp: '',
        expiresAt: new Date(Date.now() + OTP_VERIFIED_WINDOW_MS),
      })
      .where(eq(emailOtps.id, record.id));

    return NextResponse.json({
      success: true,
      message: 'Email verified successfully.',
    });
  } catch (err) {
    console.error('Error verifying OTP:', err);
    return NextResponse.json({ error: 'Verification failed. Please try again.' }, { status: 500 });
  }
}
