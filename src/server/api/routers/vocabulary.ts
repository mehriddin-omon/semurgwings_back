import { eq, and, gte, lte, count } from 'drizzle-orm';
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { protectedProcedure, router } from '../trpc';
import { userVocabulary, vocabulary } from '@/server/db/schema';
import { trackWordInteraction, updateMasteryScore } from '@/server/services/vocabulary-service';

export const vocabularyRouter = router({
  trackWord: protectedProcedure
    .input(
      z.object({
        wordEn: z.string(),
        sceneSlug: z.string(),
        emotionTag: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const result = await trackWordInteraction(ctx.session.user.id, input.wordEn, input.emotionTag);
      if (!result) throw new TRPCError({ code: 'NOT_FOUND', message: 'Word not found in vocabulary' });
      return { mastery: result.masteryScore };
    }),

  submitWordLabExercise: protectedProcedure
    .input(z.object({ vocabularyId: z.string(), answer: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const word = await ctx.db.query.vocabulary.findFirst({
        where: (v, { eq }) => eq(v.id, input.vocabularyId),
      });
      if (!word) throw new TRPCError({ code: 'NOT_FOUND', message: 'Word not found' });

      const correct = word.wordEn.toLowerCase().trim() === input.answer.toLowerCase().trim();
      const result = await updateMasteryScore(ctx.session.user.id, input.vocabularyId, correct);

      return {
        correct,
        newMastery: result?.newMastery ?? 0,
        correctAnswer: word.wordEn,
      };
    }),

  getUserTaleVocab: protectedProcedure
    .input(z.object({ taleSlug: z.string() }))
    .query(async ({ ctx, input }) => {
      const items = await ctx.db.query.userVocabulary.findMany({
        where: (uv, { eq }) => eq(uv.userId, ctx.session.user.id),
        with: { vocabulary: true },
        orderBy: (uv, { desc }) => [desc(uv.firstSeenAt)],
      });

      return items.map((item) => ({
        ...item.vocabulary,
        mastery: item.masteryScore,
        timesSeen: item.timesSeen,
        firstSeenEmotion: item.firstSeenEmotion,
        icon: item.masteryScore >= 80 ? 'master' : item.masteryScore >= 30 ? 'known' : 'new',
      }));
    }),

  getNewWordsForGame: protectedProcedure
    .input(z.object({ taleSlug: z.string(), limit: z.number().min(1).max(20).default(8) }))
    .query(async ({ ctx, input }) => {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

      const recentItems = await ctx.db.query.userVocabulary.findMany({
        where: (uv, { eq, and, gte }) => and(
          eq(uv.userId, ctx.session.user.id),
          gte(uv.firstSeenAt, oneHourAgo),
        ),
        with: { vocabulary: true },
        limit: input.limit,
        orderBy: (uv, { desc }) => [desc(uv.firstSeenAt)],
      });

      return recentItems.map((item) => ({
        id: item.vocabulary?.id,
        wordEn: item.vocabulary?.wordEn,
        translationUz: item.vocabulary?.translationUz,
        cefrLevel: item.vocabulary?.cefrLevel,
        mastery: item.masteryScore,
      }));
    }),

  getWordLabItems: protectedProcedure
    .input(z.object({ taleSlug: z.string() }))
    .query(async ({ ctx, input }) => {
      // Words due for review (nextReviewAt <= now) or new words (mastery < 30)
      const now = new Date();
      const items = await ctx.db.query.userVocabulary.findMany({
        where: (uv, { eq, and, or, lte, lt }) => and(
          eq(uv.userId, ctx.session.user.id),
          or(
            lte(uv.nextReviewAt, now),
            lt(uv.masteryScore, 30),
          ),
        ),
        with: { vocabulary: true },
        limit: 20,
        orderBy: (uv, { asc }) => [asc(uv.masteryScore)],
      });

      return items.map((item) => ({
        vocabularyId: item.vocabularyId,
        wordEn: item.vocabulary?.wordEn ?? '',
        translationUz: item.vocabulary?.translationUz ?? '',
        exampleEn: item.vocabulary?.exampleSentenceEn ?? '',
        mastery: item.masteryScore,
        cefrLevel: item.vocabulary?.cefrLevel,
      }));
    }),
});
