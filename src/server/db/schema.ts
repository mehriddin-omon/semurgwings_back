import {
  boolean,
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  jsonb,
  index,
  primaryKey,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  displayName: varchar('display_name', { length: 255 }).notNull(),
  avatarUrl: varchar('avatar_url', { length: 1024 }),
  role: varchar('role', { length: 50 }).notNull().default('student'),
  preferredLevel: varchar('preferred_level', { length: 50 }).default('beginner'),
  xpTotal: integer('xp_total').default(0).notNull(),
  streakCurrent: integer('streak_current').default(0).notNull(),
  streakLongest: integer('streak_longest').default(0).notNull(),
  lastActiveAt: timestamp('last_active_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const tales = pgTable('tales', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  titleEn: varchar('title_en', { length: 255 }).notNull(),
  titleUz: varchar('title_uz', { length: 255 }).notNull(),
  descriptionEn: text('description_en'),
  descriptionUz: text('description_uz'),
  coverImageUrl: varchar('cover_image_url', { length: 1024 }),
  status: varchar('status', { length: 50 }).notNull().default('draft'),
  availableLevels: jsonb('available_levels').notNull().default(['beginner', 'intermediate', 'advanced']),
  estimatedMinutes: jsonb('estimated_minutes').notNull().default({}),
  displayOrder: integer('display_order').default(0),
  publishedAt: timestamp('published_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const characters = pgTable('characters', {
  id: uuid('id').defaultRandom().primaryKey(),
  taleId: uuid('tale_id').notNull().references(() => tales.id, { onDelete: 'cascade' }),
  slug: varchar('slug', { length: 255 }).notNull(),
  displayNameEn: varchar('display_name_en', { length: 255 }).notNull(),
  displayNameUz: varchar('display_name_uz', { length: 255 }).notNull(),
  elevenLabsVoiceId: varchar('elevenlabs_voice_id', { length: 255 }),
  textColor: varchar('text_color', { length: 50 }),
  avatarUrl: varchar('avatar_url', { length: 1024 }),
  isNarrator: boolean('is_narrator').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const scenes = pgTable('scenes', {
  id: uuid('id').defaultRandom().primaryKey(),
  taleId: uuid('tale_id').notNull().references(() => tales.id, { onDelete: 'cascade' }),
  slug: varchar('slug', { length: 255 }).notNull(),
  sceneOrder: integer('scene_order').notNull().default(1),
  visibleForLevels: jsonb('visible_for_levels').notNull().default(['beginner', 'intermediate', 'advanced']),
  illustrationUrl: varchar('illustration_url', { length: 1024 }),
  ambientAudioUrl: varchar('ambient_audio_url', { length: 1024 }),
  emotionTag: varchar('emotion_tag', { length: 50 }),
  nextSceneSlug: varchar('next_scene_slug', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const dialogues = pgTable('dialogues', {
  id: uuid('id').defaultRandom().primaryKey(),
  sceneId: uuid('scene_id').notNull().references(() => scenes.id, { onDelete: 'cascade' }),
  dialogueOrder: integer('dialogue_order').notNull().default(1),
  speakerType: varchar('speaker_type', { length: 50 }).notNull(),
  characterId: uuid('character_id').references(() => characters.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const dialogueVariants = pgTable('dialogue_variants', {
  dialogueId: uuid('dialogue_id').notNull().references(() => dialogues.id, { onDelete: 'cascade' }),
  level: varchar('level', { length: 50 }).notNull(),
  text: text('text').notNull(),
  audioUrl: varchar('audio_url', { length: 1024 }),
  audioHash: varchar('audio_hash', { length: 128 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.dialogueId, table.level] }),
}));

export const choices = pgTable('choices', {
  id: uuid('id').defaultRandom().primaryKey(),
  sceneId: uuid('scene_id').notNull().references(() => scenes.id, { onDelete: 'cascade' }),
  choiceOrder: integer('choice_order').notNull().default(1),
  isCorrect: boolean('is_correct').default(false).notNull(),
  nextSceneSlug: varchar('next_scene_slug', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const choiceVariants = pgTable('choice_variants', {
  choiceId: uuid('choice_id').notNull().references(() => choices.id, { onDelete: 'cascade' }),
  level: varchar('level', { length: 50 }).notNull(),
  labelText: text('label_text').notNull(),
  feedbackText: text('feedback_text').notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.choiceId, table.level] }),
}));

export const vocabulary = pgTable('vocabulary', {
  id: uuid('id').defaultRandom().primaryKey(),
  wordEn: varchar('word_en', { length: 255 }).notNull().unique(),
  translationUz: varchar('translation_uz', { length: 255 }).notNull(),
  cefrLevel: varchar('cefr_level', { length: 10 }).notNull().default('A1'),
  partOfSpeech: varchar('part_of_speech', { length: 50 }).notNull().default('noun'),
  exampleSentenceEn: text('example_sentence_en'),
  exampleSentenceUz: text('example_sentence_uz'),
  audioUrl: varchar('audio_url', { length: 1024 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userVocabulary = pgTable('user_vocabulary', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  vocabularyId: uuid('vocabulary_id').notNull().references(() => vocabulary.id),
  firstSeenAt: timestamp('first_seen_at').defaultNow().notNull(),
  firstSeenSceneId: uuid('first_seen_scene_id').references(() => scenes.id),
  firstSeenEmotion: varchar('first_seen_emotion', { length: 50 }),
  timesSeen: integer('times_seen').default(1).notNull(),
  timesCorrectInGame: integer('times_correct_in_game').default(0).notNull(),
  timesWrongInGame: integer('times_wrong_in_game').default(0).notNull(),
  masteryScore: integer('mastery_score').default(0).notNull(),
  lastReviewedAt: timestamp('last_reviewed_at'),
  nextReviewAt: timestamp('next_review_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  userIdx: index('idx_user_vocab_user').on(table.userId),
  reviewIdx: index('idx_user_vocab_review').on(table.userId, table.nextReviewAt),
  uniq: index('idx_user_vocab_unique').on(table.userId, table.vocabularyId),
}));

export const userProgress = pgTable('user_progress', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  taleId: uuid('tale_id').notNull().references(() => tales.id),
  chosenLevel: varchar('chosen_level', { length: 50 }).notNull().default('beginner'),
  status: varchar('status', { length: 50 }).notNull().default('in_progress'),
  currentSceneSlug: varchar('current_scene_slug', { length: 255 }).default(''),
  correctChoices: integer('correct_choices').default(0).notNull(),
  totalChoices: integer('total_choices').default(0).notNull(),
  miniGameScore: integer('mini_game_score').default(0),
  xpEarned: integer('xp_earned').default(0).notNull(),
  startedAt: timestamp('started_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdx: index('idx_user_progress_user').on(table.userId),
}));

export const achievements = pgTable('achievements', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  titleEn: varchar('title_en', { length: 255 }).notNull(),
  titleUz: varchar('title_uz', { length: 255 }).notNull(),
  descriptionEn: text('description_en').notNull(),
  descriptionUz: text('description_uz').notNull(),
  iconUrl: varchar('icon_url', { length: 1024 }),
  criteriaType: varchar('criteria_type', { length: 50 }).notNull(),
  criteriaValue: jsonb('criteria_value').notNull().default({}),
  xpReward: integer('xp_reward').notNull().default(20),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userAchievements = pgTable('user_achievements', {
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  achievementId: uuid('achievement_id').notNull().references(() => achievements.id),
  unlockedAt: timestamp('unlocked_at').defaultNow().notNull(),
}, (table) => ({
  pk: primaryKey({ columns: [table.userId, table.achievementId] }),
}));

export const xpEvents = pgTable('xp_events', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  amount: integer('amount').notNull(),
  reason: varchar('reason', { length: 255 }).notNull(),
  relatedId: uuid('related_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  userIdx: index('idx_xp_events_user').on(table.userId),
}));

export const userChoices = pgTable('user_choices', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  sceneId: uuid('scene_id').notNull().references(() => scenes.id),
  choiceId: uuid('choice_id').notNull().references(() => choices.id),
  chosenAt: timestamp('chosen_at').defaultNow().notNull(),
});

// ─── Relations ───────────────────────────────────────────────────────────────

export const usersRelations = relations(users, ({ many }) => ({
  progress: many(userProgress),
  vocabulary: many(userVocabulary),
  achievements: many(userAchievements),
  choices: many(userChoices),
  xpEvents: many(xpEvents),
}));

export const talesRelations = relations(tales, ({ many }) => ({
  characters: many(characters),
  scenes: many(scenes),
  progress: many(userProgress),
}));

export const charactersRelations = relations(characters, ({ one, many }) => ({
  tale: one(tales, { fields: [characters.taleId], references: [tales.id] }),
  dialogues: many(dialogues),
}));

export const scenesRelations = relations(scenes, ({ one, many }) => ({
  tale: one(tales, { fields: [scenes.taleId], references: [tales.id] }),
  dialogues: many(dialogues),
  choices: many(choices),
}));

export const dialoguesRelations = relations(dialogues, ({ one, many }) => ({
  scene: one(scenes, { fields: [dialogues.sceneId], references: [scenes.id] }),
  character: one(characters, { fields: [dialogues.characterId], references: [characters.id] }),
  variants: many(dialogueVariants),
}));

export const dialogueVariantsRelations = relations(dialogueVariants, ({ one }) => ({
  dialogue: one(dialogues, { fields: [dialogueVariants.dialogueId], references: [dialogues.id] }),
}));

export const choicesRelations = relations(choices, ({ one, many }) => ({
  scene: one(scenes, { fields: [choices.sceneId], references: [scenes.id] }),
  variants: many(choiceVariants),
}));

export const choiceVariantsRelations = relations(choiceVariants, ({ one }) => ({
  choice: one(choices, { fields: [choiceVariants.choiceId], references: [choices.id] }),
}));

export const vocabularyRelations = relations(vocabulary, ({ many }) => ({
  userVocabulary: many(userVocabulary),
}));

export const userVocabularyRelations = relations(userVocabulary, ({ one }) => ({
  user: one(users, { fields: [userVocabulary.userId], references: [users.id] }),
  vocabulary: one(vocabulary, { fields: [userVocabulary.vocabularyId], references: [vocabulary.id] }),
  firstSeenScene: one(scenes, { fields: [userVocabulary.firstSeenSceneId], references: [scenes.id] }),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, { fields: [userProgress.userId], references: [users.id] }),
  tale: one(tales, { fields: [userProgress.taleId], references: [tales.id] }),
}));

export const achievementsRelations = relations(achievements, ({ many }) => ({
  userAchievements: many(userAchievements),
}));

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, { fields: [userAchievements.userId], references: [users.id] }),
  achievement: one(achievements, { fields: [userAchievements.achievementId], references: [achievements.id] }),
}));

export const xpEventsRelations = relations(xpEvents, ({ one }) => ({
  user: one(users, { fields: [xpEvents.userId], references: [users.id] }),
}));

export const userChoicesRelations = relations(userChoices, ({ one }) => ({
  user: one(users, { fields: [userChoices.userId], references: [users.id] }),
  scene: one(scenes, { fields: [userChoices.sceneId], references: [scenes.id] }),
  choice: one(choices, { fields: [userChoices.choiceId], references: [choices.id] }),
}));
