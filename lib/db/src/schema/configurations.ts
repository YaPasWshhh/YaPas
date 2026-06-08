import { pgTable, text, serial, timestamp, integer, real, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const configBudgetEnum = pgEnum("config_budget", ["entry", "mid", "high", "extreme"]);

export const configurationsTable = pgTable("configurations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  budget: configBudgetEnum("budget").notNull(),
  useCase: text("use_case").notNull(),
  totalPrice: real("total_price").notNull(),
  targetFps: integer("target_fps"),
  resolution: text("resolution"),
  imageUrl: text("image_url"),
  components: jsonb("components").notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertConfigurationSchema = createInsertSchema(configurationsTable).omit({ id: true, createdAt: true });
export type InsertConfiguration = z.infer<typeof insertConfigurationSchema>;
export type Configuration = typeof configurationsTable.$inferSelect;
