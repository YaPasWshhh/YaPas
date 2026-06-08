import { Router } from "express";
import { db } from "@workspace/db";
import { articlesTable, usersTable, commentsTable } from "@workspace/db";
import { eq, sql, gte } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

// GET /stats/platform
router.get("/platform", async (req, res) => {
  try {
    const [articleCount] = await db.select({ count: sql<number>`count(*)` }).from(articlesTable);
    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(usersTable);
    const [commentCount] = await db.select({ count: sql<number>`count(*)` }).from(commentsTable);
    const [premiumCount] = await db.select({ count: sql<number>`count(*)` }).from(usersTable).where(eq(usersTable.tier, "premium"));
    const [vipCount] = await db.select({ count: sql<number>`count(*)` }).from(usersTable).where(eq(usersTable.tier, "vip"));

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [weekArticles] = await db.select({ count: sql<number>`count(*)` }).from(articlesTable)
      .where(gte(articlesTable.createdAt, weekAgo));

    res.json({
      totalArticles: Number(articleCount?.count ?? 0),
      totalUsers: Number(userCount?.count ?? 0),
      premiumUsers: Number(premiumCount?.count ?? 0),
      vipUsers: Number(vipCount?.count ?? 0),
      totalComments: Number(commentCount?.count ?? 0),
      articlesThisWeek: Number(weekArticles?.count ?? 0),
    });
  } catch (err) {
    logger.error({ err }, "getPlatformStats error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
