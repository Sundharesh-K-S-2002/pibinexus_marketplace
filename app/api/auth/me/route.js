import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, companies, companyMembers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getSession } from '@/lib/session';
import { formatFullName } from '@/lib/user-name';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getSession();
  if (!session?.sub) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const rows = await db
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        role: users.role,
        accountType: users.accountType,
        status: users.status,
        companyId: companyMembers.companyId,
        companyName: companies.name,
      })
      .from(users)
      .leftJoin(companyMembers, eq(users.id, companyMembers.userId))
      .leftJoin(companies, eq(companyMembers.companyId, companies.id))
      .where(eq(users.id, session.sub))
      .limit(1);

    const user = rows[0];
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json(
      {
        user: {
          ...user,
          name: formatFullName(user.firstName, user.lastName, user.email),
          dmsRole: user.role,
          verificationStatus: user.status === 'active' ? 'verified' : user.status,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Auth /me error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
