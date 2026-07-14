import {
  pgTable,
  text,
  integer,
  real,
  boolean,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const roleEnum = pgEnum("role", ["athlete", "parent", "coach"]);
export const careerKindEnum = pgEnum("career_kind", ["playing", "coaching"]);
export const sessionTypeEnum = pgEnum("session_type", ["1-on-1", "Group"]);
export const priceTypeEnum = pgEnum("price_type", ["hourly", "fixed"]);

// ---------------------------------------------------------------------------
// Users — one row per account, whether athlete, parent, or coach.
// ---------------------------------------------------------------------------
export const users = pgTable("users", {
  id: text("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// Coach profiles — one per coach user, holds everything shown on their page.
// Array columns (languages, positions, etc.) use Postgres native arrays.
// ---------------------------------------------------------------------------
export const coachProfiles = pgTable("coach_profiles", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  dateOfBirth: text("date_of_birth").notNull(),
  photoUrl: text("photo_url").notNull(),
  bio: text("bio").notNull(),
  location: text("location").notNull(),
  languages: text("languages").array().notNull().default([]),
  coachingLicense: text("coaching_license").notNull(),
  yearsPlayingExperience: integer("years_playing_experience").notNull(),
  yearsCoachingExperience: integer("years_coaching_experience").notNull(),
  minAgeCoached: integer("min_age_coached").notNull(),
  maxAgeCoached: integer("max_age_coached").notNull(),
  positions: text("positions").array().notNull().default([]),
  attributes: text("attributes").array().notNull().default([]),
  rating: real("rating").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
});

export const careerEntries = pgTable("career_entries", {
  id: text("id").primaryKey(),
  coachId: text("coach_id")
    .notNull()
    .references(() => coachProfiles.id, { onDelete: "cascade" }),
  kind: careerKindEnum("kind").notNull(),
  club: text("club").notNull(),
  roleOrLevel: text("role_or_level").notNull(),
  startYear: integer("start_year").notNull(),
  endYear: integer("end_year"),
});

// ---------------------------------------------------------------------------
// Sessions posted by coaches.
// ---------------------------------------------------------------------------
export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  coachId: text("coach_id")
    .notNull()
    .references(() => coachProfiles.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  venue: text("venue").notNull(),
  sessionType: sessionTypeEnum("session_type").notNull(),
  maxParticipants: integer("max_participants"),
  minAge: integer("min_age").notNull(),
  maxAge: integer("max_age").notNull(),
  positions: text("positions").array().notNull().default([]),
  attributes: text("attributes").array().notNull().default([]),
  price: real("price").notNull(),
  priceType: priceTypeEnum("price_type").notNull(),
  paymentMethods: text("payment_methods").array().notNull().default([]),
  date: text("date").notNull(),
  time: text("time").notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  spotsTaken: integer("spots_taken").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// Conversations & messages.
// ---------------------------------------------------------------------------
export const conversations = pgTable("conversations", {
  id: text("id").primaryKey(),
  coachId: text("coach_id")
    .notNull()
    .references(() => coachProfiles.id, { onDelete: "cascade" }),
  athleteId: text("athlete_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  sessionId: text("session_id").references(() => sessions.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: text("id").primaryKey(),
  conversationId: text("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  senderId: text("sender_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  senderRole: roleEnum("sender_role").notNull(),
  text: text("text").notNull(),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
  read: boolean("read").notNull().default(false),
});

// ---------------------------------------------------------------------------
// Relations (used by Drizzle's query API for nested selects)
// ---------------------------------------------------------------------------
export const usersRelations = relations(users, ({ one, many }) => ({
  coachProfile: one(coachProfiles, {
    fields: [users.id],
    references: [coachProfiles.userId],
  }),
  conversations: many(conversations),
  messages: many(messages),
}));

export const coachProfilesRelations = relations(coachProfiles, ({ one, many }) => ({
  user: one(users, { fields: [coachProfiles.userId], references: [users.id] }),
  careerEntries: many(careerEntries),
  sessions: many(sessions),
  conversations: many(conversations),
}));

export const careerEntriesRelations = relations(careerEntries, ({ one }) => ({
  coach: one(coachProfiles, { fields: [careerEntries.coachId], references: [coachProfiles.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one, many }) => ({
  coach: one(coachProfiles, { fields: [sessions.coachId], references: [coachProfiles.id] }),
  conversations: many(conversations),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  coach: one(coachProfiles, { fields: [conversations.coachId], references: [coachProfiles.id] }),
  athlete: one(users, { fields: [conversations.athleteId], references: [users.id] }),
  session: one(sessions, { fields: [conversations.sessionId], references: [sessions.id] }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, { fields: [messages.conversationId], references: [conversations.id] }),
  sender: one(users, { fields: [messages.senderId], references: [users.id] }),
}));
