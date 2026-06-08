import { Router } from "express";
import { db } from "@workspace/db";
import { hardwareTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "../lib/logger";

const router = Router();

// FPS simulation data per game (base scores at 1080p medium)
const FPS_BASE: Record<string, number> = {
  "valorant": 400, "cs2": 300, "fortnite": 180, "warzone": 100,
  "minecraft": 250, "league-of-legends": 350, "rocket-league": 200,
  "gta-v": 120, "apex-legends": 150,
};

const RESOLUTION_FACTOR: Record<string, number> = {
  "1080p": 1.0, "1440p": 0.65, "4k": 0.38,
};

const QUALITY_FACTOR: Record<string, number> = {
  "low": 1.4, "medium": 1.0, "high": 0.75, "ultra": 0.55, "epic": 0.45,
};

// POST /tools/fps-simulate
router.post("/fps-simulate", async (req, res) => {
  try {
    const { cpuId, gpuId, ramGb = 16, gameSlug, resolution, quality } = req.body;

    const [cpu] = await db.select().from(hardwareTable).where(eq(hardwareTable.id, cpuId));
    const [gpu] = await db.select().from(hardwareTable).where(eq(hardwareTable.id, gpuId));

    const gpuScore = gpu?.score ?? 50;
    const cpuScore = cpu?.score ?? 50;
    const ramFactor = ramGb >= 32 ? 1.05 : ramGb >= 16 ? 1.0 : 0.9;

    const baseFps = FPS_BASE[gameSlug] ?? 120;
    const resFactor = RESOLUTION_FACTOR[resolution] ?? 1.0;
    const qualFactor = QUALITY_FACTOR[quality] ?? 1.0;

    const combinedScore = (gpuScore * 0.7 + cpuScore * 0.3) / 100;
    const meanFps = Math.round(baseFps * combinedScore * resFactor * qualFactor * ramFactor);
    const minFps = Math.round(meanFps * 0.65);
    const maxFps = Math.round(meanFps * 1.35);

    res.json({ fpsMin: minFps, fpsMean: meanFps, fpsMax: maxFps, resolution, quality, gameSlug, notes: null });
  } catch (err) {
    logger.error({ err }, "simulateFps error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /tools/bottleneck
router.post("/bottleneck", async (req, res) => {
  try {
    const { cpuId, gpuId, resolution } = req.body;
    const [cpu] = await db.select().from(hardwareTable).where(eq(hardwareTable.id, cpuId));
    const [gpu] = await db.select().from(hardwareTable).where(eq(hardwareTable.id, gpuId));

    const cpuScore = cpu?.score ?? 50;
    const gpuScore = gpu?.score ?? 50;

    const resBias = resolution === "1080p" ? 1.2 : resolution === "1440p" ? 1.0 : 0.8;
    const ratio = (cpuScore * resBias) / gpuScore;

    let cpuBottleneck = 0;
    let gpuBottleneck = 0;
    let recommendation = "";

    if (ratio > 1.2) {
      cpuBottleneck = Math.min(Math.round((ratio - 1) * 50), 40);
      recommendation = `Votre CPU est surdimensionné par rapport à votre GPU. Envisagez d'upgrader votre GPU ${gpu?.name ?? ""} pour équilibrer la configuration.`;
    } else if (ratio < 0.8) {
      gpuBottleneck = Math.min(Math.round((1 - ratio) * 50), 40);
      recommendation = `Votre GPU est surdimensionné par rapport à votre CPU. Envisagez d'upgrader votre CPU ${cpu?.name ?? ""} pour éviter les ralentissements.`;
    } else {
      recommendation = `Excellente configuration équilibrée ! CPU et GPU se complètent parfaitement.`;
    }

    res.json({ cpuBottleneck, gpuBottleneck, recommendation });
  } catch (err) {
    logger.error({ err }, "calculateBottleneck error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /tools/psu-calculator
router.post("/psu-calculator", async (req, res) => {
  try {
    const { cpuId, gpuId, extraComponents = 50 } = req.body;
    const [cpu] = await db.select().from(hardwareTable).where(eq(hardwareTable.id, cpuId));
    const [gpu] = await db.select().from(hardwareTable).where(eq(hardwareTable.id, gpuId));

    const cpuTdp = cpu?.tdp ?? 65;
    const gpuTdp = gpu?.tdp ?? 150;
    const systemBase = 75;

    const totalLoad = cpuTdp + gpuTdp + systemBase + extraComponents;
    const minimumWatts = Math.round(totalLoad * 1.1);
    const recommendedWatts = Math.round(totalLoad * 1.3);

    const snapped = [350, 450, 550, 650, 750, 850, 1000, 1200, 1600];
    const snappedMin = snapped.find(w => w >= minimumWatts) ?? 1600;
    const snappedRec = snapped.find(w => w >= recommendedWatts) ?? 1600;

    res.json({
      minimumWatts: snappedMin,
      recommendedWatts: snappedRec,
      notes: `Basé sur ${cpuTdp}W CPU (${cpu?.name ?? "?"}), ${gpuTdp}W GPU (${gpu?.name ?? "?"}), +${systemBase}W système, +${extraComponents}W périphériques.`,
    });
  } catch (err) {
    logger.error({ err }, "calculatePsu error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
