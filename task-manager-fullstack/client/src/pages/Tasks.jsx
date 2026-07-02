import { useState, useEffect, useCallback } from "react";

import { apiFetch } from "../api/client.js";
import { useAuth } from "../auth/AuthContext.jsx";
import TaskForm from "../components/TaskForm.jsx";
import TaskList from "../components/TaskList.jsx";

const PAGE_SIZE = 20;

export default function Tasks() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ offset: 0, hasMore: false });
  const [error, setError] = useState("");

  const load = useCallback(async (offset = 0) => {
    setError("");
    try {
      const data = await apiFetch(`/api/tasks?limit=${PAGE_SIZE}&offset=${offset}`);
      setTasks((prev) => (offset === 0 ? data.items : [...prev, ...data.items]));
      setPagination({ offset, hasMore: data.pagination.hasMore });
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load(0);
  }, [load]);

  async function addTask(fields) {
    const created = await apiFetch("/api/tasks", { method: "POST", body: fields });
    setTasks((prev) => [created, ...prev]);
  }

  // PUT replaces the whole task, so merge the change onto the existing fields.
  async function updateTask(task, changes) {
    const body = {
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate,
      ...changes,
    };
    const updated = await apiFetch(`/api/tasks/${task.id}`, { method: "PUT", body });
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }

  async function deleteTask(id) {
    await apiFetch(`/api/tasks/${id}`, { method: "DELETE" });
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>My Tasks</h1>
        <div className="user-box">
          <span>{user?.email}</span>
          <button className="link-btn" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      {error && <p className="form-error">{error}</p>}

      <TaskForm onAdd={addTask} />
      <TaskList tasks={tasks} onUpdate={updateTask} onDelete={deleteTask} />

      {pagination.hasMore && (
        <button className="load-more" onClick={() => load(pagination.offset + PAGE_SIZE)}>
          Load more
        </button>
      )}
    </div>
  );
}
