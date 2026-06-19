import { MiniMap } from "reactflow";

const statusColors = {
  done: "#22c55e",
  in_progress: "#3b82f6",
  pending: "#6b7280",
  blocked: "#ef4444",
};

export function MiniMapPanel() {
  return (
    <MiniMap
      pannable
      zoomable
      className="!bottom-5 !right-5 !h-36 !w-56 !rounded-lg !border !border-border !bg-surface"
      nodeColor={(node) => statusColors[node.data.status] || "#6b7280"}
      maskColor="rgba(15, 15, 15, 0.72)"
    />
  );
}
