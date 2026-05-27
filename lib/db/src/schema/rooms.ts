import { pgTable, serial, text, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { profilesTable } from "./profiles";

export const liveRoomsTable = pgTable("live_rooms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull().default("voice"), // voice | video | music | party | speed-dating
  hostId: integer("host_id").notNull().references(() => profilesTable.id),
  isLive: boolean("is_live").notNull().default(true),
  participantsCount: integer("participants_count").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRoomSchema = createInsertSchema(liveRoomsTable).omit({ id: true, createdAt: true });
export type LiveRoom = typeof liveRoomsTable.$inferSelect;
