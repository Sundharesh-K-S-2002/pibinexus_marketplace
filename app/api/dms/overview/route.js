import { NextResponse } from 'next/server';
import { db } from '@/db';
import { dmsProjects, projectCompanies, dmsTeasers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get('companyId');
    const userId = searchParams.get('userId');

    const teasersPromise = db
      .select({ id: dmsTeasers.id })
      .from(dmsTeasers)
      .where(eq(dmsTeasers.status, 'active'));

    let projectsPromise;
    if (companyId) {
      projectsPromise = db
        .select({
          id: dmsProjects.id,
          ownerUserId: dmsProjects.ownerUserId,
          name: dmsProjects.name,
          status: dmsProjects.status,
          projectType: dmsProjects.projectType,
          description: dmsProjects.description,
          createdAt: dmsProjects.createdAt,
          updatedAt: dmsProjects.updatedAt,
        })
        .from(dmsProjects)
        .innerJoin(projectCompanies, eq(dmsProjects.id, projectCompanies.projectId))
        .where(eq(projectCompanies.companyId, companyId));
    } else if (userId) {
      projectsPromise = db.select().from(dmsProjects).where(eq(dmsProjects.ownerUserId, userId));
    } else {
      projectsPromise = db.select().from(dmsProjects);
    }

    const [teasers, projects] = await Promise.all([teasersPromise, projectsPromise]);

    return NextResponse.json({
      opportunitiesCount: teasers.length,
      activePipelinesCount: projects.length,
      pendingNdaCount: 0,
      completedNdaCount: 0,
      deals: [],
      projects
    }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch overview metrics:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
