import { Router, type IRouter } from "express";
import { eq, like, and, sql } from "drizzle-orm";
import { db, profilesTable, likesTable, matchesTable, messagesTable } from "@workspace/db";
import {
  ListProfilesQueryParams,
  CreateProfileBody,
  GetProfileParams,
  UpdateProfileParams,
  UpdateProfileBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/profiles/stats", async (req, res): Promise<void> => {
  const [totalMatchesRow] = await db.select({ count: sql<number>`count(*)::int` }).from(matchesTable);
  const [totalLikesRow] = await db.select({ count: sql<number>`count(*)::int` }).from(likesTable).where(eq(likesTable.action, "like"));
  const [totalMessagesRow] = await db.select({ count: sql<number>`count(*)::int` }).from(messagesTable);

  const activeConversationsResult = await db
    .selectDistinct({ matchId: messagesTable.matchId })
    .from(messagesTable);

  res.json({
    totalMatches: totalMatchesRow?.count ?? 0,
    totalLikes: totalLikesRow?.count ?? 0,
    totalMessages: totalMessagesRow?.count ?? 0,
    activeConversations: activeConversationsResult.length,
  });
});

router.get("/profiles", async (req, res): Promise<void> => {
  const parsed = ListProfilesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { mood, city, limit } = parsed.data;

  let conditions: ReturnType<typeof eq>[] = [];
  if (mood) conditions.push(eq(profilesTable.mood, mood));
  if (city) conditions.push(like(profilesTable.city, `%${city}%`));

  const profiles = await db
    .select()
    .from(profilesTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(limit ?? 20)
    .orderBy(profilesTable.createdAt);

  res.json(profiles.map(p => ({ ...p, hobbies: p.hobbies ?? [] })));
});

router.post("/profiles", async (req, res): Promise<void> => {
  const parsed = CreateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [profile] = await db.insert(profilesTable).values(parsed.data).returning();
  res.status(201).json({ ...profile, hobbies: profile.hobbies ?? [] });
});

router.get("/profiles/:id", async (req, res): Promise<void> => {
  const params = GetProfileParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.id, params.data.id));
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  res.json({ ...profile, hobbies: profile.hobbies ?? [] });
});

router.patch("/profiles/:id", async (req, res): Promise<void> => {
  const params = UpdateProfileParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [profile] = await db
    .update(profilesTable)
    .set(parsed.data)
    .where(eq(profilesTable.id, params.data.id))
    .returning();

  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  res.json({ ...profile, hobbies: profile.hobbies ?? [] });
});

export default router;
