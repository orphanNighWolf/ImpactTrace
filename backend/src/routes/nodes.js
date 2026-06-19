import { eq, or } from "drizzle-orm";
import express from "express";
import { randomUUID } from "node:crypto";
import { db } from "../db/index.js";
import { edges, nodes } from "../db/schema.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { serializeNode } from "./projects.js";

const router = express.Router();

function now() {
  return Date.now();
}

function nodePayload(body, existing = {}) {
  const position = body.position || {};

  return {
    projectId: body.projectId ?? existing.projectId,
    label: body.label ?? existing.label ?? "New Node",
    type: body.type ?? existing.type ?? "task",
    status: body.status ?? existing.status ?? "pending",
    description: body.description ?? existing.description ?? "",
    notes: body.notes ?? existing.notes ?? "",
    filePath: body.filePath ?? existing.filePath ?? "",
    priority: body.priority ?? existing.priority ?? "medium",
    positionX: position.x ?? body.positionX ?? existing.positionX ?? 120,
    positionY: position.y ?? body.positionY ?? existing.positionY ?? 120,
  };
}

router.post(
  "/",
  asyncHandler(async (req, res) => {
    if (!req.body.projectId) {
      const error = new Error("projectId is required");
      error.status = 400;
      throw error;
    }

    const timestamp = now();
    const node = {
      id: randomUUID(),
      ...nodePayload(req.body),
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    db.insert(nodes).values(node).run();
    res.status(201).json(serializeNode(node));
  }),
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const existing = db.select().from(nodes).where(eq(nodes.id, req.params.id)).get();

    if (!existing) {
      const error = new Error("Node not found");
      error.status = 404;
      throw error;
    }

    db.update(nodes)
      .set({ ...nodePayload(req.body, existing), updatedAt: now() })
      .where(eq(nodes.id, req.params.id))
      .run();

    const updated = db.select().from(nodes).where(eq(nodes.id, req.params.id)).get();
    res.json(serializeNode(updated));
  }),
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    db.delete(edges).where(or(eq(edges.source, req.params.id), eq(edges.target, req.params.id))).run();
    db.delete(nodes).where(eq(nodes.id, req.params.id)).run();
    res.status(204).send();
  }),
);

export default router;
