import { relations } from "drizzle-orm";
import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const projects = sqliteTable("projects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  techStack: text("tech_stack"),
  goal: text("goal"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const nodes = sqliteTable("nodes", {
  id: text("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  type: text("type").notNull(),
  status: text("status").notNull(),
  description: text("description"),
  notes: text("notes"),
  filePath: text("file_path"),
  priority: text("priority"),
  positionX: real("position_x").notNull(),
  positionY: real("position_y").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const edges = sqliteTable("edges", {
  id: text("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  source: text("source")
    .notNull()
    .references(() => nodes.id, { onDelete: "cascade" }),
  target: text("target")
    .notNull()
    .references(() => nodes.id, { onDelete: "cascade" }),
  label: text("label"),
});

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  platform: text("platform"),
  summary: text("summary"),
  activeNode: text("active_node").references(() => nodes.id, {
    onDelete: "set null",
  }),
  createdAt: integer("created_at").notNull(),
});

export const projectsRelations = relations(projects, ({ many }) => ({
  nodes: many(nodes),
  edges: many(edges),
  sessions: many(sessions),
}));

export const nodesRelations = relations(nodes, ({ one, many }) => ({
  project: one(projects, {
    fields: [nodes.projectId],
    references: [projects.id],
  }),
  outgoingEdges: many(edges, { relationName: "sourceNode" }),
  incomingEdges: many(edges, { relationName: "targetNode" }),
  activeSessions: many(sessions),
}));

export const edgesRelations = relations(edges, ({ one }) => ({
  project: one(projects, {
    fields: [edges.projectId],
    references: [projects.id],
  }),
  sourceNode: one(nodes, {
    fields: [edges.source],
    references: [nodes.id],
    relationName: "sourceNode",
  }),
  targetNode: one(nodes, {
    fields: [edges.target],
    references: [nodes.id],
    relationName: "targetNode",
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  project: one(projects, {
    fields: [sessions.projectId],
    references: [projects.id],
  }),
  node: one(nodes, {
    fields: [sessions.activeNode],
    references: [nodes.id],
  }),
}));

export const schema = {
  projects,
  nodes,
  edges,
  sessions,
  projectsRelations,
  nodesRelations,
  edgesRelations,
  sessionsRelations,
};
