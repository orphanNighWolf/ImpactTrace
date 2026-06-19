import { Download, FilePlus2, Import, Plus, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { apiClient } from "../../api/client";
import { useGraph } from "../../hooks/useGraph";
import { useGraphStore } from "../../store/graphStore";
import { useProjectStore } from "../../store/projectStore";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { AddNodeModal } from "./AddNodeModal";
import { ExportModal } from "./ExportModal";
import { ImportModal } from "./ImportModal";
import { ProjectSwitcher } from "./ProjectSwitcher";

export function TopBar({ refreshProjects }) {
  const { currentProject, setCurrentProject, updateCurrentProject } = useProjectStore();
  const { activeNodeId } = useGraphStore();
  const { loadProject } = useGraph();
  const [name, setName] = useState(currentProject?.name || "");
  const [exportOpen, setExportOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  useEffect(() => {
    setName(currentProject?.name || "");
  }, [currentProject?.id, currentProject?.name]);

  useEffect(() => {
    function openNode() {
      setAddOpen(true);
    }
    function openExport() {
      setExportOpen(true);
    }
    function closePanels() {
      setAddOpen(false);
      setExportOpen(false);
      setImportOpen(false);
    }

    window.addEventListener("contextgraph:new-node", openNode);
    window.addEventListener("contextgraph:export", openExport);
    window.addEventListener("contextgraph:close-panels", closePanels);
    return () => {
      window.removeEventListener("contextgraph:new-node", openNode);
      window.removeEventListener("contextgraph:export", openExport);
      window.removeEventListener("contextgraph:close-panels", closePanels);
    };
  }, []);

  if (!currentProject) return null;

  async function saveProjectName() {
    const updated = await apiClient.updateProject(currentProject.id, { name });
    updateCurrentProject(updated);
    refreshProjects();
  }

  async function createProject() {
    const created = await apiClient.createProject({
      name: "New Project",
      techStack: ["React", "Node"],
      goal: "Capture AI coding context.",
    });
    await refreshProjects();
    await loadProject(created.id);
    setCurrentProject(created);
  }

  async function endSession() {
    const summary = window.prompt("Session summary");
    if (!summary) return;
    await apiClient.endSession(currentProject.id, {
      platform: "codex",
      summary,
      activeNode: activeNodeId,
    });
    await refreshProjects();
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-4">
      <div className="flex items-center gap-3">
        <ProjectSwitcher />
        <div className="h-7 w-px bg-border" />
        <Input
          className="h-10 w-80 border-transparent bg-transparent px-2 text-lg font-bold hover:border-border focus:border-border"
          value={name}
          onChange={(event) => setName(event.target.value)}
          onBlur={saveProjectName}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
        />
        <Button variant="ghost" size="icon" onClick={saveProjectName} aria-label="Save project name">
          <Save size={18} />
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="secondary" onClick={createProject}>
          <FilePlus2 size={16} />
          New Project
        </Button>
        <Button variant="secondary" onClick={() => setAddOpen(true)}>
          <Plus size={16} />
          New Node
        </Button>
        <Button variant="secondary" onClick={() => setImportOpen(true)}>
          <Import size={16} />
          Import
        </Button>
        <Button variant="secondary" onClick={() => setExportOpen(true)}>
          <Download size={16} />
          Export Context
        </Button>
        <Button onClick={endSession}>End Session</Button>
      </div>

      <AddNodeModal open={addOpen} position={{ x: 220, y: 220 }} onClose={() => setAddOpen(false)} />
      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} project={currentProject} />
      <ImportModal open={importOpen} onClose={() => setImportOpen(false)} />
    </header>
  );
}
