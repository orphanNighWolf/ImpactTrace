import { useCallback } from "react";
import { apiClient } from "../api/client";
import { useGraphStore } from "../store/graphStore";
import { useProjectStore } from "../store/projectStore";

export function useGraph() {
  const {
    nodes,
    edges,
    addNode,
    updateNode,
    removeNode,
    addEdge,
    removeEdge,
    setGraph,
    markActive,
  } = useGraphStore();
  const { currentProject, setCurrentProject } = useProjectStore();

  const loadProject = useCallback(
    async (projectId) => {
      const snapshot = await apiClient.getProject(projectId);
      setCurrentProject(snapshot.project);
      setGraph({ nodes: snapshot.nodes, edges: snapshot.edges });
      return snapshot;
    },
    [setCurrentProject, setGraph],
  );

  const createNode = useCallback(
    async (payload) => {
      const optimistic = {
        id: `temp-${Date.now()}`,
        projectId: currentProject.id,
        label: payload.label || "New Node",
        type: payload.type || "task",
        status: payload.status || "pending",
        description: payload.description || "",
        notes: payload.notes || "",
        filePath: payload.filePath || "",
        priority: payload.priority || "medium",
        position: payload.position || { x: 160, y: 160 },
      };
      addNode(optimistic);
      const saved = await apiClient.createNode({ ...optimistic, ...payload, projectId: currentProject.id });
      updateNode(optimistic.id, saved);
      return saved;
    },
    [addNode, currentProject, updateNode],
  );

  const saveNode = useCallback(
    async (id, payload) => {
      updateNode(id, payload);
      const saved = await apiClient.updateNode(id, payload);
      updateNode(id, saved);
      return saved;
    },
    [updateNode],
  );

  const deleteNode = useCallback(
    async (id) => {
      removeNode(id);
      await apiClient.deleteNode(id);
    },
    [removeNode],
  );

  const connectNodes = useCallback(
    async (connection) => {
      const saved = await apiClient.createEdge({
        projectId: currentProject.id,
        source: connection.source,
        target: connection.target,
        label: connection.label || "depends on",
      });
      addEdge(saved);
      return saved;
    },
    [addEdge, currentProject],
  );

  const deleteEdge = useCallback(
    async (id) => {
      removeEdge(id);
      await apiClient.deleteEdge(id);
    },
    [removeEdge],
  );

  const importFileTree = useCallback(
    async (text) => {
      const lines = text
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .filter((line) => !line.endsWith("/"));

      const created = [];
      for (const [index, line] of lines.slice(0, 40).entries()) {
        const clean = line.replace(/^[|`+\-\s]+/, "");
        if (!clean || !clean.includes(".")) continue;
        created.push(
          await createNode({
            label: clean.split(/[\\/]/).pop(),
            type: "file",
            status: "pending",
            filePath: clean,
            description: `Imported file reference from pasted tree: ${clean}`,
            position: { x: 120 + (index % 5) * 220, y: 140 + Math.floor(index / 5) * 150 },
          }),
        );
      }
      return created;
    },
    [createNode],
  );

  const importContextDoc = useCallback(
    async (text) => {
      const headings = text
        .split("\n")
        .filter((line) => /^#{1,3}\s+/.test(line))
        .map((line) => line.replace(/^#{1,3}\s+/, "").trim());

      const created = [];
      for (const [index, heading] of headings.slice(0, 20).entries()) {
        created.push(
          await createNode({
            label: heading,
            type: "task",
            status: /done|complete/i.test(heading) ? "done" : "pending",
            description: "Imported from pasted AI context document.",
            notes: text.slice(0, 800),
            position: { x: 180 + (index % 4) * 240, y: 180 + Math.floor(index / 4) * 160 },
          }),
        );
      }
      return created;
    },
    [createNode],
  );

  return {
    nodes,
    edges,
    loadProject,
    createNode,
    saveNode,
    deleteNode,
    connectNodes,
    deleteEdge,
    markActive,
    importFileTree,
    importContextDoc,
  };
}
