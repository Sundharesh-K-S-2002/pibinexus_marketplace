import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, companies, companyMembers, buyerProfiles } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = session.sub;

    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const [joined] = await db
      .select({ company: companies })
      .from(companyMembers)
      .innerJoin(companies, eq(companyMembers.companyId, companies.id))
      .where(eq(companyMembers.userId, userId))
      .limit(1);
    const company = joined?.company || null;

    const [bp] = await db.select().from(buyerProfiles).where(eq(buyerProfiles.userId, userId)).limit(1);

    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      dmsRole: user.role,
      accountType: user.accountType,
      status: user.status,
      verificationStatus: user.status === 'active' ? 'verified' : user.status,
      companyId: company?.id || null,
      phoneNumber: user.phoneNumber || '',
      companyType: company?.companyType || '',
      companyName: company?.name || '',
      websiteUrl: company?.websiteUrl || '',
      companyDescription: bp?.companyDescription || '',
      foundedYear: bp?.foundedYear || '',
      headquarters: bp?.headquarters || '',
      teamSize: bp?.teamSize || '',
      dealBreakers: bp?.dealBreakers || '',
      timelineToCloseDays: bp?.timelineToCloseDays ?? null,
    };

    return NextResponse.json({ data: userData }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch user profile:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
