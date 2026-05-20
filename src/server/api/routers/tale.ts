import { eq, and, count } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { publicProcedure, router } from '../trpc';
import { scenes, tales } from '@/server/db/schema';

export const taleRouter = router({
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      const tale = await ctx.db.query.tales.findFirst({
        where: (t, { eq, and }) => and(eq(t.slug, input.slug), eq(t.status, 'published')),
        with: {
          characters: true,
          scenes: {
            orderBy: (s, { asc }) => [asc(s.sceneOrder)],
          },
        },
      });

      if (!tale) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Tale not found' });
      }

      return tale;
    }),

  list: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).default(10),
        offset: z.number().min(0).default(0),
        level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      return await ctx.db.query.tales.findMany({
        where: (t, { eq }) => eq(t.status, 'published'),
        limit: input.limit,
        offset: input.offset,
        orderBy: (t, { asc, desc }) => [asc(t.displayOrder), desc(t.publishedAt)],
      });
    }),

  getPreview: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      const tale = await ctx.db.query.tales.findFirst({
        where: (t, { eq, and }) => and(eq(t.slug, input.slug), eq(t.status, 'published')),
      });

      if (!tale) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Tale not found' });
      }

      const [sceneCountResult] = await ctx.db
        .select({ count: count() })
        .from(scenes)
        .where(eq(scenes.taleId, tale.id));

      const [vocabCountResult] = await ctx.db
        .select({ count: count() })
        .from(scenes)
        .where(eq(scenes.taleId, tale.id));

      return {
        tale,
        sceneCount: sceneCountResult?.count ?? 0,
        estimatedMinutes: tale.estimatedMinutes ?? {},
      };
    }),

  getScene: publicProcedure
    .input(
      z.object({
        slug: z.string(),
        sceneSlug: z.string(),
        level: z.enum(['beginner', 'intermediate', 'advanced']),
      })
    )
    .query(async ({ ctx, input }) => {
      const tale = await ctx.db.query.tales.findFirst({
        where: (t, { eq, and }) => and(eq(t.slug, input.slug), eq(t.status, 'published')),
      });

      if (!tale) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Tale not found' });
      }

      const scene = await ctx.db.query.scenes.findFirst({
        where: (s, { eq, and }) => and(eq(s.taleId, tale.id), eq(s.slug, input.sceneSlug)),
        with: {
          dialogues: {
            orderBy: (d, { asc }) => [asc(d.dialogueOrder)],
            with: { variants: true, character: true },
          },
          choices: {
            orderBy: (c, { asc }) => [asc(c.choiceOrder)],
            with: { variants: true },
          },
        },
      });

      if (!scene) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Scene not found' });
      }

      return scene;
    }),
});
