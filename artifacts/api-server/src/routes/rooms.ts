import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, liveRoomsTable, profilesTable } from "@workspace/db";
import {
  ListRoomsQueryParams,
  CreateRoomBody,
  JoinRoomParams,
  JoinRoomBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

async function buildRoom(room: typeof liveRoomsTable.$inferSelect) {
  const [host] = await db.select().from(profilesTable).where(eq(profilesTable.id, room.hostId));
  return { ...room, host: { ...host, hobbies: host?.hobbies ?? [] } };
}

router.get("/rooms", async (req, res): Promise<void> => {
  const parsed = ListRoomsQueryParams.safeParse(req.query);
  let rows = await db.select().from(liveRoomsTable)
    .where(eq(liveRoomsTable.isLive, true))
    .orderBy(desc(liveRoomsTable.participantsCount));
  if (parsed.success && parsed.data.type) {
    rows = rows.filter(r => r.type === parsed.data.type);
  }
  res.json(await Promise.all(rows.map(buildRoom)));
});

router.post("/rooms", async (req, res): Promise<void> => {
  const parsed = CreateRoomBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [room] = await db.insert(liveRoomsTable).values(parsed.data).returning();
  res.status(201).json(await buildRoom(room));
});

router.post("/rooms/:id/join", async (req, res): Promise<void> => {
  const params = JoinRoomParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [room] = await db.select().from(liveRoomsTable).where(eq(liveRoomsTable.id, params.data.id));
  if (!room) { res.status(404).json({ error: "Room not found" }); return; }
  const [updated] = await db.update(liveRoomsTable)
    .set({ participantsCount: sql`${liveRoomsTable.participantsCount} + 1` })
    .where(eq(liveRoomsTable.id, params.data.id))
    .returning();
  res.json(await buildRoom(updated));
});

export default router;
