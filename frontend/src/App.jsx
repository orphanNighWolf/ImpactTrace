import { useCallback, useEffect, useState } from "react";
import { apiClient } from "./api/client";
import { GraphCanvas } from "./components/graph/GraphCanvas";
import { NodeSidebar } from "./components/graph/NodeSidebar";
import { ProjectDashboard } from "./components/panels/ProjectDashboard";
import { TopBar } from "./components/panels/TopBar";
import { useGraphStore } from "./store/graphStore";
import { useProjectStore } from "./store/projectStore";

export default function App() {
  const { currentProject, dashboardOpen, setProjects } = useProjectStore();
  const { closeSidebar } = useGraphStore();
  const [error, setError] = useState("");

  const refreshProjects = useCallback(async () => {
    try {
      const projects = await apiClient.listProjects();
      setProjects(projects);
      setError("");
      return projects;
    } catch (requestError) {
      setError(requestError.message || "Could not reach ContextGraph API");
      return [];
    }
  }, [setProjects]);

  useEffect(() => {
    refreshProjects();
  }, [refreshProjects]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        closeSidebar();
        window.dispatchEvent(new Event("contextgraph:close-panels"));
      }
      if (!currentProject) return;
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.key.toLowerCase() === "n") {
        window.dispatchEvent(new Event("contextgraph:new-node"));
      }
      if (event.key.toLowerCase() === "e") {
        window.dispatchEvent(new Event("contextgraph:export"));
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeSidebar, currentProject]);

  if (dashboardOpen || !currentProject) {
    return (
      <>
        {error ? <div className="border-b border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div> : null}
        <ProjectDashboard refreshProjects={refreshProjects} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background text-white">
      {error ? <div className="border-b border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div> : null}
      <TopBar refreshProjects={refreshProjects} />
      <GraphCanvas />
      <NodeSidebar />
    </div>
  );
}
