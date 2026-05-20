'use server';

import { getSession } from '@/server/lib/auth';
import { awardXp, incrementStreak } from '@/server/services/xp-service';
import { evaluateAchievements } from '@/server/services/achievement-service';

export async function awardUserXp(amount: number, reason: string, relatedId?: string) {
  const session = await getSession();
  if (!session.user) throw new Error('Unauthorized');
  return await awardXp(session.user.id, amount, reason, relatedId);
}

export async function updateUserStreak() {
  const session = await getSession();
  if (!session.user) throw new Error('Unauthorized');
  return await incrementStreak(session.user.id);
}

export async function checkAchievements() {
  const session = await getSession();
  if (!session.user) throw new Error('Unauthorized');
  return await evaluateAchievements(session.user.id);
}
