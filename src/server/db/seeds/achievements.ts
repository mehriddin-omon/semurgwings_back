import { db } from '@/server/db';
import { achievements } from '@/server/db/schema';
import { sql } from 'drizzle-orm';

const ACHIEVEMENTS = [
  {
    slug: 'first-tale',
    titleEn: 'First Story',
    titleUz: 'Birinchi Hikoya',
    descriptionEn: 'Complete your first tale',
    descriptionUz: 'Birinchi hikoyangizni tugatdingiz',
    criteriaType: 'tale_completed',
    criteriaValue: { count: 1 },
    xpReward: 20,
  },
  {
    slug: 'word-collector-10',
    titleEn: 'Word Collector',
    titleUz: "So'z Yig'uvchi",
    descriptionEn: 'Learn 10 new English words',
    descriptionUz: "10 ta yangi inglizcha so'z o'rgandingiz",
    criteriaType: 'word_count',
    criteriaValue: { wordCount: 10 },
    xpReward: 15,
  },
  {
    slug: 'word-collector-50',
    titleEn: 'Vocabulary Builder',
    titleUz: "Lug'at Quruvchi",
    descriptionEn: 'Learn 50 new English words',
    descriptionUz: "50 ta yangi inglizcha so'z o'rgandingiz",
    criteriaType: 'word_count',
    criteriaValue: { wordCount: 50 },
    xpReward: 50,
  },
  {
    slug: 'word-collector-100',
    titleEn: 'Wordsmith',
    titleUz: 'Til Ustasi',
    descriptionEn: 'Learn 100 new English words',
    descriptionUz: "100 ta yangi inglizcha so'z o'rgandingiz",
    criteriaType: 'word_count',
    criteriaValue: { wordCount: 100 },
    xpReward: 100,
  },
  {
    slug: 'streak-3',
    titleEn: '3-Day Streak',
    titleUz: '3 Kunlik Seriya',
    descriptionEn: 'Study 3 days in a row',
    descriptionUz: '3 kun ketma-ket o\'qidingiz',
    criteriaType: 'streak',
    criteriaValue: { streakDays: 3 },
    xpReward: 30,
  },
  {
    slug: 'streak-7',
    titleEn: 'Week Warrior',
    titleUz: 'Hafta Qahramoni',
    descriptionEn: 'Study 7 days in a row',
    descriptionUz: '7 kun ketma-ket o\'qidingiz',
    criteriaType: 'streak',
    criteriaValue: { streakDays: 7 },
    xpReward: 70,
  },
  {
    slug: 'streak-30',
    titleEn: 'Month Master',
    titleUz: 'Oy Ustasi',
    descriptionEn: 'Study 30 days in a row',
    descriptionUz: '30 kun ketma-ket o\'qidingiz',
    criteriaType: 'streak',
    criteriaValue: { streakDays: 30 },
    xpReward: 300,
  },
];

async function seedAchievements() {
  console.log('Seeding achievements...');

  for (const achievement of ACHIEVEMENTS) {
    await db.insert(achievements)
      .values(achievement)
      .onConflictDoUpdate({
        target: achievements.slug,
        set: {
          titleEn: achievement.titleEn,
          titleUz: achievement.titleUz,
          descriptionEn: achievement.descriptionEn,
          descriptionUz: achievement.descriptionUz,
          criteriaValue: achievement.criteriaValue,
          xpReward: achievement.xpReward,
        },
      });
  }

  console.log(`✅ Seeded ${ACHIEVEMENTS.length} achievements`);
}

seedAchievements().catch((e) => {
  console.error('Seed failed:', e);
  process.exit(1);
});
