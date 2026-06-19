import { Bug, CheckCircle2, Circle, Clock, FileText, GitBranch, Lock } from "lucide-react";
import { Handle, Position } from "reactflow";
import { cn } from "../../lib/utils";

const statusMeta = {
  done: { color: "#22c55e", label: "Done", Icon: CheckCircle2 },
  in_progress: { color: "#3b82f6", label: "In Progress", Icon: Clock },
  pending: { color: "#6b7280", label: "Pending", Icon: Circle },
  blocked: { color: "#ef4444", label: "Blocked", Icon: Lock },
};

const typeMeta = {
  feature: { Icon: GitBranch, shape: "rounded-lg", width: "w-56" },
  file: { Icon: FileText, shape: "node-shape-file rounded-sm", width: "w-56" },
  task: { Icon: CheckCircle2, shape: "rounded-full", width: "w-40 aspect-square" },
  bug: { Icon: Bug, shape: "node-shape-bug", width: "w-52" },
};

export function CustomNode({ data, selected }) {
  const status = statusMeta[data.status] || statusMeta.pending;
  const type = typeMeta[data.type] || typeMeta.task;
  const Icon = type.Icon;
  const StatusIcon = status.Icon;

  return (
    <div
      className={cn(
        "group relative border bg-[#191919] px-4 py-3 text-white shadow-lg transition",
        type.shape,
        type.width,
        data.status === "in_progress" && "animate-pulseGlow",
        selected && "ring-2 ring-white/70",
      )}
      style={{ borderColor: status.color }}
    >
      <Handle className="!h-2.5 !w-2.5 !border-0" type="target" position={Position.Left} />
      <Handle className="!h-2.5 !w-2.5 !border-0" type="source" position={Position.Right} />

      <div className="flex items-start gap-3">
        <div
          className="grid h-8 w-8 shrink-0 place-items-center rounded-md"
          style={{ backgroundColor: `${status.color}22`, color: status.color }}
        >
          <Icon size={17} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="break-words text-sm font-bold leading-tight">{data.label}</div>
          {data.filePath ? (
            <div className="mt-1 truncate font-mono text-[11px] text-neutral-400">{data.filePath}</div>
          ) : null}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wide"
          style={{ backgroundColor: `${status.color}18`, color: status.color }}
        >
          <StatusIcon size={11} />
          {status.label}
        </span>
        <span className="rounded-full bg-neutral-800 px-2 py-1 text-[10px] uppercase text-neutral-300">
          {data.priority || "medium"}
        </span>
      </div>
    </div>
  );
}
