import { NextResponse } from 'next/server';
import { db } from '@/db';
import { businessownersUsers } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { setAdminCookie } from '@/lib/admin-session';

export async function POST(req) {
  try {
    const { email, password } = await req.json();
    const cleanEmail = (email || '').trim().toLowerCase();

    if (!cleanEmail || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const [admin] = await db
      .select()
      .from(businessownersUsers)
      .where(eq(businessownersUsers.email, cleanEmail))
      .limit(1);

    if (!admin) {
      return NextResponse.json({ error: 'Invalid admin credentials.' }, { status: 401 });
    }

    let isMatch = false;
    let needsRehash = false;
    if (admin.passwordHash?.startsWith('$2')) {
      isMatch = await bcrypt.compare(password, admin.passwordHash);
    } else if (admin.passwordHash) {
      isMatch = password === admin.passwordHash;
      needsRehash = isMatch;
    }

    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid admin credentials.' }, { status: 401 });
    }

    if (needsRehash) {
      try {
        const upgraded = await bcrypt.hash(password, 12);
        await db
          .update(businessownersUsers)
          .set({ passwordHash: upgraded })
          .where(eq(businessownersUsers.id, admin.id));
      } catch (e) {
        console.warn('Admin password rehash warning:', e.message);
      }
    }

    const res = NextResponse.json(
      {
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
      { status: 200 }
    );
    setAdminCookie(res, admin);
    return res;
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
