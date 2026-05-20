'use server';

import { getSession } from '@/server/lib/auth';
import { trackWordInteraction, updateMasteryScore } from '@/server/services/vocabulary-service';

export async function trackVocabInteraction(wordEn: string, emotionTag: string, sceneId?: string) {
  const session = await getSession();
  if (!session.user) throw new Error('Unauthorized');
  return await trackWordInteraction(session.user.id, wordEn, emotionTag, sceneId);
}

export async function submitVocabExercise(vocabularyId: string, answer: string) {
  const session = await getSession();
  if (!session.user) throw new Error('Unauthorized');

  const { db } = await import('@/server/db');
  const word = await db.query.vocabulary.findFirst({
    where: (v, { eq }) => eq(v.id, vocabularyId),
  });
  if (!word) throw new Error('Word not found');

  const correct = word.wordEn.toLowerCase().trim() === answer.toLowerCase().trim();
  return await updateMasteryScore(session.user.id, vocabularyId, correct);
}
