import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "../src/db/index.js";
import { edges, nodes, projects, sessions } from "../src/db/schema.js";

const existing = db.select().from(projects).where(eq(projects.name, "ContextGraph Demo")).get();

if (existing) {
  console.log("Seed skipped: ContextGraph Demo already exists.");
  process.exit(0);
}

const timestamp = Date.now();
const projectId = randomUUID();

const demoProject = {
  id: projectId,
  name: "ContextGraph Demo",
  description: "A local AI context handoff map for multi-platform development work.",
  techStack: JSON.stringify(["React", "Vite", "Express", "SQLite", "Drizzle", "React Flow"]),
  goal: "Track implementation state visually and export a clean handoff prompt for any AI coding session.",
  createdAt: timestamp,
  updatedAt: timestamp,
};

const nodeSeeds = [
  {
    label: "Project API",
    type: "feature",
    status: "done",
    description: "CRUD endpoints for projects, including dashboard metadata.",
    notes: "Projects cascade-delete nodes, edges, and sessions.",
    filePath: "backend/src/routes/projects.js",
    priority: "high",
    positionX: 80,
    positionY: 120,
  },
  {
    label: "Node CRUD",
    type: "feature",
    status: "done",
    description: "Create, edit, move, and delete graph nodes.",
    notes: "Position autosave happens through the node update route.",
    filePath: "backend/src/routes/nodes.js",
    priority: "high",
    positionX: 360,
    positionY: 120,
  },
  {
    label: "Graph Canvas",
    type: "task",
    status: "in_progress",
    description: "React Flow canvas with status colors and typed node shapes.",
    notes: "Verify drag autosave and double-click add flow after frontend is running.",
    filePath: "frontend/src/components/graph/GraphCanvas.jsx",
    priority: "high",
    positionX: 640,
    positionY: 160,
  },
  {
    label: "Export Engine",
    type: "feature",
    status: "in_progress",
    description: "Generate full, active-only, and smart handoff markdown.",
    notes: "Next: confirm platform-specific copy in modal matches endpoint output.",
    filePath: "backend/src/routes/export.js",
    priority: "high",
    positionX: 920,
    positionY: 120,
  },
  {
    label: "Node Sidebar",
    type: "file",
    status: "pending",
    description: "Right panel for editing selected node details and sessions.",
    notes: "Should expose connected nodes and destructive delete confirm.",
    filePath: "frontend/src/components/graph/NodeSidebar.jsx",
    priority: "medium",
    positionX: 640,
    positionY: 380,
  },
  {
    label: "Import Parser",
    type: "task",
    status: "pending",
    description: "Parse pasted file trees and AI context docs into graph nodes.",
    notes: "Keep parser local in frontend; no external calls.",
    filePath: "frontend/src/hooks/useGraph.js",
    priority: "medium",
    positionX: 940,
    positionY: 380,
  },
  {
    label: "Session History",
    type: "feature",
    status: "blocked",
    description: "Log what happened in Claude, Codex, Antigravity, or other tools.",
    notes: "Blocked until UI decides whether history appears in sidebar or export modal.",
    filePath: "frontend/src/components/panels/TopBar.jsx",
    priority: "low",
    positionX: 360,
    positionY: 380,
  },
  {
    label: "README",
    type: "file",
    status: "pending",
    description: "Setup instructions and local app workflow.",
    notes: "Include backend/frontend run commands after verification.",
    filePath: "README.md",
    priority: "low",
    positionX: 80,
    positionY: 380,
  },
];

const insertedNodes = nodeSeeds.map((seed) => ({
  id: randomUUID(),
  projectId,
  ...seed,
  createdAt: timestamp,
  updatedAt: timestamp,
}));

const edgeSeeds = [
  [0, 1, "enables"],
  [1, 2, "feeds"],
  [2, 4, "opens"],
  [3, 2, "supports"],
  [4, 6, "logs"],
  [5, 2, "generates"],
  [7, 3, "documents"],
];

db.transaction((tx) => {
  tx.insert(projects).values(demoProject).run();
  tx.insert(nodes).values(insertedNodes).run();
  tx.insert(edges)
    .values(
      edgeSeeds.map(([sourceIndex, targetIndex, label]) => ({
        id: randomUUID(),
        projectId,
        source: insertedNodes[sourceIndex].id,
        target: insertedNodes[targetIndex].id,
        label,
      })),
    )
    .run();
  tx.insert(sessions)
    .values({
      id: randomUUID(),
      projectId,
      platform: "codex",
      summary: "Seeded the demo project and started implementing the full-stack ContextGraph workflow.",
      activeNode: insertedNodes[2].id,
      createdAt: timestamp,
    })
    .run();
});

console.log("Seed complete: ContextGraph Demo created.");
