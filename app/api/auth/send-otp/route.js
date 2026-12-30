import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { db } from '@/db';
import { emailOtps, users } from '@/db/schema';
import { and, desc, eq, lt } from 'drizzle-orm';
import {
  clearFailedOtpAttempts,
  generateOtp,
  hashOtp,
  normalizeEmail,
  OTP_RESEND_COOLDOWN_MS,
  OTP_RETENTION_MS,
  OTP_TTL_MS,
} from '@/lib/otp';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = normalizeEmail(body.email);
    const purpose = (body.purpose || 'signup').toString();

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    if (purpose === 'signup') {
      const existing = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (existing.length > 0) {
        return NextResponse.json(
          { error: 'An account with this email already exists. Please sign in.' },
          { status: 409 }
        );
      }
    }

    // Resend cooldown check (DB-backed so it works across serverless instances)
    const [latest] = await db
      .select({ createdAt: emailOtps.createdAt })
      .from(emailOtps)
      .where(eq(emailOtps.email, email))
      .orderBy(desc(emailOtps.createdAt))
      .limit(1);

    if (latest?.createdAt) {
      const elapsed = Date.now() - new Date(latest.createdAt).getTime();
      if (elapsed < OTP_RESEND_COOLDOWN_MS) {
        const retryAfterSeconds = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
        return NextResponse.json(
          {
            error: `Please wait ${retryAfterSeconds}s before requesting a new code.`,
            retryAfterSeconds,
          },
          { status: 429 }
        );
      }
    }

    const otp = generateOtp();
    const otpHash = hashOtp(email, otp);
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    // Automatically erase OTP audit records older than 15 days (non-blocking)
    const retentionCutoff = new Date(Date.now() - OTP_RETENTION_MS);
    db.delete(emailOtps)
      .where(lt(emailOtps.createdAt, retentionCutoff))
      .catch((cleanupErr) => console.warn('OTP cleanup warning:', cleanupErr));

    // Soft-invalidate any previous unverified OTPs (keep rows for 15-day audit trail)
    await db
      .update(emailOtps)
      .set({ otp: '', expiresAt: new Date(0) })
      .where(and(eq(emailOtps.email, email), eq(emailOtps.verified, false)));
    await db.insert(emailOtps).values({
      email,
      otp: otpHash,
      expiresAt,
      verified: false,
    });
    clearFailedOtpAttempts(email);

    // Only print OTP to terminal in non-production local dev
    if (process.env.NODE_ENV !== 'production') {
      console.log(`\n[DEV ONLY] Email OTP for ${email}: ${otp} (expires in 10 min)\n`);
    }

    const smtpUser = process.env.SMTP_USER || process.env.SMTP_EMAIL;
    const smtpPass = process.env.SMTP_PASS || process.env.SMTP_PASSWORD;

    if (smtpUser && smtpPass) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: smtpUser, pass: smtpPass },
      });

      await transporter.sendMail({
        from: `"PiBi Nexus" <${smtpUser}>`,
        to: email,
        subject: 'Your PiBi Nexus Verification Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
            <h2 style="color: #0f172a; margin: 0 0 8px;">Verify Your Email Address</h2>
            <p style="color: #475569; font-size: 15px; line-height: 1.5; margin: 0 0 20px;">
              Use the 6-digit code below to verify your email and complete your PiBi Nexus registration:
            </p>
            <div style="background-color: #f1f5f9; padding: 16px; border-radius: 10px; text-align: center; margin: 0 0 20px;">
              <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #0f172a;">${otp}</span>
            </div>
            <p style="color: #64748b; font-size: 13px; margin: 0;">
              This code expires in 10 minutes. If you didn&apos;t request this, you can safely ignore this email.
            </p>
          </div>
        `,
      });
    } else if (process.env.NODE_ENV !== 'production') {
      console.warn('[DEV] SMTP credentials missing in .env; OTP logged to terminal only.');
    } else {
      return NextResponse.json(
        { error: 'Email service is not configured. Please contact support.' },
        { status: 503 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Verification code sent to your email.',
      expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
      resendCooldownSeconds: Math.floor(OTP_RESEND_COOLDOWN_MS / 1000),
    });
  } catch (err) {
    console.error('Error sending OTP:', err);
    return NextResponse.json({ error: 'Failed to send verification code.' }, { status: 500 });
  }
}
