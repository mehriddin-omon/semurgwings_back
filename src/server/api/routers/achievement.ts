import { protectedProcedure, router } from '../trpc';
import { evaluateAchievements } from '@/server/services/achievement-service';

export const achievementRouter = router({
  evaluate: protectedProcedure.query(async ({ ctx }) => {
    const newlyUnlocked = await evaluateAchievements(ctx.session.user.id);
    return { newlyUnlocked };
  }),

  getUserAchievements: protectedProcedure.query(async ({ ctx }) => {
    const items = await ctx.db.query.userAchievements.findMany({
      where: (ua, { eq }) => eq(ua.userId, ctx.session.user.id),
      with: { achievement: true },
      orderBy: (ua, { desc }) => [desc(ua.unlockedAt)],
    });

    return items.map((item) => ({
      ...item.achievement,
      unlockedAt: item.unlockedAt,
    }));
  }),
});
