CREATE TYPE "public"."career_kind" AS ENUM('playing', 'coaching');--> statement-breakpoint
CREATE TYPE "public"."price_type" AS ENUM('hourly', 'fixed');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('athlete', 'parent', 'coach');--> statement-breakpoint
CREATE TYPE "public"."session_type" AS ENUM('1-on-1', 'Group');--> statement-breakpoint
CREATE TABLE "career_entries" (
	"id" text PRIMARY KEY NOT NULL,
	"coach_id" text NOT NULL,
	"kind" "career_kind" NOT NULL,
	"club" text NOT NULL,
	"role_or_level" text NOT NULL,
	"start_year" integer NOT NULL,
	"end_year" integer
);
--> statement-breakpoint
CREATE TABLE "coach_profiles" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"date_of_birth" text NOT NULL,
	"photo_url" text NOT NULL,
	"bio" text NOT NULL,
	"location" text NOT NULL,
	"languages" text[] DEFAULT '{}' NOT NULL,
	"coaching_license" text NOT NULL,
	"years_playing_experience" integer NOT NULL,
	"years_coaching_experience" integer NOT NULL,
	"min_age_coached" integer NOT NULL,
	"max_age_coached" integer NOT NULL,
	"positions" text[] DEFAULT '{}' NOT NULL,
	"attributes" text[] DEFAULT '{}' NOT NULL,
	"rating" real DEFAULT 0 NOT NULL,
	"review_count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "coach_profiles_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "conversations" (
	"id" text PRIMARY KEY NOT NULL,
	"coach_id" text NOT NULL,
	"athlete_id" text NOT NULL,
	"session_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" text PRIMARY KEY NOT NULL,
	"conversation_id" text NOT NULL,
	"sender_id" text NOT NULL,
	"sender_role" "role" NOT NULL,
	"text" text NOT NULL,
	"sent_at" timestamp DEFAULT now() NOT NULL,
	"read" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"coach_id" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"location" text NOT NULL,
	"venue" text NOT NULL,
	"session_type" "session_type" NOT NULL,
	"max_participants" integer,
	"min_age" integer NOT NULL,
	"max_age" integer NOT NULL,
	"positions" text[] DEFAULT '{}' NOT NULL,
	"attributes" text[] DEFAULT '{}' NOT NULL,
	"price" real NOT NULL,
	"price_type" "price_type" NOT NULL,
	"payment_methods" text[] DEFAULT '{}' NOT NULL,
	"date" text NOT NULL,
	"time" text NOT NULL,
	"duration_minutes" integer NOT NULL,
	"spots_taken" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" "role" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "career_entries" ADD CONSTRAINT "career_entries_coach_id_coach_profiles_id_fk" FOREIGN KEY ("coach_id") REFERENCES "public"."coach_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "coach_profiles" ADD CONSTRAINT "coach_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_coach_id_coach_profiles_id_fk" FOREIGN KEY ("coach_id") REFERENCES "public"."coach_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_athlete_id_users_id_fk" FOREIGN KEY ("athlete_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_session_id_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sessions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_conversation_id_conversations_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_coach_id_coach_profiles_id_fk" FOREIGN KEY ("coach_id") REFERENCES "public"."coach_profiles"("id") ON DELETE cascade ON UPDATE no action;
