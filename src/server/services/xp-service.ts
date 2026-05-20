import { eq, sql } from 'drizzle-orm';
import { db } from '@/server/db';
import { users, xpEvents } from '@/server/db/schema';

export async function awardXp(userId: string, amount: number, reason: string, relatedId?: string) {
  await db.insert(xpEvents).values({ userId, amount, reason, relatedId });
  await db.update(users)
    .set({ xpTotal: sql`xp_total + ${amount}`, updatedAt: new Date() })
    .where(eq(users.id, userId));
  return amount;
}

export async function incrementStreak(userId: string) {
  const user = await db.query.users.findFirst({ where: (u, { eq }) => eq(u.id, userId) });
  if (!user) return 0;

  const now = new Date();
  const last = user.lastActiveAt;
  const daysSince = last
    ? (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
    : 999;

  let newStreak: number;
  if (daysSince > 1) {
    newStreak = 1;
  } else {
    newStreak = user.streakCurrent + 1;
  }

  const newLongest = Math.max(newStreak, user.streakLongest);
  await db.update(users)
    .set({ streakCurrent: newStreak, streakLongest: newLongest, lastActiveAt: now, updatedAt: now })
    .where(eq(users.id, userId));

  return newStreak;
}

export function calculateRank(xpTotal: number): number {
  if (xpTotal < 500) return 1;
  if (xpTotal < 1000) return 2;
  if (xpTotal < 2000) return 3;
  return Math.floor(xpTotal / 1000) + 2;
}

export function getXpForAction(actionType: string, level: string): number {
  const rewards: Record<string, Record<string, number>> = {
    tale_completed:  { beginner: 50,  intermediate: 100, advanced: 200 },
    choice_correct:  { beginner: 5,   intermediate: 5,   advanced: 5   },
    game_perfect:    { beginner: 30,  intermediate: 30,  advanced: 30  },
    first_tale:      { beginner: 20,  intermediate: 20,  advanced: 20  },
    scene_completed: { beginner: 10,  intermediate: 10,  advanced: 10  },
    tale_started:    { beginner: 5,   intermediate: 5,   advanced: 5   },
  };
  return rewards[actionType]?.[level] ?? 0;
}
