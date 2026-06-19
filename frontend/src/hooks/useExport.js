import { useState } from "react";
import { apiClient, exportUrl } from "../api/client";

export function useExport(projectId) {
  const [content, setContent] = useState("");
  const [mode, setMode] = useState("full");
  const [platform, setPlatform] = useState("codex");

  async function loadExport(nextMode = mode, nextPlatform = platform) {
    if (!projectId) return "";
    const text = await apiClient.exportContext(projectId, nextMode, nextPlatform);
    setContent(text);
    return text;
  }

  return {
    content,
    mode,
    platform,
    setMode,
    setPlatform,
    loadExport,
    shareUrl: projectId ? exportUrl(projectId, mode, platform) : "",
  };
}
