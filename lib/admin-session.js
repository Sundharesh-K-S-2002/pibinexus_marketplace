import crypto from 'node:crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'pnx_admin_session';
const ADMIN_TTL_SECONDS = 60 * 60 * 8; // 8 hours

function getAdminSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) {
    return crypto.createHash('sha256').update(`admin:${secret}`).digest('hex');
  }
  return crypto
    .createHash('sha256')
    .update(`admin:${process.env.DATABASE_URL || 'pibinexus-dev-admin-secret'}`)
    .digest('hex');
}

function b64url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function b64urlDecode(input) {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(padded + '='.repeat((4 - (padded.length % 4)) % 4), 'base64').toString('utf8');
}

export function signAdminToken(admin) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    sub: admin.id,
    role: 'business_owner',
    iat: now,
    exp: now + ADMIN_TTL_SECONDS,
  };
  const data = b64url(JSON.stringify(payload));
  const sig = b64url(crypto.createHmac('sha256', getAdminSecret()).update(data).digest());
  return `${data}.${sig}`;
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = b64url(crypto.createHmac('sha256', getAdminSecret()).update(data).digest());
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(b64urlDecode(data));
    if (!payload.sub || payload.role !== 'business_owner') return null;
    if (Math.floor(Date.now() / 1000) >= payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export function setAdminCookie(res, admin) {
  res.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: signAdminToken(admin),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: ADMIN_TTL_SECONDS,
  });
}

export function clearAdminCookie(res) {
  res.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

export async function getAdminSession() {
  try {
    const store = await cookies();
    return verifyAdminToken(store.get(ADMIN_COOKIE_NAME)?.value);
  } catch {
    return null;
  }
}
