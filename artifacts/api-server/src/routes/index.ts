import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { db } from "@workspace/db";
import { commentsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getAuth } from "@clerk/express";
import { logger } from "../lib/logger";
import healthRouter from "./health";
import articlesRouter from "./articles";
import hardwareRouter from "./hardware";
import toolsRouter from "./tools";
import gamesRouter from "./games";
import usersRouter from "./users";
import subscriptionsRouter from "./subscriptions";
import configurationsRouter from "./configurations";
import benchmarksRouter from "./benchmarks";
import statsRouter from "./stats";
import commentsRouter from "./comments";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/articles", articlesRouter);

// Mount comments as sub-route of articles with mergeParams
router.use("/articles/:id/comments", commentsRouter);

// Comment-level actions (like/delete) at top level
router.post("/comments/:id/like", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [comment] = await db.update(commentsTable)
      .set({ likeCount: sql`${commentsTable.likeCount} + 1` })
      .where(eq(commentsTable.id, id))
      .returning({ likes: commentsTable.likeCount });
    res.json({ likes: comment?.likes ?? 0 });
  } catch (err) {
    logger.error({ err }, "likeComment error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/comments/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { userId: clerkId } = getAuth(req as any);
    if (!clerkId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
    if (!user || (user.role !== "admin" && user.role !== "moderator")) {
      res.status(403).json({ error: "Forbidden" }); return;
    }
    await db.delete(commentsTable).where(eq(commentsTable.id, id));
    res.status(204).send();
  } catch (err) {
    logger.error({ err }, "deleteComment error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.use("/hardware", hardwareRouter);
router.use("/tools", toolsRouter);
router.use("/games", gamesRouter);
router.use("/users", usersRouter);
router.use("/subscriptions", subscriptionsRouter);
router.use("/configurations", configurationsRouter);
router.use("/benchmarks", benchmarksRouter);
router.use("/stats", statsRouter);

export default router;
