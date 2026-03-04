import cors from "cors";
import express from "express";

// Create a small API server for task CRUD operations.
const server = express();
const port = Number(process.env.PORT || 3000);
const bugMode = process.env.BUG_MODE === "1";

server.use(cors());
server.use(express.json());

// In-memory store used for demo simplicity (resets when server restarts).
let tasks = [];
let nextId = 1;
// Lightweight endpoint used by health checks and smoke tests.
server.get("/api/health", (_request, response) => {
  response.json({ ok: true });
});

// List all current tasks.
server.get("/api/tasks", (_request, response) => {
  response.json(tasks);
});

// Create one task, unless BUG_MODE intentionally forces failure.
server.post("/api/tasks", (request, response) => {
  if (bugMode) {
    return response
      .status(500)
      .json({ error: "Intentional demo bug: task creation broken" });
  }

  const name =
    typeof request.body?.name === "string" ? request.body.name.trim() : "";
  if (!name) {
    return response.status(400).json({ error: "Task name is required" });
  }

  const task = { id: nextId++, name };
  tasks.push(task);
  return response.status(201).json(task);
});

// Delete by id and report if anything was removed.
server.delete("/api/tasks/:id", (request, response) => {
  const id = Number(request.params.id);
  const before = tasks.length;
  tasks = tasks.filter((task) => task.id !== id);
  response.json({ deleted: tasks.length < before });
});

// Test helper endpoint: resets all mutable state before each test.
server.post("/api/reset", (_request, response) => {
  tasks = [];
  nextId = 1;
  response.json({ ok: true });
});

server.listen(port, () => {
  console.log(
    `Server listening on http://localhost:${port} (BUG_MODE=${bugMode ? "1" : "0"})`
  );
});
