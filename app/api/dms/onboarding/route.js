import { db } from '../../../../db';
import { dmsProjects, dmsTeasers } from '../../../../db/schema';
import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';

export async function POST(req) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = session.sub;
    const { formData } = await req.json();

    const [project] = await db
      .insert(dmsProjects)
      .values({
        ownerUserId: userId,
        name: formData?.companyName || 'New Listing',
        status: 'active',
      })
      .returning({ id: dmsProjects.id });

    await db.insert(dmsTeasers).values({
      projectId: project.id,
      revenue: formData?.ttmRevenue ? String(formData.ttmRevenue) : '',
      businessSummary: formData?.reasonForSelling || '',
      status: 'draft',
    });

    return NextResponse.json({ success: true, projectId: project.id }, { status: 201 });
  } catch (error) {
    console.error('Failed to process onboarding:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
