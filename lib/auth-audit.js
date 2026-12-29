import { db } from '@/db';
import { authActivityLogs } from '@/db/schema';

export async function logAuthActivity({
  userId = null,
  email,
  eventType,
  status,
  failureReason = null,
}) {
  try {
    if (!email || !eventType || !status) return;
    await db.insert(authActivityLogs).values({
      userId: userId || null,
      email: String(email).trim().toLowerCase(),
      eventType,
      status,
      failureReason: failureReason || null,
    });
  } catch (error) {
    console.warn('[logAuthActivity] Failed to record audit log:', error?.message || error);
  }
}
