import { eq, and } from 'drizzle-orm';
import { db } from '@/server/db';
import { achievements, userAchievements, userProgress, userVocabulary, users } from '@/server/db/schema';
import { awardXp } from '@/server/services/xp-service';

export async function evaluateAchievements(userId: string) {
  const unlocked = await db.query.userAchievements.findMany({
    where: (ua, { eq }) => eq(ua.userId, userId),
  });
  const unlockedIds = new Set(unlocked.map((ua) => ua.achievementId));

  const allAchievements = await db.query.achievements.findMany();
  const newlyUnlocked: (typeof allAchievements)[number][] = [];

  for (const achievement of allAchievements) {
    if (unlockedIds.has(achievement.id)) continue;
    const meets = await meetsUnlockCriteria(userId, achievement.criteriaType, achievement.criteriaValue);
    if (!meets) continue;

    await db.insert(userAchievements).values({ userId, achievementId: achievement.id });
    await awardXp(userId, achievement.xpReward, 'achievement_unlocked', achievement.id);
    newlyUnlocked.push(achievement);
  }

  return newlyUnlocked;
}

async function meetsUnlockCriteria(userId: string, criteriaType: string, criteriaValue: unknown) {
  const cv = criteriaValue as Record<string, number>;

  switch (criteriaType) {
    case 'tale_completed': {
      const progress = await db.query.userProgress.findFirst({
        where: (up, { eq, and }) => and(eq(up.userId, userId), eq(up.status, 'completed')),
      });
      return Boolean(progress);
    }
    case 'word_count': {
      const words = await db.select().from(userVocabulary).where(eq(userVocabulary.userId, userId));
      return words.length >= (cv.wordCount ?? 0);
    }
    case 'streak': {
      const user = await db.query.users.findFirst({
        where: (u, { eq }) => eq(u.id, userId),
      });
      return (user?.streakCurrent ?? 0) >= (cv.streakDays ?? 0);
    }
    default:
      return false;
  }
}
