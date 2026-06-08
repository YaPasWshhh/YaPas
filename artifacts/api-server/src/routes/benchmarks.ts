import { Router } from "express";
import { db } from "@workspace/db";
import { benchmarksTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

// GET /benchmarks
router.get("/", async (req, res) => {
  try {
    const { hardware_type } = req.query as Record<string, string>;
    const benchmarks = hardware_type
      ? await db.select().from(benchmarksTable).where(eq(benchmarksTable.hardwareType, hardware_type)).orderBy(desc(benchmarksTable.avgFps))
      : await db.select().from(benchmarksTable).orderBy(desc(benchmarksTable.avgFps));

    res.json(benchmarks.map(b => ({
      ...b,
      createdAt: b.createdAt.toISOString(),
    })));
  } catch (err) {
    logger.error({ err }, "listBenchmarks error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
