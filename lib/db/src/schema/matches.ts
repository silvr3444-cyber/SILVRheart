import { pgTable, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { profilesTable } from "./profiles";

export const matchesTable = pgTable("matches", {
  id: serial("id").primaryKey(),
  profileAId: integer("profile_a_id").notNull().references(() => profilesTable.id),
  profileBId: integer("profile_b_id").notNull().references(() => profilesTable.id),
  chemistryScore: integer("chemistry_score").notNull().default(50),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMatchSchema = createInsertSchema(matchesTable).omit({ id: true, createdAt: true });
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matchesTable.$inferSelect;
