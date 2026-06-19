import { Save, Star, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { apiClient } from "../../api/client";
import { useGraph } from "../../hooks/useGraph";
import { useGraphStore } from "../../store/graphStore";
import { Button } from "../ui/button";
import { Input, Select, Textarea } from "../ui/input";

export function NodeSidebar() {
  const { nodes, edges, selectedNodeId, activeNodeId, closeSidebar } = useGraphStore();
  const { saveNode, deleteNode, markActive } = useGraph();
  const selectedNode = nodes.find((node) => node.id === selectedNodeId);
  const [draft, setDraft] = useState(selectedNode || null);

  useEffect(() => {
    setDraft(selectedNode || null);
  }, [selectedNode]);

  const connectedNodes = useMemo(() => {
    if (!selectedNode) return [];
    const ids = new Set();
    edges.forEach((edge) => {
      if (edge.source === selectedNode.id) ids.add(edge.target);
      if (edge.target === selectedNode.id) ids.add(edge.source);
    });
    return nodes.filter((node) => ids.has(node.id));
  }, [edges, nodes, selectedNode]);

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s" && draft) {
        event.preventDefault();
        saveNode(draft.id, draft);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [draft, saveNode]);

  if (!draft) return null;

  const update = (field, value) => setDraft((current) => ({ ...current, [field]: value }));

  return (
    <aside className="fixed right-0 top-16 z-30 h-[calc(100vh-64px)] w-[390px] animate-slideIn border-l border-border bg-surface shadow-2xl">
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <div>
          <div className="text-sm font-bold">Node Details</div>
          <div className="font-mono text-xs text-neutral-500">{draft.id.slice(0, 8)}</div>
        </div>
        <Button variant="ghost" size="icon" onClick={closeSidebar} aria-label="Close sidebar">
          <X size={18} />
        </Button>
      </div>

      <div className="space-y-4 overflow-y-auto p-4 pb-28">
        <label className="block space-y-2 text-xs font-semibold uppercase text-neutral-400">
          Label
          <Input value={draft.label} onChange={(event) => update("label", event.target.value)} />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-2 text-xs font-semibold uppercase text-neutral-400">
            Type
            <Select value={draft.type} onChange={(event) => update("type", event.target.value)}>
              <option value="feature">Feature</option>
              <option value="file">File</option>
              <option value="task">Task</option>
              <option value="bug">Bug</option>
            </Select>
          </label>
          <label className="block space-y-2 text-xs font-semibold uppercase text-neutral-400">
            Status
            <Select value={draft.status} onChange={(event) => update("status", event.target.value)}>
              <option value="done">Done</option>
              <option value="in_progress">In Progress</option>
              <option value="pending">Pending</option>
              <option value="blocked">Blocked</option>
            </Select>
          </label>
        </div>

        <label className="block space-y-2 text-xs font-semibold uppercase text-neutral-400">
          File Path
          <Input
            className="font-mono"
            value={draft.filePath}
            onChange={(event) => update("filePath", event.target.value)}
            placeholder="src/components/Auth.jsx"
          />
        </label>

        <label className="block space-y-2 text-xs font-semibold uppercase text-neutral-400">
          Priority
          <Select value={draft.priority} onChange={(event) => update("priority", event.target.value)}>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>
        </label>

        <label className="block space-y-2 text-xs font-semibold uppercase text-neutral-400">
          Description
          <Textarea value={draft.description} onChange={(event) => update("description", event.target.value)} />
        </label>

        <label className="block space-y-2 text-xs font-semibold uppercase text-neutral-400">
          Notes
          <Textarea value={draft.notes} onChange={(event) => update("notes", event.target.value)} />
        </label>

        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase text-neutral-400">Connected Nodes</h3>
          <div className="space-y-2">
            {connectedNodes.length ? (
              connectedNodes.map((node) => (
                <div key={node.id} className="rounded-md border border-border bg-[#141414] p-3">
                  <div className="text-sm font-semibold">{node.label}</div>
                  <div className="font-mono text-xs text-neutral-500">{node.filePath || node.type}</div>
                </div>
              ))
            ) : (
              <div className="rounded-md border border-dashed border-border p-3 text-sm text-neutral-500">
                No connected nodes yet.
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="absolute bottom-0 left-0 right-0 grid grid-cols-2 gap-2 border-t border-border bg-surface p-4">
        <Button variant="secondary" onClick={() => saveNode(draft.id, draft)}>
          <Save size={16} />
          Save
        </Button>
        <Button
          variant={activeNodeId === draft.id ? "default" : "secondary"}
          onClick={async () => {
            markActive(draft.id);
            await apiClient.logSession({
              projectId: draft.projectId,
              activeNode: draft.id,
              platform: "codex",
              summary: `Marked ${draft.label} as the active working node.`,
            });
          }}
        >
          <Star size={16} />
          Active
        </Button>
        <Button
          className="col-span-1"
          variant="secondary"
          onClick={async () => {
            const summary = window.prompt("What changed in this session?");
            if (summary) {
              await apiClient.logSession({
                projectId: draft.projectId,
                activeNode: draft.id,
                platform: "codex",
                summary,
              });
            }
          }}
        >
          Log Session
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            if (window.confirm(`Delete ${draft.label}?`)) deleteNode(draft.id);
          }}
        >
          <Trash2 size={16} />
          Delete
        </Button>
      </div>
    </aside>
  );
}
