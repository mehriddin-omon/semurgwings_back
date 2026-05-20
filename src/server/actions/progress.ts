'use server';

import { eq, and } from 'drizzle-orm';
import { db } from '@/server/db';
import { userProgress, tales } from '@/server/db/schema';
import { getSession } from '@/server/lib/auth';
import { getOrCreateProgress } from '@/server/services/progress-service';
import { awardXp, getXpForAction } from '@/server/services/xp-service';

export async function startTale(taleSlug: string, chosenLevel: string) {
  const session = await getSession();
  if (!session.user) throw new Error('Unauthorized');
  return await getOrCreateProgress(session.user.id, taleSlug, chosenLevel);
}

export async function updateCurrentScene(taleSlug: string, nextSceneSlug: string) {
  const session = await getSession();
  if (!session.user) throw new Error('Unauthorized');

  const tale = await db.query.tales.findFirst({
    where: (t, { eq }) => eq(t.slug, taleSlug),
  });
  if (!tale) throw new Error('Tale not found');

  await db.update(userProgress)
    .set({ currentSceneSlug: nextSceneSlug, updatedAt: new Date() })
    .where(and(eq(userProgress.userId, session.user.id), eq(userProgress.taleId, tale.id)));
}

export async function markSceneComplete(taleSlug: string, sceneSlug: string) {
  const session = await getSession();
  if (!session.user) throw new Error('Unauthorized');

  const tale = await db.query.tales.findFirst({
    where: (t, { eq }) => eq(t.slug, taleSlug),
  });
  if (!tale) throw new Error('Tale not found');

  const progress = await db.query.userProgress.findFirst({
    where: (up, { eq, and }) => and(
      eq(up.userId, session.user!.id),
      eq(up.taleId, tale.id),
    ),
  });

  const chosenLevel = progress?.chosenLevel ?? 'beginner';
  await awardXp(session.user.id, getXpForAction('scene_completed', chosenLevel), 'scene_completed', tale.id);
}
