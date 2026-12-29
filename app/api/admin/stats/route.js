import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, companies, dmsTeasers, authActivityLogs } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';
import { getAdminSession } from '@/lib/admin-session';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAdminSession();
  if (!session?.sub) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const [allUsers, allCompanies, activeTeasers, recentLogs] = await Promise.all([
      db.select({ role: users.role, status: users.status }).from(users),
      db.select({ id: companies.id }).from(companies),
      db.select({ id: dmsTeasers.id }).from(dmsTeasers).where(eq(dmsTeasers.status, 'active')),
      db.select().from(authActivityLogs).orderBy(desc(authActivityLogs.createdAt)).limit(10),
    ]);

    const roleCounts = {
      buyer: 0,
      seller: 0,
      fund_investor: 0,
      fund_raiser: 0,
    };
    const statusCounts = {
      pending_verification: 0,
      active: 0,
      rejected: 0,
      suspended: 0,
    };

    for (const u of allUsers) {
      if (u.role in roleCounts) roleCounts[u.role]++;
      if (u.status in statusCounts) statusCounts[u.status]++;
    }

    return NextResponse.json(
      {
        totalUsers: allUsers.length,
        totalCompanies: allCompanies.length,
        activeTeasers: activeTeasers.length,
        roleCounts,
        statusCounts,
        recentLogs,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin stats error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
