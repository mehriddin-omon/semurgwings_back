import { eq, count } from 'drizzle-orm';
import { z } from 'zod';
import { protectedProcedure, router } from '../trpc';
import { users, userProgress, userVocabulary, userAchievements } from '@/server/db/schema';
import { calculateRank } from '@/server/services/xp-service';

export const userRouter = router({
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const profile = await ctx.db.query.users.findFirst({
      where: (u, { eq }) => eq(u.id, ctx.session.user.id),
    });

    if (!profile) return null;

    return {
      ...profile,
      rank: calculateRank(profile.xpTotal),
    };
  }),

  getStats: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.query.users.findFirst({
      where: (u, { eq }) => eq(u.id, ctx.session.user.id),
    });

    const [completedResult] = await ctx.db
      .select({ count: count() })
      .from(userProgress)
      .where(eq(userProgress.userId, ctx.session.user.id));

    const [wordCountResult] = await ctx.db
      .select({ count: count() })
      .from(userVocabulary)
      .where(eq(userVocabulary.userId, ctx.session.user.id));

    const [achievementCountResult] = await ctx.db
      .select({ count: count() })
      .from(userAchievements)
      .where(eq(userAchievements.userId, ctx.session.user.id));

    return {
      xp: user?.xpTotal ?? 0,
      rank: calculateRank(user?.xpTotal ?? 0),
      streak: user?.streakCurrent ?? 0,
      longestStreak: user?.streakLongest ?? 0,
      wordCount: wordCountResult?.count ?? 0,
      talesCompleted: completedResult?.count ?? 0,
      achievements: achievementCountResult?.count ?? 0,
    };
  }),

  getDashboard: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.query.users.findFirst({
      where: (u, { eq }) => eq(u.id, ctx.session.user.id),
    });

    const inProgress = await ctx.db.query.userProgress.findMany({
      where: (up, { eq, and }) => and(
        eq(up.userId, ctx.session.user.id),
        eq(up.status, 'in_progress'),
      ),
      with: { tale: true },
      limit: 5,
      orderBy: (up, { desc }) => [desc(up.updatedAt)],
    });

    const recentAchievements = await ctx.db.query.userAchievements.findMany({
      where: (ua, { eq }) => eq(ua.userId, ctx.session.user.id),
      with: { achievement: true },
      limit: 5,
      orderBy: (ua, { desc }) => [desc(ua.unlockedAt)],
    });

    return {
      user: { ...user, rank: calculateRank(user?.xpTotal ?? 0) },
      inProgress,
      recentAchievements,
    };
  }),

  completeOnboarding: protectedProcedure
    .input(
      z.object({
        displayName: z.string().min(2).max(30),
        preferredLevel: z.enum(['beginner', 'intermediate', 'advanced']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.db.update(users)
        .set({
          displayName: input.displayName,
          preferredLevel: input.preferredLevel,
          updatedAt: new Date(),
        })
        .where(eq(users.id, ctx.session.user.id));
      return { success: true };
    }),
});
