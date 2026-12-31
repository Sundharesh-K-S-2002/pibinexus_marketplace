import { NextResponse } from 'next/server';
import { db } from '../../../../db/index.js';
import { dmsInboxMessages, users } from '../../../../db/schema.js';
import { eq, desc, or, and, inArray } from 'drizzle-orm';
import { getSession } from '@/lib/session';
import { formatFullName } from '@/lib/user-name';

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = session.sub;

    const rawMessages = await db
      .select({
        id: dmsInboxMessages.id,
        senderId: dmsInboxMessages.senderId,
        recipientId: dmsInboxMessages.recipientId,
        text: dmsInboxMessages.text,
        timestamp: dmsInboxMessages.createdAt,
        isRead: dmsInboxMessages.isRead,
      })
      .from(dmsInboxMessages)
      .where(or(eq(dmsInboxMessages.recipientId, userId), eq(dmsInboxMessages.senderId, userId)))
      .orderBy(desc(dmsInboxMessages.createdAt));

    const userIds = Array.from(new Set(rawMessages.flatMap((m) => [m.senderId, m.recipientId])));
    const userMap = new Map();
    if (userIds.length > 0) {
      const userRows = await db
        .select({
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          role: users.role,
        })
        .from(users)
        .where(inArray(users.id, userIds));
      userRows.forEach((u) =>
        userMap.set(u.id, {
          ...u,
          name: formatFullName(u.firstName, u.lastName, 'User'),
        })
      );
    }

    const messages = rawMessages.map((m) => ({
      ...m,
      senderName: userMap.get(m.senderId)?.name || 'User',
      senderRole: userMap.get(m.senderId)?.role || 'buyer',
      recipientName: userMap.get(m.recipientId)?.name || 'User',
    }));

    return NextResponse.json({ messages });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const { recipientId, text } = body;
    const senderId = session.sub;

    if (!recipientId || !text) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const [created] = await db
      .insert(dmsInboxMessages)
      .values({ senderId, recipientId, text })
      .returning();

    return NextResponse.json(
      { success: true, message: { ...created, timestamp: created.createdAt } },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating message:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = session.sub;
    const body = await request.json();
    const { messageIds } = body;

    if (messageIds && Array.isArray(messageIds)) {
      for (const id of messageIds) {
        await db
          .update(dmsInboxMessages)
          .set({ isRead: true })
          .where(and(eq(dmsInboxMessages.id, id), eq(dmsInboxMessages.recipientId, userId)));
      }
    } else {
      await db.update(dmsInboxMessages).set({ isRead: true }).where(eq(dmsInboxMessages.recipientId, userId));
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error updating messages:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const session = await getSession();
    if (!session?.sub) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = session.sub;
    const { searchParams } = new URL(request.url);
    const partnerId = searchParams.get('partnerId');

    if (!partnerId) {
      return NextResponse.json({ error: 'Missing partnerId' }, { status: 400 });
    }

    await db.delete(dmsInboxMessages).where(
      or(
        and(eq(dmsInboxMessages.senderId, userId), eq(dmsInboxMessages.recipientId, partnerId)),
        and(eq(dmsInboxMessages.senderId, partnerId), eq(dmsInboxMessages.recipientId, userId))
      )
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting conversation:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
