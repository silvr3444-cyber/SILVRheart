import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, messagesTable } from "@workspace/db";
import {
  ListMessagesQueryParams,
  SendMessageBody,
  GetMessageSuggestionsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const AI_SUGGESTIONS: Record<number, string[]> = {};

const STARTER_SUGGESTIONS = [
  "Hey! I saw we matched — your vibe seems amazing",
  "What's your favorite spot in the city?",
  "Love your hobbies, we have so much in common!",
  "If you could be anywhere in the world right now, where would it be?",
  "What does a perfect weekend look like for you?",
];

const REPLY_SUGGESTIONS = [
  "That's so interesting, tell me more!",
  "Haha I love that energy",
  "Wow, we really do have a lot in common",
  "I feel the same way honestly",
  "That makes total sense, I can relate",
];

router.get("/messages", async (req, res): Promise<void> => {
  const parsed = ListMessagesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { matchId, limit } = parsed.data;

  const messages = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.matchId, matchId))
    .limit(limit ?? 50)
    .orderBy(messagesTable.createdAt);

  res.json(messages);
});

router.post("/messages", async (req, res): Promise<void> => {
  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [message] = await db.insert(messagesTable).values(parsed.data).returning();
  res.status(201).json(message);
});

router.get("/messages/suggestions", async (req, res): Promise<void> => {
  const parsed = GetMessageSuggestionsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { matchId } = parsed.data;

  const [lastMessage] = await db
    .select()
    .from(messagesTable)
    .where(eq(messagesTable.matchId, matchId))
    .orderBy(desc(messagesTable.createdAt))
    .limit(1);

  const suggestions = lastMessage ? REPLY_SUGGESTIONS : STARTER_SUGGESTIONS;
  const shuffled = [...suggestions].sort(() => Math.random() - 0.5).slice(0, 3);

  res.json({ suggestions: shuffled });
});

export default router;
