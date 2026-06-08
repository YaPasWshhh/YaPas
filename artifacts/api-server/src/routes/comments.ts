import { Router } from "express";
import { db } from "@workspace/db";
import { commentsTable, usersTable } from "@workspace/db";
import { eq, and, sql, isNull } from "drizzle-orm";
import { logger } from "../lib/logger";
import { getAuth } from "@clerk/express";

const router = Router({ mergeParams: true });

// GET /articles/:id/comments
router.get("/", async (req: any, res) => {
  try {
    const articleId = parseInt(req.params.id);
    const topLevel = await db.select().from(commentsTable)
      .where(and(eq(commentsTable.articleId, articleId), isNull(commentsTable.parentId)))
      .orderBy(commentsTable.createdAt);

    const replies = await db.select().from(commentsTable)
      .where(eq(commentsTable.articleId, articleId));

    const userIds = [...new Set([...topLevel, ...replies].map(c => c.userId).filter(Boolean))];
    let usersMap: Record<number, any> = {};
    if (userIds.length > 0) {
      const users = await db.select().from(usersTable);
      usersMap = Object.fromEntries(users.map(u => [u.id, u]));
    }

    const formatComment = (c: any) => {
      const user = c.userId ? usersMap[c.userId] : null;
      return {
        id: c.id,
        content: c.content,
        authorName: user?.username ?? "Anonyme",
        authorAvatar: user?.avatarUrl ?? null,
        authorRole: user?.tier ?? "free",
        likeCount: c.likeCount,
        parentId: c.parentId ?? null,
        replies: [],
        createdAt: c.createdAt.toISOString(),
      };
    };

    const replyMap: Record<number, any[]> = {};
    for (const r of replies) {
      if (r.parentId) {
        if (!replyMap[r.parentId]) replyMap[r.parentId] = [];
        replyMap[r.parentId].push(formatComment(r));
      }
    }

    const result = topLevel.map(c => ({
      ...formatComment(c),
      replies: replyMap[c.id] ?? [],
    }));

    res.json(result);
  } catch (err) {
    logger.error({ err }, "listComments error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /articles/:id/comments
router.post("/", async (req: any, res) => {
  try {
    const articleId = parseInt(req.params.id);
    const { content, parentId } = req.body;
    const { userId: clerkId } = getAuth(req as any);

    let dbUserId: number | null = null;
    if (clerkId) {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
      dbUserId = user?.id ?? null;
    }

    const [comment] = await db.insert(commentsTable).values({
      articleId,
      userId: dbUserId,
      content,
      parentId: parentId ?? null,
    }).returning();

    const user = dbUserId ? (await db.select().from(usersTable).where(eq(usersTable.id, dbUserId)))[0] : null;

    if (dbUserId) {
      await db.update(usersTable)
        .set({ reputation: sql`${usersTable.reputation} + 2` })
        .where(eq(usersTable.id, dbUserId));
    }

    res.status(201).json({
      id: comment.id,
      content: comment.content,
      authorName: user?.username ?? "Anonyme",
      authorAvatar: user?.avatarUrl ?? null,
      authorRole: user?.tier ?? "free",
      likeCount: comment.likeCount,
      parentId: comment.parentId ?? null,
      replies: [],
      createdAt: comment.createdAt.toISOString(),
    });
  } catch (err) {
    logger.error({ err }, "createComment error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /comments/:id/like (handled at root router level)
// DELETE /comments/:id (handled at root router level)

export default router;
