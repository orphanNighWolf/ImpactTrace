import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001/api",
});

const textApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001/api",
  responseType: "text",
});

export const apiClient = {
  listProjects: () => api.get("/projects").then((res) => res.data),
  createProject: (payload) => api.post("/projects", payload).then((res) => res.data),
  getProject: (id) => api.get(`/projects/${id}`).then((res) => res.data),
  updateProject: (id, payload) => api.put(`/projects/${id}`, payload).then((res) => res.data),
  deleteProject: (id) => api.delete(`/projects/${id}`).then((res) => res.data),

  createNode: (payload) => api.post("/nodes", payload).then((res) => res.data),
  updateNode: (id, payload) => api.put(`/nodes/${id}`, payload).then((res) => res.data),
  deleteNode: (id) => api.delete(`/nodes/${id}`).then((res) => res.data),

  createEdge: (payload) => api.post("/edges", payload).then((res) => res.data),
  deleteEdge: (id) => api.delete(`/edges/${id}`).then((res) => res.data),

  logSession: (payload) => api.post("/sessions", payload).then((res) => res.data),
  listSessions: (projectId) => api.get(`/sessions/${projectId}`).then((res) => res.data),
  endSession: (projectId, payload) =>
    api.post(`/export/${projectId}/session-end`, payload).then((res) => res.data),

  exportContext: (projectId, mode = "full", platform = "other") => {
    const suffix = mode === "full" ? "" : `/${mode}`;
    return textApi.get(`/export/${projectId}${suffix}?platform=${platform}`).then((res) => res.data);
  },
};

export function exportUrl(projectId, mode = "full", platform = "other") {
  const base = import.meta.env.VITE_API_URL || "http://localhost:3001/api";
  const suffix = mode === "full" ? "" : `/${mode}`;
  return `${base}/export/${projectId}${suffix}?platform=${platform}`;
}
