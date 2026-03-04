import { useEffect, useState } from "react";

// Frontend talks directly to the Express API during local dev and E2E tests.
const API_BASE = "http://localhost:3000/api";

export default function MiniTodo() {
  const [tasks, setTasks] = useState([]);
  const [taskName, setTaskName] = useState("");
  const [status, setStatus] = useState("");

  // Centralized reload used after create/delete.
  async function loadTasks() {
    const response = await fetch(`${API_BASE}/tasks`);
    const data = await response.json();
    setTasks(data);
  }

  useEffect(() => {
    loadTasks().catch(() => {
      setStatus("Failed to load tasks");
    });
  }, []);

  // Submit handler for creating a task.
  async function handleSave(event) {
    event.preventDefault();
    setStatus("");

    try {
      const response = await fetch(`${API_BASE}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: taskName }),
      });
      const data = await response.json();

      if (!response.ok) {
        setStatus(data.error || "Failed to save task");
        return;
      }

      setTaskName("");
      setStatus("Saved!");
      await loadTasks();
    } catch (error) {
      setStatus("Failed to save task");
    }
  }

  // Delete one task and refresh list.
  async function handleDelete(id) {
    setStatus("");
    try {
      await fetch(`${API_BASE}/tasks/${id}`, { method: "DELETE" });
      await loadTasks();
    } catch (error) {
      setStatus("Failed to delete task");
    }
  }

  return (
    <div
      style={{ maxWidth: 480, margin: "2rem auto", fontFamily: "sans-serif" }}
    >
      <h1>Playwright E2E Demo</h1>

      <form onSubmit={handleSave}>
        <label htmlFor="taskName">Task Name</label>
        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
          <input
            id="taskName"
            value={taskName}
            onChange={(event) => setTaskName(event.target.value)}
          />
          <button type="submit">Save</button>
        </div>
      </form>

      <p role="status">{status}</p>

      <ul aria-label="Task List">
        {tasks.map((task) => (
          <li key={task.id} style={{ marginBottom: "0.5rem" }}>
            <span>{task.name}</span>{" "}
            <button
              onClick={() => handleDelete(task.id)}
              aria-label={`Delete ${task.name}`}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      <div>
        <p id="currentDate">{new Date().toLocaleDateString()}</p>
      </div>
    </div>
  );
}
