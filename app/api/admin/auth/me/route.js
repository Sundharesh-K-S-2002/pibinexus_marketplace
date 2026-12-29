import { NextResponse } from 'next/server';
import { db } from '@/db';
import { businessownersUsers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getAdminSession } from '@/lib/admin-session';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAdminSession();
  if (!session?.sub) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [admin] = await db
    .select({
      id: businessownersUsers.id,
      name: businessownersUsers.name,
      email: businessownersUsers.email,
      role: businessownersUsers.role,
    })
    .from(businessownersUsers)
    .where(eq(businessownersUsers.id, session.sub))
    .limit(1);

  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({ admin }, { status: 200 });
}
