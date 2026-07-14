// ---------------------------------------------------------------------------
// Shared domain types.
//
// These are written to map 1:1 onto future database tables / API payloads.
// When the real backend lands, `src/services/api.ts` is the only file that
// needs to change — everything else consumes these same shapes.
// ---------------------------------------------------------------------------

export type UserRole = "athlete" | "parent" | "coach";

export interface User {
  id: string;
  role: UserRole;
  name: string;
  email: string;
}

export const POSITIONS = [
  "Goalkeeper",
  "Center Back",
  "Full Back",
  "Defender",
  "Defensive Mid",
  "Midfielder",
  "Attacking Mid",
  "Winger",
  "Striker",
  "Attacker",
] as const;
export type Position = (typeof POSITIONS)[number];

export const ATTRIBUTES = [
  "Pace",
  "Finishing",
  "Passing",
  "Ball Control",
  "Defending",
] as const;
export type Attribute = (typeof ATTRIBUTES)[number];

export const LOCATIONS = [
  "Auckland",
  "Hamilton",
  "Tauranga",
  "Wellington",
  "Christchurch",
  "Dunedin",
] as const;
export type Location = (typeof LOCATIONS)[number];

export const LANGUAGES = [
  "English",
  "Te Reo Māori",
  "Samoan",
  "Mandarin",
  "Hindi",
  "Spanish",
  "Japanese",
  "Korean",
  "French",
  "Portuguese",
] as const;

export const COACHING_LICENSES = [
  "None / Volunteer",
  "NZF Junior Licence",
  "NZF Youth Licence",
  "OFC C Licence",
  "OFC B Licence",
  "OFC A Licence",
  "AFC Pro Licence",
  "UEFA B Licence",
  "UEFA A Licence",
] as const;

export interface CareerEntry {
  id: string;
  club: string;
  roleOrLevel: string; // e.g. "Striker" for playing, "Head Coach" for coaching
  startYear: number;
  endYear: number | null; // null = present
}

export interface CoachProfile {
  id: string;
  userId: string;
  name: string;
  /** ISO date string (YYYY-MM-DD). Display age is always computed from this
   * — see utils/age.ts — so it updates automatically on the coach's birthday
   * rather than going stale like a stored number would. */
  dateOfBirth: string;
  photoUrl: string;
  bio: string;
  location: Location;
  languages: string[];
  coachingLicense: string;
  yearsPlayingExperience: number;
  yearsCoachingExperience: number;
  minAgeCoached: number;
  maxAgeCoached: number;
  positions: Position[];
  attributes: Attribute[];
  playingCareerHistory: CareerEntry[];
  coachingCareerHistory: CareerEntry[];
  rating: number; // 0-5
  reviewCount: number;
}

export type SessionType = "1-on-1" | "Group";
export type PriceType = "hourly" | "fixed";
export type PaymentMethod = "Bank Transfer" | "Cash";

export interface CoachingSession {
  id: string;
  coachId: string;
  title: string;
  description: string;
  location: Location;
  venue: string; // e.g. "Bill McKinlay Park"
  sessionType: SessionType;
  maxParticipants: number | null; // relevant for Group sessions
  minAge: number;
  maxAge: number;
  positions: Position[];
  attributes: Attribute[];
  price: number;
  priceType: PriceType;
  paymentMethods: PaymentMethod[];
  date: string; // ISO date
  time: string; // "HH:mm"
  durationMinutes: number;
  spotsTaken: number;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderRole: UserRole;
  text: string;
  sentAt: string; // ISO datetime
  read: boolean;
}

export interface Conversation {
  id: string;
  coachId: string;
  athleteId: string;
  /** The athlete/parent's display name, supplied by the API (the frontend
   * has no general-purpose "look up any user" capability). */
  athleteName?: string;
  sessionId: string | null;
  messages: Message[];
}
