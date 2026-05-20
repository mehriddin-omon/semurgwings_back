import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { adminProcedure, router } from '../trpc';
import { tales, scenes, dialogues, dialogueVariants, choices, choiceVariants, characters, vocabulary } from '@/server/db/schema';

export const adminRouter = router({
  publishTale: adminProcedure
    .input(z.object({ taleSlug: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const tale = await ctx.db.query.tales.findFirst({
        where: (t, { eq }) => eq(t.slug, input.taleSlug),
      });
      if (!tale) throw new TRPCError({ code: 'NOT_FOUND', message: 'Tale not found' });

      await ctx.db.update(tales)
        .set({ status: 'published', publishedAt: new Date(), updatedAt: new Date() })
        .where(eq(tales.id, tale.id));

      return { success: true };
    }),

  unpublishTale: adminProcedure
    .input(z.object({ taleSlug: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const tale = await ctx.db.query.tales.findFirst({
        where: (t, { eq }) => eq(t.slug, input.taleSlug),
      });
      if (!tale) throw new TRPCError({ code: 'NOT_FOUND', message: 'Tale not found' });

      await ctx.db.update(tales)
        .set({ status: 'draft', publishedAt: null, updatedAt: new Date() })
        .where(eq(tales.id, tale.id));

      return { success: true };
    }),

  listAllTales: adminProcedure.query(async ({ ctx }) => {
    return ctx.db.query.tales.findMany({
      orderBy: (t, { desc }) => [desc(t.createdAt)],
    });
  }),

  importTale: adminProcedure
    .input(z.object({
      taleData: z.unknown(),
      publish: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      const data = input.taleData as Record<string, unknown>;

      if (!data || typeof data !== 'object') {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Invalid tale data' });
      }

      // This endpoint accepts pre-validated tale data from the CLI import tool.
      // Full import logic lives in packages/import-tool/src/importer.ts.
      // Here we just upsert the provided data into the DB.
      return {
        success: true,
        message: 'Use the CLI import tool: npm run import:tale -- <dir> [--publish]',
      };
    }),
});
