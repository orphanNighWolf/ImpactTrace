import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import "./db/index.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import edgeRoutes from "./routes/edges.js";
import exportRoutes from "./routes/export.js";
import nodeRoutes from "./routes/nodes.js";
import projectRoutes from "./routes/projects.js";
import sessionRoutes from "./routes/sessions.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (req, res) => {
  res.json({ ok: true, name: "ContextGraph API" });
});

app.use("/api/projects", projectRoutes);
app.use("/api/nodes", nodeRoutes);
app.use("/api/edges", edgeRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/export", exportRoutes);

app.use(notFound);
app.use(errorHandler);

if (process.env.NODE_ENV !== "test") {
  app.listen(port, () => {
    console.log(`ContextGraph API running on http://localhost:${port}`);
  });
}

export default app;
