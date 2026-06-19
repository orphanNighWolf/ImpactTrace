import { Check, Clipboard, Download, Link } from "lucide-react";
import { useEffect, useState } from "react";
import { useExport } from "../../hooks/useExport";
import { downloadText } from "../../lib/utils";
import { Button } from "../ui/button";
import { Dialog } from "../ui/dialog";
import { Select } from "../ui/input";

const tabs = [
  { id: "full", label: "Full Context" },
  { id: "active", label: "Active Only" },
  { id: "handoff", label: "Smart Handoff" },
];

export function ExportModal({ open, onClose, project }) {
  const { content, mode, platform, setMode, setPlatform, loadExport, shareUrl } = useExport(project?.id);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open && project?.id) loadExport(mode, platform);
  }, [open, project?.id, mode, platform]);

  async function copy(value) {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <Dialog open={open} title="Export Context" onClose={onClose} className="max-w-5xl">
      <div className="flex h-[72vh] flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
          <div className="flex gap-1 rounded-md bg-[#121212] p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                className={`rounded px-3 py-2 text-sm font-semibold transition ${
                  mode === tab.id ? "bg-white text-black" : "text-neutral-300 hover:bg-neutral-800"
                }`}
                onClick={() => {
                  setMode(tab.id);
                  loadExport(tab.id, platform);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Select
              className="w-40"
              value={platform}
              onChange={(event) => {
                setPlatform(event.target.value);
                loadExport(mode, event.target.value);
              }}
            >
              <option value="claude">Claude</option>
              <option value="codex">Codex</option>
              <option value="antigravity">Antigravity</option>
              <option value="other">Other</option>
            </Select>
            <Button variant="secondary" onClick={() => copy(content)}>
              {copied ? <Check size={16} /> : <Clipboard size={16} />}
              Copy
            </Button>
            <Button variant="secondary" onClick={() => copy(shareUrl)}>
              <Link size={16} />
              Link
            </Button>
            <Button
              onClick={() => downloadText(`${project.name.replace(/\s+/g, "-").toLowerCase()}-${mode}.md`, content)}
            >
              <Download size={16} />
              Download
            </Button>
          </div>
        </div>
        <pre className="m-0 flex-1 overflow-auto whitespace-pre-wrap bg-[#101010] p-5 font-mono text-sm leading-6 text-neutral-200">
          {content}
        </pre>
      </div>
    </Dialog>
  );
}
