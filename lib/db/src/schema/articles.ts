import { pgTable, text, serial, timestamp, integer, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const articleCategoryEnum = pgEnum("article_category", [
  "gaming", "hardware", "ia", "windows", "cybersecurite", "esport", "developpement", "smartphones", "cloud", "logiciels"
]);
export const articlePriorityEnum = pgEnum("article_priority", ["urgent", "tres_important", "important", "standard"]);

export const articlesTable = pgTable("articles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  summary: text("summary").notNull(),
  content: text("content"),
  imageUrl: text("image_url"),
  category: articleCategoryEnum("category").notNull(),
  tags: text("tags").array().notNull().default([]),
  priority: articlePriorityEnum("priority").notNull().default("standard"),
  isPremium: boolean("is_premium").notNull().default(false),
  viewCount: integer("view_count").notNull().default(0),
  likeCount: integer("like_count").notNull().default(0),
  authorName: text("author_name"),
  sourceUrl: text("source_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertArticleSchema = createInsertSchema(articlesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertArticle = z.infer<typeof insertArticleSchema>;
export type Article = typeof articlesTable.$inferSelect;
