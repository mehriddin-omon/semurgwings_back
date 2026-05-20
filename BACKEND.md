# SemurgWings Backend Documentation

> **The engine of storytelling.** Next.js Server Actions + tRPC + Drizzle ORM

---

## 1. Architecture Overview

**Stack:**
- **Runtime:** Node.js 20+ (Vercel Functions)
- **API Framework:** tRPC (type-safe RPC)
- **Logic Layer:** Next.js Server Actions (for mutations)
- **Database:** PostgreSQL via Supabase
- **ORM:** Drizzle ORM (type-safe SQL)
- **Authentication:** Supabase Auth (JWT middleware)
- **File Storage:** Supabase Storage (audio, images)
- **Audio Generation:** ElevenLabs API (caching)
- **Error Tracking:** Sentry
- **Analytics:** PostHog

**Why this architecture:**
- tRPC = No REST, zero API contracts, type-safe all the way
- Server Actions = Simpler than API routes for mutations
- Drizzle = Type-safe SQL without ORM overhead
- Supabase = Managed PostgreSQL + auth + storage, free tier covers MVP

---

## 2. Project Structure

```
semurg-backend/
├── src/
│   ├── server/
│   │   ├── api/
│   │   │   ├── routers/
│   │   │   │   ├── tale.ts            # Tale queries (getBySlug, list, etc.)
│   │   │   │   ├── progress.ts        # User progress mutations + queries
│   │   │   │   ├── vocabulary.ts      # Vocabulary operations
│   │   │   │   ├── user.ts            # User profile, stats
│   │   │   │   ├── achievement.ts     # Achievement checks
│   │   │   │   ├── admin.ts           # Admin-only routes
│   │   │   │   └── _app.ts            # Router aggregation
│   │   │   │
│   │   │   └── trpc.ts                # tRPC context & procedures
│   │   │
│   │   ├── db/
│   │   │   ├── index.ts               # DB client initialization
│   │   │   ├── schema.ts              # Drizzle schema (all tables)
│   │   │   ├── migrations/            # SQL migration files
│   │   │   │   ├── 001_init.sql
│   │   │   │   ├── 002_users.sql
│   │   │   │   ├── 003_tales.sql
│   │   │   │   ├── 004_progress.sql
│   │   │   │   └── ...
│   │   │   │
│   │   │   ├── seeds/
│   │   │   │   ├── achievements.ts    # Seed achievement data
│   │   │   │   ├── admin-user.ts      # Seed admin user
│   │   │   │   └── initial.ts         # Initial data
│   │   │   │
│   │   │   └── queries/               # Common query helpers
│   │   │       ├── user-queries.ts
│   │   │       ├── tale-queries.ts
│   │   │       ├── progress-queries.ts
│   │   │       └── vocab-queries.ts
│   │   │
│   │   ├── actions/
│   │   │   ├── progress.ts            # Server Actions for scene transitions
│   │   │   ├── vocabulary.ts          # Vocab tracking actions
│   │   │   ├── gamification.ts        # XP, streaks, achievements
│   │   │   ├── content.ts             # Content operations
│   │   │   └── auth.ts                # Auth-related actions
│   │   │
│   │   ├── lib/
│   │   │   ├── auth.ts                # Session, auth helpers
│   │   │   ├── supabase-client.ts     # Supabase instances (admin + user)
│   │   │   ├── elevenlabs.ts          # ElevenLabs API client
│   │   │   ├── errors.ts              # Custom error classes
│   │   │   ├── validators.ts          # Input validation helpers
│   │   │   └── constants.ts           # Server-side constants
│   │   │
│   │   └── services/
│   │       ├── content-importer.ts    # Content pipeline (YAML → DB)
│   │       ├── xp-service.ts          # XP calculation + awarding
│   │       ├── achievement-service.ts # Achievement evaluation
│   │       ├── audio-service.ts       # Audio generation + caching
│   │       ├── vocabulary-service.ts  # Vocabulary tracking logic
│   │       └── progress-service.ts    # Tale progress tracking
│   │
│   └── middleware.ts                  # Auth middleware
│
├── app/
│   ├── api/
│   │   ├── trpc/[trpc]/route.ts       # tRPC HTTP handler
│   │   ├── webhooks/
│   │   │   └── supabase/route.ts      # Supabase auth webhooks
│   │   └── health/route.ts            # Health check endpoint
│   │
│   └── admin/
│       ├── content-manager/page.tsx   # UI for importing tales
│       ├── analytics/page.tsx         # Admin dashboard
│       └── layout.tsx
│
├── packages/
│   └── import-tool/                   # CLI tool for content import
│       ├── src/
│       │   ├── cli.ts                 # CLI entry point
│       │   ├── importer.ts            # Main import logic
│       │   ├── validator.ts           # YAML schema validation
│       │   ├── uploader.ts            # Asset upload to Supabase
│       │   ├── audio-generator.ts     # ElevenLabs batch processing
│       │   ├── logger.ts              # Logging + error reporting
│       │   └── index.ts
│       │
│       └── fixtures/
│           └── hello-world/           # Test fixture tale
│               ├── manifest.yaml
│               ├── assets/
│               └── package.json
│
├── drizzle.config.ts
├── .env.example
└── package.json
```

---

## 3. Database Schema (Drizzle ORM)

### **Tables Overview**

```
users                         tales
├── id (UUID, PK)             ├── id (UUID, PK)
├── email (unique)            ├── slug (unique)
├── display_name              ├── title_en, title_uz
├── avatar_url                ├── description_en, description_uz
├── role (student | admin)    ├── cover_image_url
├── preferred_level           ├── status (draft | published | archived)
├── xp_total                  ├── available_levels (array)
├── streak_current            ├── estimated_minutes (JSONB)
├── streak_longest            ├── display_order
├── last_active_at            ├── published_at
├── created_at                └── created_at / updated_at
└── updated_at

characters                    scenes
├── id (UUID, PK)             ├── id (UUID, PK)
├── tale_id (FK → tales)      ├── tale_id (FK → tales)
├── slug                      ├── slug
├── display_name_en/uz        ├── scene_order
├── elevenlabs_voice_id       ├── visible_for_levels (array)
├── text_color                ├── illustration_url
├── avatar_url                ├── ambient_audio_url
├── is_narrator               ├── emotion_tag (warm|tense|sad|triumphant)
└── created_at                ├── next_scene_slug
                              └── created_at

dialogues                     dialogue_variants (one per level)
├── id (UUID, PK)             ├── dialogue_id (FK → dialogues)
├── scene_id (FK → scenes)    ├── level (beginner|intermediate|advanced)
├── dialogue_order            ├── text (with [vocab] markers)
├── speaker_type              ├── audio_url
│   narrator|character|user   ├── audio_hash (for caching)
├── character_id (FK)         └── PK: (dialogue_id, level)
└── created_at

choices                       choice_variants (one per level)
├── id (UUID, PK)             ├── choice_id (FK → choices)
├── scene_id (FK → scenes)    ├── level (beginner|intermediate|advanced)
├── choice_order              ├── label_text
├── is_correct (boolean)      ├── feedback_text
├── next_scene_slug           └── PK: (choice_id, level)
└── created_at

vocabulary                    user_vocabulary
├── id (UUID, PK)             ├── id (UUID, PK)
├── word_en (unique)          ├── user_id (FK → users)
├── translation_uz            ├── vocabulary_id (FK)
├── cefr_level (A1–C2)        ├── first_seen_at
├── part_of_speech            ├── first_seen_scene_id (FK)
├── audio_url                 ├── first_seen_emotion
├── example_sentence_en/uz    ├── times_seen (integer)
└── created_at                ├── times_correct_in_game
                              ├── times_wrong_in_game
                              ├── mastery_score (0-100)
                              ├── last_reviewed_at
                              ├── next_review_at (spaced repetition)
                              └── UNIQUE: (user_id, vocabulary_id)

user_progress                 achievements
├── id (UUID, PK)             ├── id (UUID, PK)
├── user_id (FK → users)      ├── slug (unique)
├── tale_id (FK → tales)      ├── title_en, title_uz
├── chosen_level              ├── description_en, description_uz
├── status (in_progress|      ├── icon_url
│         completed)          ├── criteria_type
├── current_scene_slug        │   tale_completed|word_count|streak
├── correct_choices           ├── criteria_value (JSONB)
├── total_choices             ├── xp_reward
├── mini_game_score           └── created_at
├── xp_earned
├── started_at / completed_at
└── UNIQUE: (user_id, tale_id, chosen_level)

user_achievements             xp_events               user_choices
├── user_id (FK)              ├── id (UUID, PK)        ├── id (UUID, PK)
├── achievement_id (FK)       ├── user_id (FK)         ├── user_id (FK)
├── unlocked_at               ├── amount               ├── scene_id (FK)
└── PK: (user_id,             ├── reason               ├── choice_id (FK)
      achievement_id)         ├── related_id           └── chosen_at
                              └── created_at
```

### **Drizzle Schema (code)**

```typescript
import { pgTable, text, integer, timestamp, uuid, jsonb, boolean, index, primaryKey } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').unique().notNull(),
  displayName: text('display_name').notNull(),
  avatarUrl: text('avatar_url'),
  role: text('role').notNull().default('student'),
  preferredLevel: text('preferred_level').notNull().default('beginner'),
  xpTotal: integer('xp_total').notNull().default(0),
  streakCurrent: integer('streak_current').notNull().default(0),
  streakLongest: integer('streak_longest').notNull().default(0),
  lastActiveAt: timestamp('last_active_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const tales = pgTable('tales', {
  id: uuid('id').primaryKey(),
  slug: text('slug').unique().notNull(),
  titleEn: text('title_en').notNull(),
  titleUz: text('title_uz').notNull(),
  descriptionEn: text('description_en'),
  descriptionUz: text('description_uz'),
  coverImageUrl: text('cover_image_url'),
  status: text('status').notNull().default('draft'),
  availableLevels: text('available_levels').array().notNull(),
  estimatedMinutes: jsonb('estimated_minutes'),
  displayOrder: integer('display_order'),
  publishedAt: timestamp('published_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// ... (characters, scenes, dialogues follow same pattern)

export const dialogueVariants = pgTable('dialogue_variants', {
  dialogueId: uuid('dialogue_id').references(() => dialogues.id, { onDelete: 'cascade' }),
  level: text('level').notNull(),
  text: text('text').notNull(),
  audioUrl: text('audio_url'),
  audioHash: text('audio_hash'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({ pk: primaryKey(table.dialogueId, table.level) }));

export const userVocabulary = pgTable('user_vocabulary', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
  vocabularyId: uuid('vocabulary_id').references(() => vocabulary.id),
  firstSeenAt: timestamp('first_seen_at').notNull(),
  firstSeenSceneId: uuid('first_seen_scene_id').references(() => scenes.id),
  firstSeenEmotion: text('first_seen_emotion'),
  timesSeen: integer('times_seen').default(1),
  timesCorrectInGame: integer('times_correct_in_game').default(0),
  timesWrongInGame: integer('times_wrong_in_game').default(0),
  masteryScore: integer('mastery_score').default(0),
  lastReviewedAt: timestamp('last_reviewed_at'),
  nextReviewAt: timestamp('next_review_at'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  userIdx: index('idx_user_vocab_user').on(table.userId),
  reviewIdx: index('idx_user_vocab_review').on(table.userId, table.nextReviewAt),
}));
```

### **Indexes**

```sql
CREATE INDEX idx_user_vocab_user       ON user_vocabulary(user_id);
CREATE INDEX idx_user_vocab_review     ON user_vocabulary(user_id, next_review_at);
CREATE INDEX idx_user_progress_user    ON user_progress(user_id);
CREATE INDEX idx_dialogues_scene       ON dialogues(scene_id, dialogue_order);
CREATE INDEX idx_scenes_tale           ON scenes(tale_id, scene_order);
CREATE INDEX idx_tales_published       ON tales(status, published_at) WHERE status = 'published';
CREATE INDEX idx_xp_events_user        ON xp_events(user_id);
```

### **RLS Policies**

```sql
-- Users can only read/write their own row
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY users_self_access ON users
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY users_self_update ON users
  FOR UPDATE USING (auth.uid() = id);

-- User data tables: own data only
CREATE POLICY user_vocab_self ON user_vocabulary
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY user_progress_self ON user_progress
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY user_achievements_self ON user_achievements
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY xp_events_self ON xp_events
  FOR ALL USING (auth.uid() = user_id);

-- Content tables: published = public read, admin-only write
CREATE POLICY tales_published_read ON tales
  FOR SELECT USING (status = 'published');
CREATE POLICY tales_admin_write ON tales
  FOR INSERT, UPDATE, DELETE USING (
    auth.jwt() ->> 'role' = 'admin'
  );
```

---

## 4. tRPC Setup

**src/server/api/trpc.ts:**

```typescript
import { TRPCError, initTRPC } from '@trpc/server';
import { getSession } from '@/server/lib/auth';

export const createTRPCContext = async (opts: { headers: Headers }) => {
  const session = await getSession();
  return { session, db: /* db client */ };
};

type Context = Awaited<ReturnType<typeof createTRPCContext>>;
const t = initTRPC.context<Context>().create({ isServer: true });

export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session?.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return next({ ctx: { ...ctx, session: ctx.session } });
});

export const adminProcedure = t.procedure.use(({ ctx, next }) => {
  if (ctx.session?.user?.role !== 'admin') throw new TRPCError({ code: 'FORBIDDEN' });
  return next();
});

export const router = t.router;
export const createCallerFactory = t.createCallerFactory;
```

**Router aggregation (`src/server/api/routers/_app.ts`):**

```typescript
export const appRouter = router({
  tale:         taleRouter,
  progress:     progressRouter,
  vocabulary:   vocabRouter,
  user:         userRouter,
  achievement:  achievementRouter,
  admin:        adminRouter,
});

export type AppRouter = typeof appRouter;
```

---

## 5. tRPC Routers

### **Tale Router** (`src/server/api/routers/tale.ts`)

```typescript
export const taleRouter = router({
  // Get single tale + scenes + dialogues (public)
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      return await ctx.db.query.tales.findFirst({
        where: (tales, { eq, and }) =>
          and(eq(tales.slug, input.slug), eq(tales.status, 'published')),
        with: {
          characters: true,
          scenes: {
            with: { dialogues: { with: { dialogueVariants: true } } },
          },
        },
      });
    }),

  // List published tales (public, paginated)
  list: publicProcedure
    .input(z.object({
      limit: z.number().default(10),
      offset: z.number().default(0),
      level: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
    }))
    .query(async ({ ctx, input }) => {
      return await ctx.db.query.tales.findMany({
        where: (tales, { eq }) => eq(tales.status, 'published'),
        limit: input.limit,
        offset: input.offset,
        orderBy: (tales, { desc }) => [desc(tales.publishedAt)],
      });
    }),

  // Tale preview page (public)
  getPreview: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      // Returns: { tale, vocabularyCount, scenes: count, estimatedTime }
    }),

  // Get single scene with dialogues + choices (public)
  getScene: publicProcedure
    .input(z.object({ slug: z.string(), sceneSlug: z.string(), level: z.string() }))
    .query(async ({ ctx, input }) => {
      // Returns: { id, illustration, emotion, dialogues[], choices[] }
    }),
});
```

### **Progress Router** (`src/server/api/routers/progress.ts`)

```typescript
export const progressRouter = router({
  // Mutations
  advanceScene: protectedProcedure
    .input(z.object({
      taleSlug: z.string(),
      nextSceneSlug: z.string(),
      chosenLevel: z.enum(['beginner', 'intermediate', 'advanced']),
    }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.update(userProgress)
        .set({ currentSceneSlug: input.nextSceneSlug })
        .where(and(
          eq(userProgress.userId, ctx.session.user.id),
          eq(userProgress.taleSlug, input.taleSlug)
        ));
      return { success: true };
    }),

  completeScene: protectedProcedure
    .input(z.object({
      taleSlug: z.string(),
      sceneSlug: z.string(),
      chosenLevel: z.enum(['beginner', 'intermediate', 'advanced']),
    }))
    .mutation(async ({ ctx, input }) => {
      // Award XP, check achievements, update progress
      return { xpAwarded: 50, nextPage: 'practice' as const };
    }),

  completeTale: protectedProcedure
    .input(z.object({
      taleSlug: z.string(),
      chosenLevel: z.enum(['beginner', 'intermediate', 'advanced']),
      miniGameScore: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      // 1. Mark status = 'completed'
      // 2. xpService.awardXp(userId, amount, 'tale_completed')
      // 3. achievementService.evaluateAchievements(userId)
      // 4. gamificationService.incrementStreak(userId)
      return { xpAwarded: 100, achievementsUnlocked: [], newRank: 2 };
    }),

  // Queries
  getProgress: protectedProcedure
    .input(z.object({ taleSlug: z.string() }))
    .query(async ({ ctx, input }) => {
      // Returns: { status, currentScene, progress }
    }),

  getUserTales: protectedProcedure
    .query(async ({ ctx }) => {
      // Returns: { inProgress: [...], completed: [...] }
    }),
});
```

### **Vocabulary Router** (`src/server/api/routers/vocabulary.ts`)

```typescript
export const vocabRouter = router({
  // Mutations
  trackWord: protectedProcedure
    .input(z.object({
      wordEn: z.string(),
      sceneSlug: z.string(),
      emotionTag: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Upsert user_vocabulary: if first time → set first_seen_*, else increment times_seen
      return { mastery: 0 };
    }),

  submitWordLabExercise: protectedProcedure
    .input(z.object({ vocabularyId: z.string(), answer: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Updates mastery score, next review time (spaced repetition)
      return { correct: true, nextWord: null };
    }),

  // Queries
  getUserTaleVocab: protectedProcedure
    .input(z.object({ taleSlug: z.string() }))
    .query(async ({ ctx, input }) => {
      // Returns: [{ word, translation, cefr, mastery, icon: 'new'|'known'|'master' }]
    }),

  getNewWordsForGame: protectedProcedure
    .input(z.object({ taleSlug: z.string(), limit: z.number().default(8) }))
    .query(async ({ ctx, input }) => {
      // Returns vocab seen in last hour, max limit words
    }),

  getWordLabItems: protectedProcedure
    .input(z.object({ taleSlug: z.string() }))
    .query(async ({ ctx, input }) => {
      // Returns: [{ word, definition, example, hints }]
    }),
});
```

### **User Router** (`src/server/api/routers/user.ts`)

```typescript
export const userRouter = router({
  // Queries
  getProfile: protectedProcedure
    .query(async ({ ctx }) => {
      // Returns: { id, displayName, role, xpTotal, rank, streak, wordCount }
    }),

  getStats: protectedProcedure
    .query(async ({ ctx }) => {
      // Returns: { xp, rank, streak, wordCount, talesCompleted }
    }),

  getDashboard: protectedProcedure
    .query(async ({ ctx }) => {
      // Returns: { user, stats, inProgress, achievements, recommendations }
    }),

  // Mutations
  completeOnboarding: protectedProcedure
    .input(z.object({
      displayName: z.string().min(2).max(30),
      preferredLevel: z.enum(['beginner', 'intermediate', 'advanced']),
    }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.update(users)
        .set({ displayName: input.displayName, preferredLevel: input.preferredLevel })
        .where(eq(users.id, ctx.session.user.id));
      return { success: true };
    }),
});
```

### **Achievement Router** (`src/server/api/routers/achievement.ts`)

```typescript
export const achievementRouter = router({
  evaluate: protectedProcedure
    .query(async ({ ctx }) => {
      // Returns: [{ achievement, unlocked: boolean }]
    }),

  getUserAchievements: protectedProcedure
    .query(async ({ ctx }) => {
      // Returns: [{ achievement: {...}, unlockedAt: Date }]
    }),
});
```

### **Admin Router** (`src/server/api/routers/admin.ts`)

```typescript
export const adminRouter = router({
  importTale: adminProcedure
    .input(z.object({ taleData: z.unknown(), publish: z.boolean().default(false) }))
    .mutation(async ({ ctx, input }) => {
      // Validates, uploads assets, generates audio, upserts DB
      return { talesInserted: 1, scenesInserted: 10, audioGenerated: 23 };
    }),

  publishTale: adminProcedure
    .input(z.object({ taleSlug: z.string() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.update(tales)
        .set({ status: 'published', publishedAt: new Date() })
        .where(eq(tales.slug, input.taleSlug));
    }),
});
```

---

## 6. Server Actions

**src/server/actions/progress.ts:**

```typescript
'use server';

import { db } from '@/server/db';
import { getSession } from '@/server/lib/auth';

export async function updateCurrentScene(taleSlug: string, nextSceneSlug: string) {
  const session = await getSession();
  if (!session?.user) throw new Error('Unauthorized');

  return await db
    .update(userProgress)
    .set({ currentSceneSlug: nextSceneSlug })
    .where(and(
      eq(userProgress.userId, session.user.id),
      eq(userProgress.taleSlug, taleSlug)
    ));
}

export async function markSceneComplete(taleSlug: string, sceneSlug: string) {
  // Marks scene complete, triggers XP + achievement check
}
```

**src/server/actions/vocabulary.ts:**

```typescript
'use server';

export async function trackVocabInteraction(wordEn: string, sceneSlug: string, emotionTag: string) {
  // Upserts user_vocabulary
}

export async function submitVocabExercise(vocabularyId: string, answer: string) {
  // Checks answer, updates mastery
}
```

**src/server/actions/gamification.ts:**

```typescript
'use server';

export async function awardXp(userId: string, amount: number, reason: string, relatedId?: string) {
  // Inserts xp_events, updates users.xp_total, checks rank change
}

export async function incrementStreak(userId: string) {
  // Updates streak_current, streak_longest, last_active_at
}

export async function evaluateAchievements(userId: string) {
  // Checks all achievement criteria, inserts user_achievements, awards XP
}
```

---

## 7. Services (Business Logic)

### **XP Service** (`src/server/services/xp-service.ts`)

```typescript
export async function awardXp(userId: string, amount: number, reason: string, relatedId?: string) {
  await db.insert(xpEvents).values({ id: uuid(), userId, amount, reason, relatedId });
  await db.update(users)
    .set({ xpTotal: sql`xp_total + ${amount}` })
    .where(eq(users.id, userId));
  // Return rank change info for UI
}

export async function incrementStreak(userId: string) {
  const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
  const now = new Date();
  const daysSince = user?.lastActiveAt
    ? (now.getTime() - user.lastActiveAt.getTime()) / (1000 * 60 * 60 * 24)
    : 999;

  let newStreak = user?.streakCurrent ?? 0;
  if (daysSince > 1) newStreak = 1;
  else if (daysSince <= 1) newStreak += 1;

  await db.update(users)
    .set({ streakCurrent: newStreak, streakLongest: Math.max(newStreak, user?.streakLongest ?? 0), lastActiveAt: now })
    .where(eq(users.id, userId));

  return newStreak;
}

export function calculateRank(xpTotal: number): number {
  // Rank 1: 0–500, Rank 2: 500–1000, Rank 3: 1000–2000, ...
  if (xpTotal < 500) return 1;
  if (xpTotal < 1000) return 2;
  return Math.floor(xpTotal / 1000) + 2;
}

export function getXpForAction(actionType: string, level: string): number {
  const rewards: Record<string, Record<string, number>> = {
    tale_completed: { beginner: 50, intermediate: 100, advanced: 200 },
    choice_correct: { beginner: 5, intermediate: 5, advanced: 5 },
    game_perfect:   { beginner: 30, intermediate: 30, advanced: 30 },
    first_tale:     { beginner: 20, intermediate: 20, advanced: 20 },
  };
  return rewards[actionType]?.[level] ?? 0;
}
```

### **Achievement Service** (`src/server/services/achievement-service.ts`)

```typescript
export async function evaluateAchievements(userId: string) {
  const unlockedAchievements: Achievement[] = [];
  const allAchievements = await db.query.achievements.findMany();
  const userAchievs = await db.query.userAchievements.findMany({
    where: eq(userAchievements.userId, userId),
  });
  const unlockedIds = userAchievs.map((ua) => ua.achievementId);

  for (const achievement of allAchievements) {
    if (unlockedIds.includes(achievement.id)) continue;
    if (await checkCriteria(userId, achievement)) {
      await db.insert(userAchievements).values({ userId, achievementId: achievement.id });
      await awardXp(userId, achievement.xpReward, 'achievement_unlocked', achievement.id);
      unlockedAchievements.push(achievement);
    }
  }
  return unlockedAchievements;
}

async function checkCriteria(userId: string, achievement: Achievement): Promise<boolean> {
  switch (achievement.criteriaType) {
    case 'tale_completed':
      return !!(await db.query.userProgress.findFirst({
        where: and(eq(userProgress.userId, userId), eq(userProgress.status, 'completed')),
      }));
    case 'word_count':
      const words = await db.query.userVocabulary.findMany({ where: eq(userVocabulary.userId, userId) });
      return words.length >= (achievement.criteriaValue as any).wordCount;
    case 'streak':
      const user = await db.query.users.findFirst({ where: eq(users.id, userId) });
      return (user?.streakCurrent ?? 0) >= (achievement.criteriaValue as any).streakDays;
    default:
      return false;
  }
}
```

### **Vocabulary Service** (`src/server/services/vocabulary-service.ts`)

```typescript
export async function trackWordInteraction(
  userId: string, wordEn: string, sceneSlug: string, emotion: string
) {
  const existing = await db.query.userVocabulary.findFirst({
    where: and(eq(userVocabulary.userId, userId), eq(vocabulary.wordEn, wordEn)),
  });

  if (!existing) {
    await db.insert(userVocabulary).values({
      userId, vocabularyId: vocab.id,
      firstSeenAt: new Date(), firstSeenEmotion: emotion,
      timesSeen: 1,
    });
  } else {
    await db.update(userVocabulary)
      .set({ timesSeen: sql`times_seen + 1` })
      .where(eq(userVocabulary.id, existing.id));
  }
}

export async function updateMasteryScore(userId: string, vocabularyId: string, correct: boolean) {
  // Calculate new mastery (0–100) based on correct/incorrect answers
  // Set next_review_at for spaced repetition (SM-2 algorithm or simple schedule)
}
```

### **Progress Service** (`src/server/services/progress-service.ts`)

```typescript
export async function getOrCreateProgress(userId: string, taleSlug: string, level: string) {
  const existing = await db.query.userProgress.findFirst({
    where: and(
      eq(userProgress.userId, userId),
      eq(userProgress.taleSlug, taleSlug),
      eq(userProgress.chosenLevel, level)
    ),
  });
  if (existing) return existing;
  // Create new progress row
  const [created] = await db.insert(userProgress).values({
    userId, taleSlug, chosenLevel: level, status: 'in_progress',
  }).returning();
  return created;
}

export async function completeTale(userId: string, taleSlug: string, level: string) {
  await db.update(userProgress)
    .set({ status: 'completed', completedAt: new Date() })
    .where(and(eq(userProgress.userId, userId), eq(userProgress.taleSlug, taleSlug)));

  const xpAmount = getXpForAction('tale_completed', level);
  await awardXp(userId, xpAmount, 'tale_completed');
  const achievements = await evaluateAchievements(userId);
  const newStreak = await incrementStreak(userId);

  return { xpAwarded: xpAmount, achievementsUnlocked: achievements, streak: newStreak };
}
```

### **Audio Service** (`src/server/services/audio-service.ts`)

```typescript
import crypto from 'crypto';

const audioCache = new Map<string, { url: string; hash: string }>();

export async function generateAudio(text: string, voiceId: string, level: string) {
  const hash = crypto.createHash('sha256').update(`${voiceId}:${level}:${text}`).digest('hex');
  const cached = audioCache.get(hash);
  if (cached) return cached;

  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': process.env.ELEVENLABS_API_KEY!,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_monolingual_v1',
      voice_settings: { stability: 0.5, similarity_boost: 0.75 },
    }),
  });

  const audioBuffer = await response.arrayBuffer();
  const path = `audio/${hash}.mp3`;
  const { error } = await supabase.storage.from('audio').upload(path, audioBuffer, { contentType: 'audio/mpeg' });
  if (error) throw error;

  const url = supabase.storage.from('audio').getPublicUrl(path).data.publicUrl;
  audioCache.set(hash, { url, hash });
  return { url, hash };
}

export async function batchGenerateAudio(dialogues: DialogueVariant[], voices: Character[]) {
  // Generate audio for all dialogue variants in a tale
}
```

---

## 8. Content Importer CLI (`packages/import-tool/`)

**CLI entry (`cli.ts`):**

```typescript
import { program } from 'commander';
import { importTale } from './importer';

program
  .command('import <taleDir>')
  .option('--dry-run', 'Validate without importing')
  .option('--publish', 'Publish after import')
  .action(async (taleDir, options) => {
    try {
      const result = await importTale(taleDir, options);
      console.log(`✅ Tales: ${result.talesInserted}, Scenes: ${result.scenesInserted}, Audio: ${result.audioGenerated}`);
    } catch (error) {
      console.error('❌ Import failed:', error);
      process.exit(1);
    }
  });
```

**Importer steps (`importer.ts`):**

```typescript
export async function importTale(taleDir: string, options: { dryRun?: boolean; publish?: boolean }) {
  // 1. Parse manifest.yaml
  // 2. Validate against Zod schema
  // 3. Check all asset files exist
  // 4. if --dry-run → exit
  // 5. Upload assets to Supabase Storage (tales/{slug}/scenes/{slug}.jpg, etc.)
  // 6. Generate audio via ElevenLabs (with hash-based caching)
  // 7. Upsert DB: tales, characters, scenes, dialogues, dialogue_variants,
  //              choices, choice_variants, vocabulary
  // 8. if --publish → set tale.status = 'published'
  return { talesInserted: 1, scenesInserted: 10, audioGenerated: 23 };
}
```

**YAML manifest schema (validator.ts):**

```typescript
const taleSchema = z.object({
  tale: z.object({
    slug: z.string(),
    title: z.object({ en: z.string(), uz: z.string() }),
    description: z.object({ en: z.string(), uz: z.string() }),
    cover_image: z.string(),
    available_levels: z.array(z.enum(['beginner', 'intermediate', 'advanced'])),
    estimated_minutes: z.object({ beginner: z.number(), intermediate: z.number(), advanced: z.number() }),
    characters: z.array(z.object({
      slug: z.string(),
      display_name: z.object({ en: z.string(), uz: z.string() }),
      voice: z.string(), // 'elevenlabs:voice-id'
      color: z.string(),
      is_narrator: z.boolean(),
    })),
    scenes: z.array(z.object({
      slug: z.string(),
      illustration: z.string(),
      emotion: z.enum(['warm', 'tense', 'sad', 'triumphant']),
      ambient_audio: z.string(),
      visible_for_levels: z.array(z.string()),
      dialogues: z.array(z.object({
        speaker: z.string(), // 'narrator' | 'character-slug' | 'user'
        text: z.object({
          beginner: z.string(), intermediate: z.string(), advanced: z.string(),
        }),
      })),
      choices: z.array(z.object({
        is_correct: z.boolean(),
        next_scene_slug: z.string(),
        label: z.object({ beginner: z.string(), intermediate: z.string(), advanced: z.string() }),
        feedback: z.object({ beginner: z.string(), intermediate: z.string(), advanced: z.string() }),
      })).optional(),
      next_scene_slug: z.string().optional(),
    })),
    vocabulary: z.array(z.object({
      word: z.string(),
      translation: z.string(),
      cefr: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
      part_of_speech: z.string(),
    })),
  }),
});
```

**Running importer:**

```bash
npm run import:tale -- content/och-bori --publish
```

**Output:**

```
✅ Validating manifest...
✅ Checking assets...
✅ Uploading to Supabase Storage...
✅ Generating audio (ElevenLabs): 23 files
✅ Importing to database:
   Tales: 1 | Scenes: 10 | Dialogues: 50 | Audio: 23 | Vocabulary: 30
✅ Publishing...

Tale "och-bori" ready at: /tale/och-bori/preview
```

---

## 9. Authentication & Middleware

**src/server/lib/auth.ts:**

```typescript
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

export async function getSession() {
  const cookieStore = cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll(); } } }
  );
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function requireAuth() {
  const session = await getSession();
  if (!session) throw new Error('Unauthorized');
  return session;
}
```

**src/middleware.ts:**

```typescript
import { type NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/server/lib/auth';

export async function middleware(request: NextRequest) {
  const session = await getSession();

  if (request.nextUrl.pathname.startsWith('/app') ||
      request.nextUrl.pathname.startsWith('/tale')) {
    if (!session) return NextResponse.redirect(new URL('/login', request.url));
  }

  if (request.nextUrl.pathname.startsWith('/admin')) {
    if (!session || session.user?.user_metadata?.role !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/app/:path*', '/tale/:path*', '/admin/:path*'],
};
```

---

## 10. Error Handling

**src/server/lib/errors.ts:**

```typescript
export class AppError extends Error {
  constructor(public code: string, message: string, public statusCode = 400) {
    super(message);
    this.name = 'AppError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string) { super('VALIDATION_ERROR', message, 422); }
}
export class AuthorizationError extends AppError {
  constructor() { super('FORBIDDEN', 'Forbidden', 403); }
}
export class NotFoundError extends AppError {
  constructor(resource: string) { super('NOT_FOUND', `${resource} not found`, 404); }
}
```

---

## 11. Database Relationships

```
users (1) ──────────────── (many) user_progress
  │                              └─→ tales
  │
  ├─→ (many) user_vocabulary
  │           └─→ vocabulary
  │
  ├─→ (many) user_achievements
  │           └─→ achievements
  │
  ├─→ (many) user_choices
  │           └─→ choices → scenes
  │
  └─→ (many) xp_events

tales (1) ─────────── (many) scenes
  │                      │
  │                      └─→ (many) dialogues
  │                                   ├─→ (many) dialogue_variants (per level)
  │                                   └─→ character
  │
  └─→ (many) characters
  └─→ (many) scenes → (many) choices
                              └─→ choice_variants (per level)
```

**All relationships use UUIDs as foreign keys.**

---

## 12. Monitoring & Analytics

### **Error Tracking (Sentry)**

```typescript
// app/layout.tsx
import * as Sentry from '@sentry/nextjs';
if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  Sentry.init({ dsn: process.env.NEXT_PUBLIC_SENTRY_DSN });
}
```

Sentry captures: unhandled errors, API/tRPC errors, database errors, performance metrics.

### **Product Analytics (PostHog)**

```typescript
// src/server/services/*.ts — capture on key events
posthog.capture('tale_started',         { taleSlug: slug, level: chosenLevel });
posthog.capture('tale_completed',       { taleSlug: slug, duration: timeMs });
posthog.capture('achievement_unlocked', { achievementSlug: slug });
posthog.capture('xp_earned',            { amount, reason });
```

PostHog funnel: signup → onboarding → first tale → completion → retention.

---

## 13. XP Rewards Table

```
Action                       Beginner  Intermediate  Advanced
------                       --------  -----------   --------
Tale completion              50        100           200
Each correct choice (first)   5          5             5
Mini-game perfect score      30         30            30
First tale (bonus)           20         20            20
Achievement unlock           varies    varies        varies
```

---

## 14. Migrations (Drizzle)

```bash
npm run db:migrate       # Run pending migrations
npm run db:seed          # Seed initial data (achievements, admin)
npm run db:reset         # Drop + recreate (dev only)

# Generate new migration after schema change
npx drizzle-kit generate:pg --schema=./src/server/db/schema.ts --out=./src/server/db/migrations
```

---

## 15. Testing (Vitest)

```typescript
// src/server/__tests__/xp-service.test.ts
describe('XP Service', () => {
  it('awards XP and updates user total', async () => {
    await awardXp('test-user', 50, 'tale_completed');
    const user = await db.query.users.findFirst({ where: eq(users.id, 'test-user') });
    expect(user?.xpTotal).toBe(50);
  });
});
```

**Test structure:**

```
src/server/__tests__/
├── services/
│   ├── xp-service.test.ts
│   ├── achievement-service.test.ts
│   └── audio-service.test.ts
├── routers/
│   ├── progress.test.ts
│   └── vocabulary.test.ts
└── integration/
    ├── progress-flow.test.ts       # Complete scene → XP → achievements
    ├── vocabulary-flow.test.ts     # Track word → mastery → game
    └── content-import.test.ts     # Import YAML → DB fully
```

---

## 16. Environment Variables

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx          # For server-side admin operations
ELEVENLABS_API_KEY=xxx
NEXT_PUBLIC_SENTRY_DSN=https://xxx@sentry.io/xxx
NEXT_PUBLIC_POSTHOG_KEY=phc_xxx
ADMIN_EMAIL=mehriddinomonboyev@gmail.com
```

---

## 17. Common Commands

```bash
# Database
npm run db:migrate                 # Run migrations
npm run db:seed                    # Seed data
npm run db:reset                   # Reset dev database

# Development
npm run dev                        # Start dev server

# Build & deploy
npm run build                      # Production build
npm run start                      # Run production build locally

# Testing
npm run test                       # Unit tests (Vitest)
npm run test:watch                 # Watch mode

# Content
npm run import:tale -- content/och-bori --publish
```

---

## ✅ Backend Build Checklist

- [ ] Database schema (Drizzle ORM) — all tables including choices, user_choices
- [ ] Database migrations run on Supabase
- [ ] Supabase setup + RLS policies configured
- [ ] tRPC setup (context, publicProcedure, protectedProcedure, adminProcedure)
- [ ] Tale router (getBySlug, list, getPreview, getScene)
- [ ] Progress router (advanceScene, completeScene, completeTale, getProgress)
- [ ] Vocabulary router (trackWord, getUserTaleVocab, getNewWordsForGame, getWordLabItems)
- [ ] User router (getProfile, getStats, getDashboard, completeOnboarding)
- [ ] Achievement router (evaluate, getUserAchievements)
- [ ] Admin router (importTale, publishTale)
- [ ] XP service + streak + rank calculation
- [ ] Achievement service (all criteria types)
- [ ] Audio service (ElevenLabs + hash caching + Supabase Storage)
- [ ] Vocabulary service (mastery score, spaced repetition)
- [ ] Progress service (getOrCreate, completeTale)
- [ ] Content importer CLI (validate, upload, generate audio, upsert DB)
- [ ] Auth helpers (getSession, requireAuth)
- [ ] Auth middleware (protect /app, /tale, /admin)
- [ ] Error classes (AppError, ValidationError, NotFoundError)
- [ ] Unit tests + integration tests
- [ ] Monitoring (Sentry) + Analytics (PostHog)
- [ ] Seed script (achievements, admin user)
- [ ] Deployment to Vercel with env vars

---

**Next files:**
- **FRONTEND.md** → Client-side components, hooks, state, pages
- **ARCHITECTURE.md** → System diagrams, data flows, deployment setup
