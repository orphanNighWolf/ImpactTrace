import express from "express";
import { getProjectSnapshot } from "./projects.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { db } from "../db/index.js";
import { sessions } from "../db/schema.js";
import { randomUUID } from "node:crypto";

const router = express.Router();

const platformHints = {
  claude: "Format this as a CLAUDE.md-ready project handoff. Be explicit about files and decisions.",
  codex: "Format this for Codex: include concrete next commands, files to inspect, and verification notes.",
  antigravity: "Format this for Antigravity: emphasize active implementation threads and dependency edges.",
  other: "Format this as a portable AI coding assistant handoff.",
};

function formatNode(node) {
  const file = node.filePath ? ` (${node.filePath})` : "";
  const notes = node.notes ? ` Notes: ${node.notes}` : "";
  const description = node.description ? ` - ${node.description}` : "";
  return `- ${node.label}${file}${description}${notes}`;
}

function findLastActive(snapshot) {
  const latestSession = snapshot.sessions[0];
  const activeNode = latestSession?.activeNode
    ? snapshot.nodes.find((node) => node.id === latestSession.activeNode)
    : snapshot.nodes.find((node) => node.status === "in_progress");

  return { latestSession, activeNode };
}

function section(title, items, emptyText = "- None") {
  return [`## ${title}`, items.length ? items.map(formatNode).join("\n") : emptyText].join("\n");
}

function generateContext(snapshot, mode = "full", platform = "other") {
  const nodes =
    mode === "active"
      ? snapshot.nodes.filter((node) => ["in_progress", "blocked"].includes(node.status))
      : snapshot.nodes;

  const completed = nodes.filter((node) => node.status === "done");
  const inProgress = nodes.filter((node) => node.status === "in_progress");
  const pending = nodes.filter((node) => node.status === "pending");
  const blocked = nodes.filter((node) => node.status === "blocked");
  const { latestSession, activeNode } = findLastActive(snapshot);
  const continueNode = activeNode || inProgress[0] || blocked[0] || pending[0];
  const stack = snapshot.project.techStack.length ? snapshot.project.techStack.join(", ") : "Not specified";
  const hint = platformHints[platform] || platformHints.other;

  const intro =
    mode === "handoff"
      ? [`# Smart Handoff: ${snapshot.project.name}`, hint]
      : [`# Project: ${snapshot.project.name}`, hint];

  return [
    ...intro,
    `**Goal:** ${snapshot.project.goal || "Not specified"}`,
    `**Stack:** ${stack}`,
    "",
    section("Completed", completed),
    "",
    section("In Progress", inProgress),
    "",
    section("Pending", pending),
    "",
    section("Blocked", blocked),
    "",
    "## Last Active",
    `Node: ${activeNode?.label || "None"}`,
    `File: ${activeNode?.filePath || "None"}`,
    `Last session notes: ${latestSession?.summary || "No session logged yet"}`,
    "",
    "## Continue From Here",
    continueNode
      ? `${continueNode.description || continueNode.label}\n\nNext steps from notes: ${
          continueNode.notes || "Review this node and define the next concrete implementation step."
        }`
      : "Create the first node for this project.",
  ].join("\n");
}

function sendMarkdown(res, text, filename) {
  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
  res.send(text);
}

router.get(
  "/:projectId",
  asyncHandler(async (req, res) => {
    const snapshot = await getProjectSnapshot(req.params.projectId);
    sendMarkdown(
      res,
      generateContext(snapshot, "full", req.query.platform || "other"),
      `${snapshot.project.name.replace(/\s+/g, "-").toLowerCase()}-context.md`,
    );
  }),
);

router.get(
  "/:projectId/active",
  asyncHandler(async (req, res) => {
    const snapshot = await getProjectSnapshot(req.params.projectId);
    sendMarkdown(
      res,
      generateContext(snapshot, "active", req.query.platform || "other"),
      `${snapshot.project.name.replace(/\s+/g, "-").toLowerCase()}-active.md`,
    );
  }),
);

router.get(
  "/:projectId/handoff",
  asyncHandler(async (req, res) => {
    const snapshot = await getProjectSnapshot(req.params.projectId);
    sendMarkdown(
      res,
      generateContext(snapshot, "handoff", req.query.platform || "other"),
      `${snapshot.project.name.replace(/\s+/g, "-").toLowerCase()}-handoff.md`,
    );
  }),
);

router.post(
  "/:projectId/session-end",
  asyncHandler(async (req, res) => {
    const session = {
      id: randomUUID(),
      projectId: req.params.projectId,
      platform: req.body.platform || "other",
      summary: req.body.summary || "",
      activeNode: req.body.activeNode || null,
      createdAt: Date.now(),
    };

    db.insert(sessions).values(session).run();
    res.status(201).json(session);
  }),
);

export { generateContext };
export default router;
