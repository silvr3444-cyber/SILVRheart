import { Router, type IRouter } from "express";
import { eq, desc, like, sql } from "drizzle-orm";
import { db, eventsTable, ticketsTable, profilesTable } from "@workspace/db";
import {
  ListEventsQueryParams,
  CreateEventBody,
  GetEventParams,
  BuyTicketParams,
  BuyTicketBody,
  ListMyTicketsQueryParams,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

function formatEvent(row: typeof eventsTable.$inferSelect) {
  return {
    ...row,
    price: Number(row.price),
    date: row.date,
  };
}

router.get("/events", async (req, res): Promise<void> => {
  const parsed = ListEventsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { city, limit } = parsed.data;
  let rows = await db.select().from(eventsTable).orderBy(eventsTable.date).limit(limit ?? 20);
  if (city) rows = rows.filter(e => e.city.toLowerCase().includes(city.toLowerCase()));
  res.json(rows.map(formatEvent));
});

router.post("/events", async (req, res): Promise<void> => {
  const parsed = CreateEventBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [event] = await db.insert(eventsTable).values({ ...parsed.data, price: String(parsed.data.price) }).returning();
  res.status(201).json(formatEvent(event));
});

router.get("/events/:id", async (req, res): Promise<void> => {
  const params = GetEventParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, params.data.id));
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }
  res.json(formatEvent(event));
});

router.post("/events/:id/ticket", async (req, res): Promise<void> => {
  const params = BuyTicketParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const parsed = BuyTicketBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, params.data.id));
  if (!event) { res.status(404).json({ error: "Event not found" }); return; }
  const qrCode = `SILVR-${randomUUID().slice(0, 8).toUpperCase()}`;
  const [ticket] = await db.insert(ticketsTable)
    .values({ eventId: params.data.id, profileId: parsed.data.profileId, qrCode })
    .returning();
  await db.update(eventsTable).set({ attendeesCount: sql`${eventsTable.attendeesCount} + 1` }).where(eq(eventsTable.id, params.data.id));
  const [updatedEvent] = await db.select().from(eventsTable).where(eq(eventsTable.id, params.data.id));
  res.status(201).json({ ...ticket, event: formatEvent(updatedEvent) });
});

router.get("/tickets", async (req, res): Promise<void> => {
  const parsed = ListMyTicketsQueryParams.safeParse(req.query);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const tickets = await db.select().from(ticketsTable)
    .where(eq(ticketsTable.profileId, parsed.data.profileId))
    .orderBy(desc(ticketsTable.createdAt));
  const withEvents = await Promise.all(tickets.map(async t => {
    const [event] = await db.select().from(eventsTable).where(eq(eventsTable.id, t.eventId));
    return { ...t, event: formatEvent(event) };
  }));
  res.json(withEvents);
});

export default router;
