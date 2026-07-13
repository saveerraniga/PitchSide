import { Router } from "express";
import { z } from "zod";
import { eq, and, arrayOverlaps, lte } from "drizzle-orm";
import { db } from "../db";
import { sessions, coachProfiles } from "../db/schema";
import { makeId } from "../lib/id";
import { requireAuth, requireCoach } from "../middleware/auth";

export const sessionsRouter = Router();

// GET /api/sessions?location=&position=&attribute=&sessionType=&paymentMethod=&maxPrice=
sessionsRouter.get("/", async (req, res) => {
  const { location, position, attribute, sessionType, paymentMethod, maxPrice } = req.query;
  const conditions = [];
  if (typeof location === "string" && location !== "All") {
    conditions.push(eq(sessions.location, location));
  }
  if (typeof sessionType === "string" && sessionType !== "All") {
    conditions.push(eq(sessions.sessionType, sessionType as "1-on-1" | "Group"));
  }
  if (typeof position === "string") {
    conditions.push(arrayOverlaps(sessions.positions, [position]));
  }
  if (typeof attribute === "string") {
    conditions.push(arrayOverlaps(sessions.attributes, [attribute]));
  }
  if (typeof paymentMethod === "string") {
    conditions.push(arrayOverlaps(sessions.paymentMethods, [paymentMethod]));
  }
  if (typeof maxPrice === "string" && !Number.isNaN(Number(maxPrice))) {
    conditions.push(lte(sessions.price, Number(maxPrice)));
  }

  const rows = await db.query.sessions.findMany({
    where: conditions.length ? and(...conditions) : undefined,
  });
  res.json(rows);
});

// GET /api/sessions/coach/:coachId
sessionsRouter.get("/coach/:coachId", async (req, res) => {
  const rows = await db.query.sessions.findMany({ where: eq(sessions.coachId, String(req.params.coachId)) });
  res.json(rows);
});

// GET /api/sessions/:id
sessionsRouter.get("/:id", async (req, res) => {
  const session = await db.query.sessions.findFirst({ where: eq(sessions.id, String(req.params.id)) });
  if (!session) return res.status(404).json({ error: "Session not found." });
  res.json(session);
});

const createSessionSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  venue: z.string().min(1),
  sessionType: z.enum(["1-on-1", "Group"]),
  maxParticipants: z.number().nullable(),
  minAge: z.number(),
  maxAge: z.number(),
  positions: z.array(z.string()),
  attributes: z.array(z.string()),
  price: z.number().min(0),
  priceType: z.enum(["hourly", "fixed"]),
  paymentMethods: z.array(z.enum(["Bank Transfer", "Cash"])).min(1),
  date: z.string().min(1),
  time: z.string().min(1),
  durationMinutes: z.number().min(15),
});

// POST /api/sessions — coach posts a new session; location is taken from their profile
sessionsRouter.post("/", requireAuth, requireCoach, async (req, res) => {
  const parsed = createSessionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input." });
  }
  const coach = await db.query.coachProfiles.findFirst({
    where: eq(coachProfiles.userId, req.auth!.userId),
  });
  if (!coach) {
    return res.status(400).json({ error: "Create your coach profile before posting a session." });
  }

  const [session] = await db
    .insert(sessions)
    .values({
      id: makeId("session"),
      coachId: coach.id,
      location: coach.location,
      spotsTaken: 0,
      ...parsed.data,
    })
    .returning();

  res.status(201).json(session);
});

// DELETE /api/sessions/:id — only the owning coach can delete
sessionsRouter.delete("/:id", requireAuth, requireCoach, async (req, res) => {
  const coach = await db.query.coachProfiles.findFirst({
    where: eq(coachProfiles.userId, req.auth!.userId),
  });
  if (!coach) return res.status(404).json({ error: "Coach profile not found." });

  const session = await db.query.sessions.findFirst({ where: eq(sessions.id, String(req.params.id)) });
  if (!session) return res.status(404).json({ error: "Session not found." });
  if (session.coachId !== coach.id) {
    return res.status(403).json({ error: "You can only delete your own sessions." });
  }

  await db.delete(sessions).where(eq(sessions.id, String(req.params.id)));
  res.status(204).send();
});
