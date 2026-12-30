import crypto from 'node:crypto';

export const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const OTP_VERIFIED_WINDOW_MS = 15 * 60 * 1000; // 15 minutes to complete registration
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RETENTION_DAYS = 15; // Erase OTP audit records older than 15 days
export const OTP_RETENTION_MS = OTP_RETENTION_DAYS * 24 * 60 * 60 * 1000;

const failedAttempts = new Map();

function getOtpSecret() {
  const secret = process.env.OTP_SECRET || process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) return secret;
  return crypto
    .createHash('sha256')
    .update(process.env.DATABASE_URL || 'pibinexus-dev-otp-secret')
    .digest('hex');
}

export function normalizeEmail(email) {
  return (email || '').toString().trim().toLowerCase();
}

export function generateOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

export function hashOtp(email, otp) {
  const cleanEmail = normalizeEmail(email);
  return crypto
    .createHmac('sha256', getOtpSecret())
    .update(`${cleanEmail}:${otp}`)
    .digest('hex');
}

export function verifyOtpHash(email, otp, storedHash) {
  if (!storedHash || !otp) return false;
  const computed = hashOtp(email, otp);
  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function recordFailedOtpAttempt(email) {
  const key = normalizeEmail(email);
  const now = Date.now();
  const entry = failedAttempts.get(key);
  if (!entry || now - entry.firstAt > OTP_TTL_MS) {
    failedAttempts.set(key, { count: 1, firstAt: now });
    return 1;
  }
  entry.count += 1;
  failedAttempts.set(key, entry);
  return entry.count;
}

export function clearFailedOtpAttempts(email) {
  failedAttempts.delete(normalizeEmail(email));
}
