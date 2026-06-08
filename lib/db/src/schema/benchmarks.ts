import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const benchmarksTable = pgTable("benchmarks", {
  id: serial("id").primaryKey(),
  hardwareName: text("hardware_name").notNull(),
  hardwareType: text("hardware_type").notNull(),
  gameSlug: text("game_slug").notNull(),
  resolution: text("resolution").notNull(),
  avgFps: integer("avg_fps").notNull(),
  minFps: integer("min_fps"),
  maxFps: integer("max_fps"),
  settings: text("settings"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBenchmarkSchema = createInsertSchema(benchmarksTable).omit({ id: true, createdAt: true });
export type InsertBenchmark = z.infer<typeof insertBenchmarkSchema>;
export type Benchmark = typeof benchmarksTable.$inferSelect;
