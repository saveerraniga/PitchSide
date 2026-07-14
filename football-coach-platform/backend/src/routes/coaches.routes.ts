import { Router } from "express";
import { z } from "zod";
import { eq, and, arrayOverlaps } from "drizzle-orm";
import { db } from "../db";
import { coachProfiles, careerEntries } from "../db/schema";
import { makeId } from "../lib/id";
import { calculateAge } from "../lib/age";
import { requireAuth, requireCoach } from "../middleware/auth";

export const coachesRouter = Router();

async function fetchFullProfile(coachId: string) {
  const profile = await db.query.coachProfiles.findFirst({
    where: eq(coachProfiles.id, coachId),
    with: { careerEntries: true },
  });
  if (!profile) return null;
  const { careerEntries: entries, ...rest } = profile;
  return {
    ...rest,
    playingCareerHistory: entries.filter((e) => e.kind === "playing"),
    coachingCareerHistory: entries.filter((e) => e.kind === "coaching"),
  };
}

// GET /api/coaches?location=Auckland&position=Striker&attribute=Pace
coachesRouter.get("/", async (req, res) => {
  const { location, position, attribute } = req.query;
  const conditions = [];
  if (typeof location === "string" && location !== "All") {
    conditions.push(eq(coachProfiles.location, location));
  }
  if (typeof position === "string") {
    conditions.push(arrayOverlaps(coachProfiles.positions, [position]));
  }
  if (typeof attribute === "string") {
    conditions.push(arrayOverlaps(coachProfiles.attributes, [attribute]));
  }

  const rows = await db.query.coachProfiles.findMany({
    where: conditions.length ? and(...conditions) : undefined,
  });
  res.json(rows);
});

// GET /api/coaches/me — the logged-in coach's own profile, or null if not created yet
coachesRouter.get("/me", requireAuth, requireCoach, async (req, res) => {
  const profile = await db.query.coachProfiles.findFirst({
    where: eq(coachProfiles.userId, req.auth!.userId),
  });
  if (!profile) return res.json(null);
  res.json(await fetchFullProfile(profile.id));
});

// GET /api/coaches/:id
coachesRouter.get("/:id", async (req, res) => {
  const profile = await fetchFullProfile(String(req.params.id));
  if (!profile) return res.status(404).json({ error: "Coach not found." });
  res.json(profile);
});

const careerEntrySchema = z.object({
  club: z.string().min(1),
  roleOrLevel: z.string().min(1),
  startYear: z.number(),
  endYear: z.number().nullable(),
});

const upsertProfileSchema = z.object({
  name: z.string().min(1),
  dateOfBirth: z.string().refine((val) => {
    const parsed = Date.parse(val);
    if (Number.isNaN(parsed)) return false;
    const age = calculateAge(val);
    return age >= 16 && age <= 100;
  }, "Enter a valid date of birth (must be 16 or older)."),
  photoUrl: z.string().url(),
  bio: z.string().min(1),
  location: z.string().min(1),
  languages: z.array(z.string()),
  coachingLicense: z.string().min(1),
  yearsPlayingExperience: z.number().min(0),
  yearsCoachingExperience: z.number().min(0),
  minAgeCoached: z.number().min(0),
  maxAgeCoached: z.number().min(0),
  positions: z.array(z.string()),
  attributes: z.array(z.string()),
  playingCareerHistory: z.array(careerEntrySchema),
  coachingCareerHistory: z.array(careerEntrySchema),
});

// POST /api/coaches — create or update the logged-in coach's own profile
coachesRouter.post("/", requireAuth, requireCoach, async (req, res) => {
  const parsed = upsertProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input." });
  }
  const data = parsed.data;
  const userId = req.auth!.userId;

  const existing = await db.query.coachProfiles.findFirst({ where: eq(coachProfiles.userId, userId) });

  const coachId = existing?.id ?? makeId("coach");

  if (existing) {
    await db
      .update(coachProfiles)
      .set({
        name: data.name,
        dateOfBirth: data.dateOfBirth,
        photoUrl: data.photoUrl,
        bio: data.bio,
        location: data.location,
        languages: data.languages,
        coachingLicense: data.coachingLicense,
        yearsPlayingExperience: data.yearsPlayingExperience,
        yearsCoachingExperience: data.yearsCoachingExperience,
        minAgeCoached: data.minAgeCoached,
        maxAgeCoached: data.maxAgeCoached,
        positions: data.positions,
        attributes: data.attributes,
      })
      .where(eq(coachProfiles.id, coachId));
    await db.delete(careerEntries).where(eq(careerEntries.coachId, coachId));
  } else {
    await db.insert(coachProfiles).values({
      id: coachId,
      userId,
      name: data.name,
      dateOfBirth: data.dateOfBirth,
      photoUrl: data.photoUrl,
      bio: data.bio,
      location: data.location,
      languages: data.languages,
      coachingLicense: data.coachingLicense,
      yearsPlayingExperience: data.yearsPlayingExperience,
      yearsCoachingExperience: data.yearsCoachingExperience,
      minAgeCoached: data.minAgeCoached,
      maxAgeCoached: data.maxAgeCoached,
      positions: data.positions,
      attributes: data.attributes,
    });
  }

  const entriesToInsert = [
    ...data.playingCareerHistory.map((e) => ({ ...e, kind: "playing" as const })),
    ...data.coachingCareerHistory.map((e) => ({ ...e, kind: "coaching" as const })),
  ];
  if (entriesToInsert.length > 0) {
    await db.insert(careerEntries).values(
      entriesToInsert.map((e) => ({
        id: makeId("career"),
        coachId,
        kind: e.kind,
        club: e.club,
        roleOrLevel: e.roleOrLevel,
        startYear: e.startYear,
        endYear: e.endYear,
      }))
    );
  }

  res.status(existing ? 200 : 201).json(await fetchFullProfile(coachId));
});
