import { Router } from "express";
import { db } from "@workspace/db";
import { hardwareTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

// GET /hardware
router.get("/", async (req, res) => {
  try {
    const { type, brand, limit = "50" } = req.query as Record<string, string>;
    const { and } = await import("drizzle-orm");
    const conditions: any[] = [];
    if (type) conditions.push(eq(hardwareTable.type, type as any));
    if (brand) conditions.push(eq(hardwareTable.brand, brand));

    const items = conditions.length > 0
      ? await db.select().from(hardwareTable).where(and(...conditions)).limit(parseInt(limit))
      : await db.select().from(hardwareTable).limit(parseInt(limit));

    res.json(items.map(h => ({ ...h, specs: h.specs ?? {} })));
  } catch (err) {
    logger.error({ err }, "listHardware error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /hardware/compare
router.post("/compare", async (req, res) => {
  try {
    const { ids } = req.body as { ids: number[] };
    const items = await db.select().from(hardwareTable).where(inArray(hardwareTable.id, ids));
    res.json({ items: items.map(h => ({ ...h, specs: h.specs ?? {} })) });
  } catch (err) {
    logger.error({ err }, "compareHardware error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /hardware/:id
router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [item] = await db.select().from(hardwareTable).where(eq(hardwareTable.id, id));
    if (!item) { res.status(404).json({ error: "Not found" }); return; }
    res.json({ ...item, specs: item.specs ?? {} });
  } catch (err) {
    logger.error({ err }, "getHardware error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
