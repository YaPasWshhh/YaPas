import { pgTable, text, serial, timestamp, integer, real, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const hardwareTypeEnum = pgEnum("hardware_type", ["GPU", "CPU", "RAM", "SSD", "PSU", "MOBO", "CASE", "COOLING"]);

export const hardwareTable = pgTable("hardware", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  type: hardwareTypeEnum("type").notNull(),
  tdp: integer("tdp"),
  price: real("price"),
  imageUrl: text("image_url"),
  specs: jsonb("specs").notNull().default({}),
  score: integer("score").notNull().default(0),
  releaseYear: integer("release_year"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertHardwareSchema = createInsertSchema(hardwareTable).omit({ id: true, createdAt: true });
export type InsertHardware = z.infer<typeof insertHardwareSchema>;
export type Hardware = typeof hardwareTable.$inferSelect;
