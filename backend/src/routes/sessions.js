import { eq } from "drizzle-orm";
import express from "express";
import { randomUUID } from "node:crypto";
import { db } from "../db/index.js";
import { sessions } from "../db/schema.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { serializeSession } from "./projects.js";

const router = express.Router();

router.post(
  "/",
  asyncHandler(async (req, res) => {
    if (!req.body.projectId) {
      const error = new Error("projectId is required");
      error.status = 400;
      throw error;
    }

    const session = {
      id: randomUUID(),
      projectId: req.body.projectId,
      platform: req.body.platform || "other",
      summary: req.body.summary || "",
      activeNode: req.body.activeNode || null,
      createdAt: Date.now(),
    };

    db.insert(sessions).values(session).run();
    res.status(201).json(serializeSession(session));
  }),
);

router.get(
  "/:projectId",
  asyncHandler(async (req, res) => {
    const rows = db
      .select()
      .from(sessions)
      .where(eq(sessions.projectId, req.params.projectId))
      .all()
      .sort((a, b) => b.createdAt - a.createdAt);

    res.json(rows.map(serializeSession));
  }),
);

export default router;
