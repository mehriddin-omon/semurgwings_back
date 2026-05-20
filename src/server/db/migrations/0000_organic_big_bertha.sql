CREATE TABLE "achievements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(255) NOT NULL,
	"title_en" varchar(255) NOT NULL,
	"title_uz" varchar(255) NOT NULL,
	"description_en" text NOT NULL,
	"description_uz" text NOT NULL,
	"icon_url" varchar(1024),
	"criteria_type" varchar(50) NOT NULL,
	"criteria_value" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"xp_reward" integer DEFAULT 20 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "achievements_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "characters" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tale_id" uuid NOT NULL,
	"slug" varchar(255) NOT NULL,
	"display_name_en" varchar(255) NOT NULL,
	"display_name_uz" varchar(255) NOT NULL,
	"elevenlabs_voice_id" varchar(255),
	"text_color" varchar(50),
	"avatar_url" varchar(1024),
	"is_narrator" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "choice_variants" (
	"choice_id" uuid NOT NULL,
	"level" varchar(50) NOT NULL,
	"label_text" text NOT NULL,
	"feedback_text" text NOT NULL,
	CONSTRAINT "choice_variants_choice_id_level_pk" PRIMARY KEY("choice_id","level")
);
--> statement-breakpoint
CREATE TABLE "choices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scene_id" uuid NOT NULL,
	"choice_order" integer DEFAULT 1 NOT NULL,
	"is_correct" boolean DEFAULT false NOT NULL,
	"next_scene_slug" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dialogue_variants" (
	"dialogue_id" uuid NOT NULL,
	"level" varchar(50) NOT NULL,
	"text" text NOT NULL,
	"audio_url" varchar(1024),
	"audio_hash" varchar(128),
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "dialogue_variants_dialogue_id_level_pk" PRIMARY KEY("dialogue_id","level")
);
--> statement-breakpoint
CREATE TABLE "dialogues" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scene_id" uuid NOT NULL,
	"dialogue_order" integer DEFAULT 1 NOT NULL,
	"speaker_type" varchar(50) NOT NULL,
	"character_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "scenes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tale_id" uuid NOT NULL,
	"slug" varchar(255) NOT NULL,
	"scene_order" integer DEFAULT 1 NOT NULL,
	"visible_for_levels" jsonb DEFAULT '["beginner","intermediate","advanced"]'::jsonb NOT NULL,
	"illustration_url" varchar(1024),
	"ambient_audio_url" varchar(1024),
	"emotion_tag" varchar(50),
	"next_scene_slug" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tales" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(255) NOT NULL,
	"title_en" varchar(255) NOT NULL,
	"title_uz" varchar(255) NOT NULL,
	"description_en" text,
	"description_uz" text,
	"cover_image_url" varchar(1024),
	"status" varchar(50) DEFAULT 'draft' NOT NULL,
	"available_levels" jsonb DEFAULT '["beginner","intermediate","advanced"]'::jsonb NOT NULL,
	"estimated_minutes" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"display_order" integer DEFAULT 0,
	"published_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tales_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "user_achievements" (
	"user_id" uuid NOT NULL,
	"achievement_id" uuid NOT NULL,
	"unlocked_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_achievements_user_id_achievement_id_pk" PRIMARY KEY("user_id","achievement_id")
);
--> statement-breakpoint
CREATE TABLE "user_choices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"scene_id" uuid NOT NULL,
	"choice_id" uuid NOT NULL,
	"chosen_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"tale_id" uuid NOT NULL,
	"chosen_level" varchar(50) DEFAULT 'beginner' NOT NULL,
	"status" varchar(50) DEFAULT 'in_progress' NOT NULL,
	"current_scene_slug" varchar(255) DEFAULT '',
	"correct_choices" integer DEFAULT 0 NOT NULL,
	"total_choices" integer DEFAULT 0 NOT NULL,
	"mini_game_score" integer DEFAULT 0,
	"xp_earned" integer DEFAULT 0 NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_vocabulary" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"vocabulary_id" uuid NOT NULL,
	"first_seen_at" timestamp DEFAULT now() NOT NULL,
	"first_seen_scene_id" uuid,
	"first_seen_emotion" varchar(50),
	"times_seen" integer DEFAULT 1 NOT NULL,
	"times_correct_in_game" integer DEFAULT 0 NOT NULL,
	"times_wrong_in_game" integer DEFAULT 0 NOT NULL,
	"mastery_score" integer DEFAULT 0 NOT NULL,
	"last_reviewed_at" timestamp,
	"next_review_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" varchar(255) NOT NULL,
	"display_name" varchar(255) NOT NULL,
	"avatar_url" varchar(1024),
	"role" varchar(50) DEFAULT 'student' NOT NULL,
	"preferred_level" varchar(50) DEFAULT 'beginner',
	"xp_total" integer DEFAULT 0 NOT NULL,
	"streak_current" integer DEFAULT 0 NOT NULL,
	"streak_longest" integer DEFAULT 0 NOT NULL,
	"last_active_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "vocabulary" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"word_en" varchar(255) NOT NULL,
	"translation_uz" varchar(255) NOT NULL,
	"cefr_level" varchar(10) DEFAULT 'A1' NOT NULL,
	"part_of_speech" varchar(50) DEFAULT 'noun' NOT NULL,
	"example_sentence_en" text,
	"example_sentence_uz" text,
	"audio_url" varchar(1024),
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "vocabulary_word_en_unique" UNIQUE("word_en")
);
--> statement-breakpoint
CREATE TABLE "xp_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"amount" integer NOT NULL,
	"reason" varchar(255) NOT NULL,
	"related_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "characters" ADD CONSTRAINT "characters_tale_id_tales_id_fk" FOREIGN KEY ("tale_id") REFERENCES "public"."tales"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "choice_variants" ADD CONSTRAINT "choice_variants_choice_id_choices_id_fk" FOREIGN KEY ("choice_id") REFERENCES "public"."choices"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "choices" ADD CONSTRAINT "choices_scene_id_scenes_id_fk" FOREIGN KEY ("scene_id") REFERENCES "public"."scenes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dialogue_variants" ADD CONSTRAINT "dialogue_variants_dialogue_id_dialogues_id_fk" FOREIGN KEY ("dialogue_id") REFERENCES "public"."dialogues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dialogues" ADD CONSTRAINT "dialogues_scene_id_scenes_id_fk" FOREIGN KEY ("scene_id") REFERENCES "public"."scenes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dialogues" ADD CONSTRAINT "dialogues_character_id_characters_id_fk" FOREIGN KEY ("character_id") REFERENCES "public"."characters"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "scenes" ADD CONSTRAINT "scenes_tale_id_tales_id_fk" FOREIGN KEY ("tale_id") REFERENCES "public"."tales"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_achievement_id_achievements_id_fk" FOREIGN KEY ("achievement_id") REFERENCES "public"."achievements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_choices" ADD CONSTRAINT "user_choices_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_choices" ADD CONSTRAINT "user_choices_scene_id_scenes_id_fk" FOREIGN KEY ("scene_id") REFERENCES "public"."scenes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_choices" ADD CONSTRAINT "user_choices_choice_id_choices_id_fk" FOREIGN KEY ("choice_id") REFERENCES "public"."choices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_progress" ADD CONSTRAINT "user_progress_tale_id_tales_id_fk" FOREIGN KEY ("tale_id") REFERENCES "public"."tales"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_vocabulary" ADD CONSTRAINT "user_vocabulary_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_vocabulary" ADD CONSTRAINT "user_vocabulary_vocabulary_id_vocabulary_id_fk" FOREIGN KEY ("vocabulary_id") REFERENCES "public"."vocabulary"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_vocabulary" ADD CONSTRAINT "user_vocabulary_first_seen_scene_id_scenes_id_fk" FOREIGN KEY ("first_seen_scene_id") REFERENCES "public"."scenes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "xp_events" ADD CONSTRAINT "xp_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_user_progress_user" ON "user_progress" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_user_vocab_user" ON "user_vocabulary" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_user_vocab_review" ON "user_vocabulary" USING btree ("user_id","next_review_at");--> statement-breakpoint
CREATE INDEX "idx_user_vocab_unique" ON "user_vocabulary" USING btree ("user_id","vocabulary_id");--> statement-breakpoint
CREATE INDEX "idx_xp_events_user" ON "xp_events" USING btree ("user_id");