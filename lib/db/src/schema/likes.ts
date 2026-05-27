import { pgTable, serial, timestamp, integer, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { profilesTable } from "./profiles";

export const likesTable = pgTable("likes", {
  id: serial("id").primaryKey(),
  fromProfileId: integer("from_profile_id").notNull().references(() => profilesTable.id),
  toProfileId: integer("to_profile_id").notNull().references(() => profilesTable.id),
  action: text("action").notNull(), // "like" | "pass"
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertLikeSchema = createInsertSchema(likesTable).omit({ id: true, createdAt: true });
export type InsertLike = z.infer<typeof insertLikeSchema>;
export type Like = typeof likesTable.$inferSelect;
