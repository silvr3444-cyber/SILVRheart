import { pgTable, serial, text, timestamp, integer, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { profilesTable } from "./profiles";

export const eventsTable = pgTable("events", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  venue: text("venue").notNull(),
  city: text("city").notNull(),
  date: timestamp("date", { withTimezone: true }).notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull().default("0"),
  capacity: integer("capacity").notNull().default(100),
  attendeesCount: integer("attendees_count").notNull().default(0),
  imageUrl: text("image_url").notNull(),
  category: text("category").notNull().default("Social"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const ticketsTable = pgTable("tickets", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => eventsTable.id),
  profileId: integer("profile_id").notNull().references(() => profilesTable.id),
  qrCode: text("qr_code").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEventSchema = createInsertSchema(eventsTable).omit({ id: true, createdAt: true, attendeesCount: true });
export const insertTicketSchema = createInsertSchema(ticketsTable).omit({ id: true, createdAt: true });

export type Event = typeof eventsTable.$inferSelect;
export type Ticket = typeof ticketsTable.$inferSelect;
