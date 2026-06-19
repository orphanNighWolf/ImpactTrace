import { FolderKanban, Plus } from "lucide-react";
import { apiClient } from "../../api/client";
import { useGraph } from "../../hooks/useGraph";
import { formatDate } from "../../lib/utils";
import { useProjectStore } from "../../store/projectStore";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";

export function ProjectDashboard({ refreshProjects }) {
  const { projects } = useProjectStore();
  const { loadProject } = useGraph();

  async function createProject() {
    const created = await apiClient.createProject({
      name: "New Project",
      description: "",
      techStack: ["React", "Node"],
      goal: "Capture AI coding context.",
    });
    await refreshProjects();
    await loadProject(created.id);
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-8 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-normal">ContextGraph</h1>
            <div className="mt-2 text-sm text-neutral-400">
              {projects.length} projects ·{" "}
              {projects.reduce((sum, project) => sum + (project.counts?.done || 0), 0)} done ·{" "}
              {projects.reduce((sum, project) => sum + (project.counts?.in_progress || 0), 0)} in progress ·{" "}
              {projects.reduce((sum, project) => sum + (project.counts?.pending || 0), 0)} pending
            </div>
          </div>
          <Button onClick={createProject}>
            <Plus size={16} />
            New Project
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {projects.map((project) => {
            const total = project.nodeCount || 0;
            const done = project.counts?.done || 0;
            const progress = total ? Math.round((done / total) * 100) : 0;

            return (
              <button
                key={project.id}
                className="rounded-lg border border-border bg-surface p-5 text-left transition hover:border-neutral-500 hover:bg-[#202020]"
                onClick={() => loadProject(project.id)}
              >
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-lg font-bold">{project.name}</div>
                    <div className="mt-1 max-h-10 overflow-hidden text-sm text-neutral-400">{project.goal || project.description}</div>
                  </div>
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-neutral-800 text-neutral-200">
                    <FolderKanban size={18} />
                  </div>
                </div>

                <Progress value={progress} />

                <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                  <div className="rounded bg-[#22c55e]/10 px-2 py-2 text-xs text-green-300">{done} done</div>
                  <div className="rounded bg-[#3b82f6]/10 px-2 py-2 text-xs text-blue-300">
                    {project.counts?.in_progress || 0} active
                  </div>
                  <div className="rounded bg-neutral-800 px-2 py-2 text-xs text-neutral-300">
                    {project.counts?.pending || 0} pending
                  </div>
                  <div className="rounded bg-[#ef4444]/10 px-2 py-2 text-xs text-red-300">
                    {project.counts?.blocked || 0} blocked
                  </div>
                </div>

                <div className="mt-4 font-mono text-xs text-neutral-500">{formatDate(project.lastSessionAt)}</div>
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
}
