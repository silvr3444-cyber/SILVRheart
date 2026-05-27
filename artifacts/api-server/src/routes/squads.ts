import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, squadsTable, squadMembersTable, squadMessagesTable, profilesTable } from "@workspace/db";
import {
  CreateSquadBody,
  GetSquadParams,
  JoinSquadParams,
  JoinSquadBody,
  ListSquadMessagesParams,
  ListSquadMessagesQueryParams,
  SendSquadMessageParams,
  SendSquadMessageBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function buildSquad(squad: typeof squadsTable.$inferSelect, withMembers = false) {
  const [leader] = await db.select().from(profilesTable).where(eq(profilesTable.id, squad.leaderId));
  const memberRows = await db.select().from(squadMembersTable).where(eq(squadMembersTable.squadId, squad.id));
  const memberCount = memberRows.length;
  let members: typeof profilesTable.$inferSelect[] = [];
  if (withMembers) {
    members = await Promise.all(
      memberRows.map(async m => {
        const [p] = await db.select().from(profilesTable).where(eq(profilesTable.id, m.profileId));
        return { ...p, hobbies: p?.hobbies ?? [] };
      })
    );
  }
  return {
    id: squad.id,
    name: squad.name,
    description: squad.description,
    leaderId: squad.leaderId,
    leader: { ...leader, hobbies: leader?.hobbies ?? [] },
    members,
    memberCount,
    score: squad.score,
    createdAt: squad.createdAt,
  };
}

router.get("/squads", async (req, res): Promise<void> => {
  const rows = await db.select().from(squadsTable).orderBy(desc(squadsTable.score)).limit(20);
  const squads = await Promise.all(rows.map(s => buildSquad(s)));
  res.json(squads);
});

router.post("/squads", async (req, res): Promise<void> => {
  const parsed = CreateSquadBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [squad] = await db.insert(squadsTable).values(parsed.data).returning();
  await db.insert(squadMembersTable).values({ squadId: squad.id, profileId: parsed.data.leaderId, role: "leader" });
  res.status(201).json(await buildSquad(squad));
});

router.get("/squads/:id", async (req, res): Promise<void> => {
  const params = GetSquadParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [squad] = await db.select().from(squadsTable).where(eq(squadsTable.id, params.data.id));
  if (!squad) { res.status(404).json({ error: "Squad not found" }); return; }
  res.json(await buildSquad(squad, true));
});

router.post("/squads/:id/join", async (req, res): Promise<void> => {
  const params = JoinSquadParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = JoinSquadBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [squad] = await db.select().from(squadsTable).where(eq(squadsTable.id, params.data.id));
  if (!squad) { res.status(404).json({ error: "Squad not found" }); return; }
  const existing = await db.select().from(squadMembersTable)
    .where(eq(squadMembersTable.squadId, params.data.id));
  const alreadyMember = existing.some(m => m.profileId === parsed.data.profileId);
  if (!alreadyMember) {
    await db.insert(squadMembersTable).values({ squadId: params.data.id, profileId: parsed.data.profileId, role: "member" });
    await db.update(squadsTable).set({ score: sql`${squadsTable.score} + 5` }).where(eq(squadsTable.id, params.data.id));
  }
  const [updated] = await db.select().from(squadsTable).where(eq(squadsTable.id, params.data.id));
  res.json(await buildSquad(updated, true));
});

router.get("/squads/:id/messages", async (req, res): Promise<void> => {
  const params = ListSquadMessagesParams.safeParse(req.params);
  const query = ListSquadMessagesQueryParams.safeParse(req.query);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const msgs = await db.select().from(squadMessagesTable)
    .where(eq(squadMessagesTable.squadId, params.data.id))
    .orderBy(squadMessagesTable.createdAt)
    .limit(query.success ? (query.data.limit ?? 50) : 50);
  const withSenders = await Promise.all(msgs.map(async m => {
    const [sender] = await db.select().from(profilesTable).where(eq(profilesTable.id, m.senderProfileId));
    return { ...m, sender: { ...sender, hobbies: sender?.hobbies ?? [] } };
  }));
  res.json(withSenders);
});

router.post("/squads/:id/messages", async (req, res): Promise<void> => {
  const params = SendSquadMessageParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = SendSquadMessageBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [msg] = await db.insert(squadMessagesTable)
    .values({ squadId: params.data.id, senderProfileId: parsed.data.senderProfileId, content: parsed.data.content })
    .returning();
  const [sender] = await db.select().from(profilesTable).where(eq(profilesTable.id, msg.senderProfileId));
  res.status(201).json({ ...msg, sender: { ...sender, hobbies: sender?.hobbies ?? [] } });
});

export default router;
