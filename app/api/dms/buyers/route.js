import { db } from '../../../../db';
import { users, companies, companyMembers } from '../../../../db/schema';
import { eq, inArray } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { formatFullName } from '@/lib/user-name';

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
        firstName: users.firstName,
        lastName: users.lastName,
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

    const formatted = buyersList.map((b) => ({
      ...b,
      name: formatFullName(b.firstName, b.lastName, b.email),
    }));

    return NextResponse.json({ buyers: formatted }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch buyers:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
