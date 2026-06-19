import { and, eq } from "drizzle-orm";
import express from "express";
import { randomUUID } from "node:crypto";
import { db } from "../db/index.js";
import { edges, nodes, projects, sessions } from "../db/schema.js";
import { asyncHandler } from "../middleware/errorHandler.js";

function now() {
  return Date.now();
}

function parseTechStack(value) {
  if (!value) return [];
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

export function serializeProject(project) {
  return {
    id: project.id,
    name: project.name,
    description: project.description || "",
    techStack: parseTechStack(project.techStack),
    goal: project.goal || "",
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}

export function serializeNode(node) {
  return {
    id: node.id,
    projectId: node.projectId,
    label: node.label,
    type: node.type,
    status: node.status,
    description: node.description || "",
    notes: node.notes || "",
    filePath: node.filePath || "",
    priority: node.priority || "medium",
    position: { x: node.positionX, y: node.positionY },
    createdAt: node.createdAt,
    updatedAt: node.updatedAt,
  };
}

export function serializeEdge(edge) {
  return {
    id: edge.id,
    projectId: edge.projectId,
    source: edge.source,
    target: edge.target,
    label: edge.label || "",
  };
}

export function serializeSession(session) {
  return {
    id: session.id,
    projectId: session.projectId,
    platform: session.platform || "other",
    summary: session.summary || "",
    activeNode: session.activeNode || "",
    createdAt: session.createdAt,
  };
}

export async function getProjectSnapshot(projectId) {
  const project = db.select().from(projects).where(eq(projects.id, projectId)).get();

  if (!project) {
    const error = new Error("Project not found");
    error.status = 404;
    throw error;
  }

  const projectNodes = db.select().from(nodes).where(eq(nodes.projectId, projectId)).all();
  const projectEdges = db.select().from(edges).where(eq(edges.projectId, projectId)).all();
  const projectSessions = db
    .select()
    .from(sessions)
    .where(eq(sessions.projectId, projectId))
    .all()
    .sort((a, b) => b.createdAt - a.createdAt);

  return {
    project: serializeProject(project),
    nodes: projectNodes.map(serializeNode),
    edges: projectEdges.map(serializeEdge),
    sessions: projectSessions.map(serializeSession),
  };
}

export const listProjects = asyncHandler(async (req, res) => {
  const rows = db.select().from(projects).all();

  const result = rows.map((project) => {
    const projectNodes = db
      .select()
      .from(nodes)
      .where(eq(nodes.projectId, project.id))
      .all();
    const recentSession = db
      .select()
      .from(sessions)
      .where(eq(sessions.projectId, project.id))
      .all()
      .sort((a, b) => b.createdAt - a.createdAt)[0];

    const counts = projectNodes.reduce(
      (acc, node) => {
        acc[node.status] = (acc[node.status] || 0) + 1;
        return acc;
      },
      { done: 0, in_progress: 0, pending: 0, blocked: 0 },
    );

    return {
      ...serializeProject(project),
      counts,
      nodeCount: projectNodes.length,
      lastSessionAt: recentSession?.createdAt || null,
    };
  });

  res.json(result);
});

export const createProject = asyncHandler(async (req, res) => {
  const timestamp = now();
  const project = {
    id: randomUUID(),
    name: req.body.name || "Untitled Project",
    description: req.body.description || "",
    techStack: JSON.stringify(req.body.techStack || []),
    goal: req.body.goal || "",
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  db.insert(projects).values(project).run();
  res.status(201).json(serializeProject(project));
});

export const getProject = asyncHandler(async (req, res) => {
  res.json(await getProjectSnapshot(req.params.id));
});

export const updateProject = asyncHandler(async (req, res) => {
  const existing = db.select().from(projects).where(eq(projects.id, req.params.id)).get();

  if (!existing) {
    const error = new Error("Project not found");
    error.status = 404;
    throw error;
  }

  const nextProject = {
    name: req.body.name ?? existing.name,
    description: req.body.description ?? existing.description,
    techStack: JSON.stringify(req.body.techStack ?? parseTechStack(existing.techStack)),
    goal: req.body.goal ?? existing.goal,
    updatedAt: now(),
  };

  db.update(projects).set(nextProject).where(eq(projects.id, req.params.id)).run();
  const updated = db.select().from(projects).where(eq(projects.id, req.params.id)).get();
  res.json(serializeProject(updated));
});

export const deleteProject = asyncHandler(async (req, res) => {
  db.delete(projects).where(eq(projects.id, req.params.id)).run();
  res.status(204).send();
});

export function requireNodeInProject(nodeId, projectId) {
  const node = db
    .select()
    .from(nodes)
    .where(and(eq(nodes.id, nodeId), eq(nodes.projectId, projectId)))
    .get();

  if (!node) {
    const error = new Error("Node does not belong to this project");
    error.status = 400;
    throw error;
  }
}

const router = express.Router();
router.get("/", listProjects);
router.post("/", createProject);
router.get("/:id", getProject);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);

export default router;
