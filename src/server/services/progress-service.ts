import { eq, and } from 'drizzle-orm';
import { db } from '@/server/db';
import { userProgress, tales } from '@/server/db/schema';
import { awardXp, getXpForAction, incrementStreak } from '@/server/services/xp-service';
import { evaluateAchievements } from '@/server/services/achievement-service';

export async function getOrCreateProgress(userId: string, taleSlug: string, chosenLevel: string) {
  const tale = await db.query.tales.findFirst({
    where: (t, { eq }) => eq(t.slug, taleSlug),
  });
  if (!tale) return null;

  const existing = await db.query.userProgress.findFirst({
    where: (up, { eq, and }) => and(
      eq(up.userId, userId),
      eq(up.taleId, tale.id),
      eq(up.chosenLevel, chosenLevel),
    ),
  });
  if (existing) return existing;

  const [progress] = await db.insert(userProgress).values({
    userId,
    taleId: tale.id,
    chosenLevel,
    currentSceneSlug: '',
  }).returning();

  await awardXp(userId, getXpForAction('tale_started', chosenLevel), 'tale_started', tale.id);
  return progress;
}

export async function completeTale(userId: string, taleId: string, chosenLevel: string, miniGameScore = 0) {
  await db.update(userProgress)
    .set({ status: 'completed', completedAt: new Date(), miniGameScore, updatedAt: new Date() })
    .where(and(eq(userProgress.userId, userId), eq(userProgress.taleId, taleId)));

  const xpAmount = getXpForAction('tale_completed', chosenLevel);
  await awardXp(userId, xpAmount, 'tale_completed', taleId);
  const achievementsUnlocked = await evaluateAchievements(userId);
  const newStreak = await incrementStreak(userId);

  return { xpAwarded: xpAmount, achievementsUnlocked, streak: newStreak };
}
