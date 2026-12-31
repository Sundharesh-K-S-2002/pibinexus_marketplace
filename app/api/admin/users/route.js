import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, companies, companyMembers } from '@/db/schema';
import { desc, eq } from 'drizzle-orm';
import { getAdminSession } from '@/lib/admin-session';
import { formatFullName } from '@/lib/user-name';

export const dynamic = 'force-dynamic';

const ALLOWED_STATUSES = ['pending_verification', 'active', 'rejected', 'suspended'];

export async function GET(req) {
  const session = await getAdminSession();
  if (!session?.sub) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status');

    let query = db
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        phoneNumber: users.phoneNumber,
        role: users.role,
        accountType: users.accountType,
        status: users.status,
        lastLoginAt: users.lastLoginAt,
        createdAt: users.createdAt,
        companyId: companyMembers.companyId,
        companyName: companies.name,
      })
      .from(users)
      .leftJoin(companyMembers, eq(users.id, companyMembers.userId))
      .leftJoin(companies, eq(companyMembers.companyId, companies.id));

    if (statusFilter && statusFilter !== 'all' && ALLOWED_STATUSES.includes(statusFilter)) {
      query = query.where(eq(users.status, statusFilter));
    }

    const rows = await query.orderBy(desc(users.createdAt));
    const formatted = rows.map((u) => ({
      ...u,
      name: formatFullName(u.firstName, u.lastName, u.email),
    }));
    return NextResponse.json({ users: formatted }, { status: 200 });
  } catch (error) {
    console.error('Admin GET users error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(req) {
  const session = await getAdminSession();
  if (!session?.sub) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { userId, status } = await req.json();
    if (!userId || !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Invalid userId or status.' }, { status: 400 });
    }

    const [updated] = await db
      .update(users)
      .set({ status })
      .where(eq(users.id, userId))
      .returning({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        status: users.status,
      });

    if (!updated) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    return NextResponse.json(
      {
        success: true,
        user: {
          ...updated,
          name: formatFullName(updated.firstName, updated.lastName),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Admin PATCH user status error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
