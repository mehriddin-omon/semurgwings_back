import { eq, and } from 'drizzle-orm';
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { protectedProcedure, router } from '../trpc';
import { userProgress } from '@/server/db/schema';
import { awardXp, getXpForAction, incrementStreak } from '@/server/services/xp-service';
import { evaluateAchievements } from '@/server/services/achievement-service';
import { getOrCreateProgress } from '@/server/services/progress-service';

export const progressRouter = router({
  advanceScene: protectedProcedure
    .input(
      z.object({
        taleSlug: z.string(),
        nextSceneSlug: z.string(),
        chosenLevel: z.enum(['beginner', 'intermediate', 'advanced']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const tale = await ctx.db.query.tales.findFirst({
        where: (t, { eq }) => eq(t.slug, input.taleSlug),
      });
      if (!tale) throw new TRPCError({ code: 'NOT_FOUND', message: 'Tale not found' });

      await ctx.db.update(userProgress)
        .set({ currentSceneSlug: input.nextSceneSlug, updatedAt: new Date() })
        .where(and(
          eq(userProgress.userId, ctx.session.user.id),
          eq(userProgress.taleId, tale.id),
        ));

      return { success: true };
    }),

  completeScene: protectedProcedure
    .input(
      z.object({
        taleSlug: z.string(),
        sceneSlug: z.string(),
        chosenLevel: z.enum(['beginner', 'intermediate', 'advanced']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const tale = await ctx.db.query.tales.findFirst({
        where: (t, { eq }) => eq(t.slug, input.taleSlug),
      });
      if (!tale) throw new TRPCError({ code: 'NOT_FOUND', message: 'Tale not found' });

      const xpAmount = getXpForAction('scene_completed', input.chosenLevel);
      await awardXp(ctx.session.user.id, xpAmount, 'scene_completed', tale.id);

      return { success: true, xpAwarded: xpAmount };
    }),

  completeTale: protectedProcedure
    .input(
      z.object({
        taleSlug: z.string(),
        chosenLevel: z.enum(['beginner', 'intermediate', 'advanced']),
        miniGameScore: z.number().min(0).max(100),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const tale = await ctx.db.query.tales.findFirst({
        where: (t, { eq }) => eq(t.slug, input.taleSlug),
      });
      if (!tale) throw new TRPCError({ code: 'NOT_FOUND', message: 'Tale not found' });

      await ctx.db.update(userProgress)
        .set({
          status: 'completed',
          completedAt: new Date(),
          miniGameScore: input.miniGameScore,
          updatedAt: new Date(),
        })
        .where(and(
          eq(userProgress.userId, ctx.session.user.id),
          eq(userProgress.taleId, tale.id),
        ));

      const xpAmount = getXpForAction('tale_completed', input.chosenLevel);
      if (input.miniGameScore === 100) {
        await awardXp(ctx.session.user.id, xpAmount + getXpForAction('game_perfect', input.chosenLevel), 'tale_completed_perfect', tale.id);
      } else {
        await awardXp(ctx.session.user.id, xpAmount, 'tale_completed', tale.id);
      }

      const achievementsUnlocked = await evaluateAchievements(ctx.session.user.id);
      const newStreak = await incrementStreak(ctx.session.user.id);

      return {
        success: true,
        xpAwarded: xpAmount,
        achievementsUnlocked,
        newStreak,
      };
    }),

  getProgress: protectedProcedure
    .input(z.object({ taleSlug: z.string() }))
    .query(async ({ ctx, input }) => {
      const tale = await ctx.db.query.tales.findFirst({
        where: (t, { eq }) => eq(t.slug, input.taleSlug),
      });
      if (!tale) throw new TRPCError({ code: 'NOT_FOUND', message: 'Tale not found' });

      return await ctx.db.query.userProgress.findFirst({
        where: (up, { eq, and }) => and(
          eq(up.userId, ctx.session.user.id),
          eq(up.taleId, tale.id),
        ),
      });
    }),

  startTale: protectedProcedure
    .input(z.object({
      taleSlug: z.string(),
      chosenLevel: z.enum(['beginner', 'intermediate', 'advanced']),
    }))
    .mutation(async ({ ctx, input }) => {
      const progress = await getOrCreateProgress(
        ctx.session.user.id,
        input.taleSlug,
        input.chosenLevel,
      );
      return progress;
    }),

  getUserTales: protectedProcedure.query(async ({ ctx }) => {
    const allProgress = await ctx.db.query.userProgress.findMany({
      where: (up, { eq }) => eq(up.userId, ctx.session.user.id),
      with: { tale: true },
      orderBy: (up, { desc }) => [desc(up.updatedAt)],
    });

    return {
      inProgress: allProgress.filter((p) => p.status === 'in_progress'),
      completed: allProgress.filter((p) => p.status === 'completed'),
    };
  }),
});
