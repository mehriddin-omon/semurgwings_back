import { eq, and, sql } from 'drizzle-orm';
import { db } from '@/server/db';
import { userVocabulary, vocabulary } from '@/server/db/schema';

export async function trackWordInteraction(userId: string, wordEn: string, emotionTag: string, sceneId?: string) {
  const word = await db.query.vocabulary.findFirst({
    where: (v, { eq }) => eq(v.wordEn, wordEn),
  });
  if (!word) return null;

  const existing = await db.query.userVocabulary.findFirst({
    where: (uv, { eq, and }) => and(eq(uv.userId, userId), eq(uv.vocabularyId, word.id)),
  });

  if (existing) {
    const [updated] = await db.update(userVocabulary)
      .set({ timesSeen: sql`times_seen + 1`, lastReviewedAt: new Date() })
      .where(eq(userVocabulary.id, existing.id))
      .returning();
    return updated;
  }

  const [inserted] = await db.insert(userVocabulary).values({
    userId,
    vocabularyId: word.id,
    firstSeenEmotion: emotionTag,
    firstSeenSceneId: sceneId ?? null,
  }).returning();
  return inserted;
}

export async function updateMasteryScore(userId: string, vocabularyId: string, correct: boolean) {
  const entry = await db.query.userVocabulary.findFirst({
    where: (uv, { eq, and }) => and(eq(uv.userId, userId), eq(uv.vocabularyId, vocabularyId)),
  });
  if (!entry) return null;

  const currentMastery = entry.masteryScore;
  const correct_count = entry.timesCorrectInGame + (correct ? 1 : 0);
  const wrong_count = entry.timesWrongInGame + (correct ? 0 : 1);
  const total = correct_count + wrong_count;

  // Simple mastery: (correct / total) * 100, capped at 100
  const newMastery = total > 0 ? Math.min(100, Math.round((correct_count / total) * 100)) : currentMastery;

  // Spaced repetition intervals (days) based on mastery
  const intervalDays = newMastery >= 80 ? 7 : newMastery >= 50 ? 3 : newMastery >= 20 ? 1 : 0;
  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + intervalDays);

  const [updated] = await db.update(userVocabulary)
    .set({
      timesCorrectInGame: correct_count,
      timesWrongInGame: wrong_count,
      masteryScore: newMastery,
      lastReviewedAt: new Date(),
      nextReviewAt: nextReview,
    })
    .where(eq(userVocabulary.id, entry.id))
    .returning();

  return { updated, correct, newMastery };
}
