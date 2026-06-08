import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { logger } from "../lib/logger";
import { getAuth } from "@clerk/express";

const router = Router();

const formatUser = (u: any) => ({
  id: u.id,
  clerkId: u.clerkId,
  username: u.username,
  email: u.email ?? null,
  avatarUrl: u.avatarUrl ?? null,
  role: u.role,
  tier: u.tier,
  reputation: u.reputation,
  level: u.level,
  badges: u.badges ?? [],
  bio: u.bio ?? null,
  subscriptionExpiresAt: u.subscriptionExpiresAt?.toISOString() ?? null,
  createdAt: u.createdAt.toISOString(),
});

// GET /users/leaderboard — must be before /:id
router.get("/leaderboard", async (_req, res) => {
  try {
    const users = await db.select().from(usersTable).orderBy(desc(usersTable.reputation)).limit(20);
    res.json(users.map(formatUser));
  } catch (err) {
    logger.error({ err }, "getLeaderboard error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /users/me
router.get("/me", async (req, res) => {
  try {
    const { userId: clerkId } = getAuth(req as any);
    if (!clerkId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const [user] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
    if (!user) { res.status(404).json({ error: "User not found" }); return; }
    res.json(formatUser(user));
  } catch (err) {
    logger.error({ err }, "getMe error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /users/me
router.patch("/me", async (req, res) => {
  try {
    const { userId: clerkId } = getAuth(req as any);
    if (!clerkId) { res.status(401).json({ error: "Unauthorized" }); return; }
    const { username, bio, avatarUrl } = req.body;
    const [user] = await db.update(usersTable)
      .set({ username, bio, avatarUrl })
      .where(eq(usersTable.clerkId, clerkId))
      .returning();
    if (!user) { res.status(404).json({ error: "User not found" }); return; }
    res.json(formatUser(user));
  } catch (err) {
    logger.error({ err }, "updateMe error");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /users/me/sync
router.post("/me/sync", async (req, res) => {
  try {
    const { clerkId, username, email, avatarUrl } = req.body;
    if (!clerkId) { res.status(400).json({ error: "clerkId required" }); return; }

    const [existing] = await db.select().from(usersTable).where(eq(usersTable.clerkId, clerkId));
    if (existing) { res.json(formatUser(existing)); return; }

    const [user] = await db.insert(usersTable).values({
      clerkId,
      username: username ?? email?.split("@")[0] ?? "user",
      email: email ?? null,
      avatarUrl: avatarUrl ?? null,
    }).returning();

    res.json(formatUser(user));
  } catch (err) {
    logger.error({ err }, "syncUser error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
