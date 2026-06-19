import { eq } from "drizzle-orm";
import express from "express";
import { randomUUID } from "node:crypto";
import { db } from "../db/index.js";
import { edges } from "../db/schema.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { requireNodeInProject, serializeEdge } from "./projects.js";

const router = express.Router();

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const { projectId, source, target, label } = req.body;

    if (!projectId || !source || !target) {
      const error = new Error("projectId, source, and target are required");
      error.status = 400;
      throw error;
    }

    requireNodeInProject(source, projectId);
    requireNodeInProject(target, projectId);

    const edge = {
      id: randomUUID(),
      projectId,
      source,
      target,
      label: label || "depends on",
    };

    db.insert(edges).values(edge).run();
    res.status(201).json(serializeEdge(edge));
  }),
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    db.delete(edges).where(eq(edges.id, req.params.id)).run();
    res.status(204).send();
  }),
);

export default router;
