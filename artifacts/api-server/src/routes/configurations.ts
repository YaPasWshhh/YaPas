import { Router } from "express";
import { db } from "@workspace/db";
import { configurationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

// GET /configurations
router.get("/", async (req, res) => {
  try {
    const { budget, use_case } = req.query as Record<string, string>;
    const { and } = await import("drizzle-orm");
    const conditions: any[] = [];
    if (budget) conditions.push(eq(configurationsTable.budget, budget as any));
    if (use_case) conditions.push(eq(configurationsTable.useCase, use_case));

    const configs = conditions.length > 0
      ? await db.select().from(configurationsTable).where(and(...conditions))
      : await db.select().from(configurationsTable);

    res.json(configs.map(c => ({ ...c, components: c.components ?? [] })));
  } catch (err) {
    logger.error({ err }, "listConfigurations error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /configurations/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [config] = await db.select().from(configurationsTable).where(eq(configurationsTable.id, id));
    if (!config) { res.status(404).json({ error: "Not found" }); return; }
    res.json({ ...config, components: config.components ?? [] });
  } catch (err) {
    logger.error({ err }, "getConfiguration error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
