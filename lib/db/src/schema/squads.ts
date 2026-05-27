import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { profilesTable } from "./profiles";

export const squadsTable = pgTable("squads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  leaderId: integer("leader_id").notNull().references(() => profilesTable.id),
  score: integer("score").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const squadMembersTable = pgTable("squad_members", {
  id: serial("id").primaryKey(),
  squadId: integer("squad_id").notNull().references(() => squadsTable.id),
  profileId: integer("profile_id").notNull().references(() => profilesTable.id),
  role: text("role").notNull().default("member"),
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
});

export const squadMessagesTable = pgTable("squad_messages", {
  id: serial("id").primaryKey(),
  squadId: integer("squad_id").notNull().references(() => squadsTable.id),
  senderProfileId: integer("sender_profile_id").notNull().references(() => profilesTable.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSquadSchema = createInsertSchema(squadsTable).omit({ id: true, createdAt: true });
export const insertSquadMemberSchema = createInsertSchema(squadMembersTable).omit({ id: true, joinedAt: true });
export const insertSquadMessageSchema = createInsertSchema(squadMessagesTable).omit({ id: true, createdAt: true });

export type Squad = typeof squadsTable.$inferSelect;
export type SquadMember = typeof squadMembersTable.$inferSelect;
export type SquadMessage = typeof squadMessagesTable.$inferSelect;
