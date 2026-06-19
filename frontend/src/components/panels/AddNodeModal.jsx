import { Plus } from "lucide-react";
import { useState } from "react";
import { useGraph } from "../../hooks/useGraph";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { Input, Select, Textarea } from "../ui/input";

const initialState = {
  label: "",
  type: "task",
  status: "pending",
  description: "",
  notes: "",
  filePath: "",
  priority: "medium",
};

export function AddNodeModal({ open, onClose, position }) {
  const [draft, setDraft] = useState(initialState);
  const { createNode } = useGraph();

  const update = (field, value) => setDraft((current) => ({ ...current, [field]: value }));

  async function submit(event) {
    event.preventDefault();
    await createNode({ ...draft, label: draft.label || "New Node", position });
    setDraft(initialState);
    onClose();
  }

  return (
    <Dialog open={open} title="Add Node" onClose={onClose} className="max-w-2xl">
      <form className="space-y-4 p-5" onSubmit={submit}>
        <Input value={draft.label} onChange={(event) => update("label", event.target.value)} placeholder="Node label" autoFocus />
        <div className="grid grid-cols-3 gap-3">
          <Select value={draft.type} onChange={(event) => update("type", event.target.value)}>
            <option value="feature">Feature</option>
            <option value="file">File</option>
            <option value="task">Task</option>
            <option value="bug">Bug</option>
          </Select>
          <Select value={draft.status} onChange={(event) => update("status", event.target.value)}>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
            <option value="blocked">Blocked</option>
          </Select>
          <Select value={draft.priority} onChange={(event) => update("priority", event.target.value)}>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>
        </div>
        <Input
          className="font-mono"
          value={draft.filePath}
          onChange={(event) => update("filePath", event.target.value)}
          placeholder="src/components/Feature.jsx"
        />
        <Textarea value={draft.description} onChange={(event) => update("description", event.target.value)} placeholder="Description" />
        <Textarea value={draft.notes} onChange={(event) => update("notes", event.target.value)} placeholder="AI notes and next steps" />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            <Plus size={16} />
            Create
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
