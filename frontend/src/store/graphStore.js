import { create } from "zustand";

export const useGraphStore = create((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  activeNodeId: null,
  setGraph: ({ nodes = [], edges = [] }) =>
    set({
      nodes,
      edges,
      selectedNodeId: null,
      activeNodeId:
        nodes.find((node) => node.status === "in_progress")?.id || nodes[0]?.id || null,
    }),
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  addNode: (node) => set((state) => ({ nodes: [...state.nodes, node] })),
  updateNode: (id, patch) =>
    set((state) => ({
      nodes: state.nodes.map((node) => (node.id === id ? { ...node, ...patch } : node)),
    })),
  removeNode: (id) =>
    set((state) => ({
      nodes: state.nodes.filter((node) => node.id !== id),
      edges: state.edges.filter((edge) => edge.source !== id && edge.target !== id),
      selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
    })),
  addEdge: (edge) => set((state) => ({ edges: [...state.edges, edge] })),
  removeEdge: (id) => set((state) => ({ edges: state.edges.filter((edge) => edge.id !== id) })),
  selectNode: (id) => set({ selectedNodeId: id }),
  closeSidebar: () => set({ selectedNodeId: null }),
  markActive: (id) => set({ activeNodeId: id }),
  selectedNode: () => get().nodes.find((node) => node.id === get().selectedNodeId) || null,
}));
