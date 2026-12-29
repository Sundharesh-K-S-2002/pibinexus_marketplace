import { NextResponse } from 'next/server';
import { clearAdminCookie } from '@/lib/admin-session';

export async function POST() {
  const res = NextResponse.json({ success: true }, { status: 200 });
  clearAdminCookie(res);
  return res;
}
