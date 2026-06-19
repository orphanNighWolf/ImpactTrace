import { Wand2 } from "lucide-react";
import { useState } from "react";
import { useGraph } from "../../hooks/useGraph";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { Select, Textarea } from "../ui/input";

export function ImportModal({ open, onClose }) {
  const [mode, setMode] = useState("tree");
  const [text, setText] = useState("");
  const { importFileTree, importContextDoc } = useGraph();

  async function submit() {
    if (!text.trim()) return;
    if (mode === "tree") {
      await importFileTree(text);
    } else {
      await importContextDoc(text);
    }
    setText("");
    onClose();
  }

  return (
    <Dialog open={open} title="Import" onClose={onClose} className="max-w-3xl">
      <div className="space-y-4 p-5">
        <Select value={mode} onChange={(event) => setMode(event.target.value)}>
          <option value="tree">Codebase File Tree</option>
          <option value="context">CLAUDE.md or AI_CONTEXT.md</option>
        </Select>
        <Textarea
          className="min-h-80 font-mono"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={mode === "tree" ? "src/App.jsx" : "# Current State"}
        />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>
            <Wand2 size={16} />
            Generate Nodes
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
