import { Router } from "express";
import { z } from "zod";
import { eq, and, or, isNull } from "drizzle-orm";
import { db } from "../db";
import { conversations, messages, coachProfiles } from "../db/schema";
import { makeId } from "../lib/id";
import { requireAuth } from "../middleware/auth";

export const conversationsRouter = Router();

/** Only the coach or the athlete on a conversation may access it. */
async function assertParticipant(conversationId: string, userId: string) {
  const conv = await db.query.conversations.findFirst({ where: eq(conversations.id, conversationId) });
  if (!conv) return null;
  const coach = await db.query.coachProfiles.findFirst({ where: eq(coachProfiles.id, conv.coachId) });
  const isParticipant = conv.athleteId === userId || coach?.userId === userId;
  return isParticipant ? conv : null;
}

// GET /api/conversations — all conversations for the logged-in user (either side)
conversationsRouter.get("/", requireAuth, async (req, res) => {
  const userId = req.auth!.userId;
  const coach = await db.query.coachProfiles.findFirst({ where: eq(coachProfiles.userId, userId) });

  const rows = await db.query.conversations.findMany({
    where: coach
      ? or(eq(conversations.athleteId, userId), eq(conversations.coachId, coach.id))
      : eq(conversations.athleteId, userId),
    with: {
      messages: true,
      athlete: { columns: { id: true, firstName: true, lastName: true } },
    },
  });

  const shaped = rows.map((row) => {
    const { athlete, ...rest } = row;
    return {
      ...rest,
      athleteName: `${athlete.firstName} ${athlete.lastName}`.trim(),
    };
  });
  res.json(shaped);
});

const startConversationSchema = z.object({
  coachId: z.string().min(1),
  sessionId: z.string().nullable(),
});

// POST /api/conversations — get the existing thread with this coach (+ session) or create one
conversationsRouter.post("/", requireAuth, async (req, res) => {
  const parsed = startConversationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input." });
  }
  const { coachId, sessionId } = parsed.data;
  const athleteId = req.auth!.userId;

  const existing = await db.query.conversations.findFirst({
    where: and(
      eq(conversations.coachId, coachId),
      eq(conversations.athleteId, athleteId),
      sessionId ? eq(conversations.sessionId, sessionId) : isNull(conversations.sessionId)
    ),
    with: { messages: true },
  });
  if (existing) {
    return res.json(existing);
  }

  const [created] = await db
    .insert(conversations)
    .values({ id: makeId("conv"), coachId, athleteId, sessionId })
    .returning();
  res.status(201).json({ ...created, messages: [] });
});

// GET /api/conversations/:id/messages
conversationsRouter.get("/:id/messages", requireAuth, async (req, res) => {
  const conv = await assertParticipant(String(req.params.id), req.auth!.userId);
  if (!conv) return res.status(404).json({ error: "Conversation not found." });

  const rows = await db.query.messages.findMany({ where: eq(messages.conversationId, String(req.params.id)) });
  res.json(rows);
});

const sendMessageSchema = z.object({ text: z.string().min(1) });

// POST /api/conversations/:id/messages
conversationsRouter.post("/:id/messages", requireAuth, async (req, res) => {
  const parsed = sendMessageSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input." });
  }
  const conv = await assertParticipant(String(req.params.id), req.auth!.userId);
  if (!conv) return res.status(404).json({ error: "Conversation not found." });

  const [message] = await db
    .insert(messages)
    .values({
      id: makeId("msg"),
      conversationId: String(req.params.id),
      senderId: req.auth!.userId,
      senderRole: req.auth!.role,
      text: parsed.data.text,
    })
    .returning();
  res.status(201).json(message);
});
