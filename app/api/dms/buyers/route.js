import { db } from '../../../../db';
import { users, companies, companyMembers } from '../../../../db/schema';
import { eq, inArray } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const buyersList = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        accountType: users.accountType,
        role: users.role,
        dmsRole: users.role,
        companyName: companies.name,
      })
      .from(users)
      .leftJoin(companyMembers, eq(users.id, companyMembers.userId))
      .leftJoin(companies, eq(companyMembers.companyId, companies.id))
      .where(inArray(users.role, ['buyer', 'fund_investor']));

    return NextResponse.json({ buyers: buyersList }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch buyers:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
