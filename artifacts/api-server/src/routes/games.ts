import { Router } from "express";
import { db } from "@workspace/db";
import { gamesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

// GET /games
router.get("/", async (req, res) => {
  try {
    const games = await db.select().from(gamesTable);
    res.json(games.map(g => ({
      ...g,
      windowsOptimizations: g.windowsOptimizations ?? [],
      networkOptimizations: g.networkOptimizations ?? [],
    })));
  } catch (err) {
    logger.error({ err }, "listGames error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /games/:slug
router.get("/:slug", async (req, res) => {
  try {
    const [game] = await db.select().from(gamesTable).where(eq(gamesTable.slug, req.params.slug));
    if (!game) { res.status(404).json({ error: "Not found" }); return; }
    res.json({
      ...game,
      windowsOptimizations: game.windowsOptimizations ?? [],
      networkOptimizations: game.networkOptimizations ?? [],
    });
  } catch (err) {
    logger.error({ err }, "getGame error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
