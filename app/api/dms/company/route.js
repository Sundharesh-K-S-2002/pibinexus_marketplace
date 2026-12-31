import { NextResponse } from 'next/server';
import { db } from '@/db';
import { companies } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getSession } from '@/lib/session';

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get('companyId');

    if (!companyId) {
      return NextResponse.json({ error: 'Missing companyId' }, { status: 400 });
    }

    const [company] = await db
      .select({
        id: companies.id,
        name: companies.name,
        companyType: companies.companyType,
        description: companies.description,
        logoUrl: companies.logoUrl,
        bannerUrl: companies.bannerUrl,
        websiteUrl: companies.websiteUrl,
        linkedinUrl: companies.linkedinUrl,
        country: companies.country,
        stateRegion: companies.stateRegion,
        city: companies.city,
      })
      .from(companies)
      .where(eq(companies.id, companyId))
      .limit(1);

    if (!company) {
      return NextResponse.json({ error: 'Company not found' }, { status: 404 });
    }

    return NextResponse.json({ company }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch company:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
