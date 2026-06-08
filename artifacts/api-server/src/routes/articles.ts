import { Router } from "express";
import { db } from "@workspace/db";
import { articlesTable } from "@workspace/db";
import { eq, desc, ilike, or, sql } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

// GET /articles
router.get("/", async (req, res) => {
  try {
    const { category, priority, limit = "20", offset = "0", search } = req.query as Record<string, string>;

    let query = db.select().from(articlesTable).orderBy(desc(articlesTable.createdAt));

    const conditions: any[] = [];
    if (category) conditions.push(eq(articlesTable.category, category as any));
    if (priority) conditions.push(eq(articlesTable.priority, priority as any));
    if (search) {
      conditions.push(
        or(
          ilike(articlesTable.title, `%${search}%`),
          ilike(articlesTable.summary, `%${search}%`)
        )
      );
    }

    let articles;
    if (conditions.length > 0) {
      const { and } = await import("drizzle-orm");
      articles = await db.select().from(articlesTable)
        .where(and(...conditions))
        .orderBy(desc(articlesTable.createdAt))
        .limit(parseInt(limit))
        .offset(parseInt(offset));
    } else {
      articles = await db.select().from(articlesTable)
        .orderBy(desc(articlesTable.createdAt))
        .limit(parseInt(limit))
        .offset(parseInt(offset));
    }

    res.json(articles.map(a => ({
      ...a,
      tags: a.tags ?? [],
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt?.toISOString() ?? null,
    })));
  } catch (err) {
    logger.error({ err }, "listArticles error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /articles
router.post("/", async (req, res) => {
  try {
    const data = req.body;
    const [article] = await db.insert(articlesTable).values({
      title: data.title,
      slug: data.slug ?? data.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "") + "-" + Date.now(),
      summary: data.summary,
      content: data.content,
      imageUrl: data.imageUrl,
      category: data.category,
      tags: data.tags ?? [],
      priority: data.priority ?? "standard",
      isPremium: data.isPremium ?? false,
      authorName: data.authorName,
      sourceUrl: data.sourceUrl,
    }).returning();
    res.status(201).json({
      ...article,
      tags: article.tags ?? [],
      createdAt: article.createdAt.toISOString(),
      updatedAt: article.updatedAt?.toISOString() ?? null,
    });
  } catch (err) {
    logger.error({ err }, "createArticle error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /articles/featured
router.get("/featured", async (req, res) => {
  try {
    const articles = await db.select().from(articlesTable)
      .where(eq(articlesTable.priority, "urgent"))
      .orderBy(desc(articlesTable.viewCount))
      .limit(6);

    if (articles.length < 6) {
      const more = await db.select().from(articlesTable)
        .orderBy(desc(articlesTable.likeCount))
        .limit(6);
      const combined = [...articles, ...more];
      const unique = Array.from(new Map(combined.map(a => [a.id, a])).values()).slice(0, 6);
      res.json(unique.map(a => ({
        ...a,
        tags: a.tags ?? [],
        createdAt: a.createdAt.toISOString(),
        updatedAt: a.updatedAt?.toISOString() ?? null,
      })));
      return;
    }

    res.json(articles.map(a => ({
      ...a,
      tags: a.tags ?? [],
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt?.toISOString() ?? null,
    })));
  } catch (err) {
    logger.error({ err }, "getFeaturedArticles error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /articles/breaking
router.get("/breaking", async (req, res) => {
  try {
    const articles = await db.select().from(articlesTable)
      .where(eq(articlesTable.priority, "urgent"))
      .orderBy(desc(articlesTable.createdAt))
      .limit(5);
    res.json(articles.map(a => ({
      ...a,
      tags: a.tags ?? [],
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt?.toISOString() ?? null,
    })));
  } catch (err) {
    logger.error({ err }, "getBreakingNews error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /articles/stats
router.get("/stats", async (req, res) => {
  try {
    const totalResult = await db.select({ count: sql<number>`count(*)` }).from(articlesTable);
    const total = Number(totalResult[0]?.count ?? 0);

    const byCategory = await db.select({
      category: articlesTable.category,
      count: sql<number>`count(*)`,
    }).from(articlesTable).groupBy(articlesTable.category);

    res.json({
      total,
      byCategory: byCategory.map(r => ({ category: r.category, count: Number(r.count) })),
    });
  } catch (err) {
    logger.error({ err }, "getArticleStats error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /articles/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [article] = await db.select().from(articlesTable).where(eq(articlesTable.id, id));
    if (!article) { res.status(404).json({ error: "Not found" }); return; }

    // Increment view count
    await db.update(articlesTable).set({ viewCount: sql`${articlesTable.viewCount} + 1` }).where(eq(articlesTable.id, id));

    res.json({
      ...article,
      tags: article.tags ?? [],
      createdAt: article.createdAt.toISOString(),
      updatedAt: article.updatedAt?.toISOString() ?? null,
    });
  } catch (err) {
    logger.error({ err }, "getArticle error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /articles/:id
router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const data = req.body;
    const [article] = await db.update(articlesTable).set(data).where(eq(articlesTable.id, id)).returning();
    if (!article) { res.status(404).json({ error: "Not found" }); return; }
    res.json({
      ...article,
      tags: article.tags ?? [],
      createdAt: article.createdAt.toISOString(),
      updatedAt: article.updatedAt?.toISOString() ?? null,
    });
  } catch (err) {
    logger.error({ err }, "updateArticle error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /articles/:id
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(articlesTable).where(eq(articlesTable.id, id));
    res.status(204).send();
  } catch (err) {
    logger.error({ err }, "deleteArticle error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /articles/:id/like
router.post("/:id/like", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [article] = await db.update(articlesTable)
      .set({ likeCount: sql`${articlesTable.likeCount} + 1` })
      .where(eq(articlesTable.id, id))
      .returning({ likes: articlesTable.likeCount });
    res.json({ likes: article?.likes ?? 0 });
  } catch (err) {
    logger.error({ err }, "likeArticle error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
