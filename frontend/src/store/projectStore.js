import { create } from "zustand";

export const useProjectStore = create((set) => ({
  projects: [],
  currentProject: null,
  dashboardOpen: true,
  setProjects: (projects) => set({ projects }),
  setCurrentProject: (project) => set({ currentProject: project, dashboardOpen: !project }),
  updateCurrentProject: (patch) =>
    set((state) => ({
      currentProject: state.currentProject ? { ...state.currentProject, ...patch } : null,
      projects: state.projects.map((project) =>
        project.id === state.currentProject?.id ? { ...project, ...patch } : project,
      ),
    })),
  showDashboard: () => set({ currentProject: null, dashboardOpen: true }),
}));
