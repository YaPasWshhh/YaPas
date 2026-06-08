import { pgTable, text, serial, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const gamesTable = pgTable("games", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  genre: text("genre").notNull(),
  imageUrl: text("image_url"),
  minFps: integer("min_fps"),
  targetFps: integer("target_fps"),
  competitiveSettings: jsonb("competitive_settings"),
  qualitySettings: jsonb("quality_settings"),
  windowsOptimizations: text("windows_optimizations").array().notNull().default([]),
  networkOptimizations: text("network_optimizations").array().notNull().default([]),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertGameSchema = createInsertSchema(gamesTable).omit({ id: true, createdAt: true });
export type InsertGame = z.infer<typeof insertGameSchema>;
export type Game = typeof gamesTable.$inferSelect;
