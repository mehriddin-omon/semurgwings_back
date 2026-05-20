export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
export type Level = (typeof LEVELS)[number];

export const TALE_STATUSES = ['draft', 'published', 'archived'] as const;
export type TaleStatus = (typeof TALE_STATUSES)[number];

export const USER_ROLES = ['student', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const SPEAKER_TYPES = ['narrator', 'character', 'user'] as const;
export type SpeakerType = (typeof SPEAKER_TYPES)[number];

export const EMOTION_TAGS = ['warm', 'tense', 'sad', 'triumphant'] as const;
export type EmotionTag = (typeof EMOTION_TAGS)[number];

export const CEFR_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

export const XP_REWARDS = {
  tale_completed:  { beginner: 50,  intermediate: 100, advanced: 200 },
  choice_correct:  { beginner: 5,   intermediate: 5,   advanced: 5   },
  game_perfect:    { beginner: 30,  intermediate: 30,  advanced: 30  },
  first_tale:      { beginner: 20,  intermediate: 20,  advanced: 20  },
  scene_completed: { beginner: 10,  intermediate: 10,  advanced: 10  },
  tale_started:    { beginner: 5,   intermediate: 5,   advanced: 5   },
} as const;

export const RANK_THRESHOLDS = [0, 500, 1000, 2000, 3500, 5000, 7500, 10000] as const;

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'mehriddinomonboyev@gmail.com';
