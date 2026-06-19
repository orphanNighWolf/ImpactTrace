import { ChevronDown, LayoutDashboard } from "lucide-react";
import { useGraph } from "../../hooks/useGraph";
import { useProjectStore } from "../../store/projectStore";
import { Button } from "../ui/button";

export function ProjectSwitcher() {
  const { projects, currentProject, showDashboard } = useProjectStore();
  const { loadProject } = useGraph();

  return (
    <div className="flex items-center gap-2">
      <Button variant="ghost" size="icon" onClick={showDashboard} aria-label="Dashboard">
        <LayoutDashboard size={18} />
      </Button>
      <div className="relative">
        <select
          className="h-10 min-w-56 appearance-none rounded-md border border-border bg-[#121212] py-0 pl-3 pr-9 text-sm font-semibold text-white outline-none"
          value={currentProject?.id || ""}
          onChange={(event) => event.target.value && loadProject(event.target.value)}
        >
          <option value="" disabled>
            Select project
          </option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
      </div>
    </div>
  );
}
