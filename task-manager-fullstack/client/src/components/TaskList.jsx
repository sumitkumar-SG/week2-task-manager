const STATUSES = ["todo", "in_progress", "done"];

function formatDue(dueDate) {
  if (!dueDate) return null;
  return new Date(dueDate).toLocaleDateString();
}

/**
 * Renders the task list. Status is editable inline (a change triggers a PUT via
 * onUpdate); the delete button removes the task via onDelete.
 */
export default function TaskList({ tasks, onUpdate, onDelete }) {
  if (tasks.length === 0) {
    return <p className="empty-state">No tasks yet. Add your first one above.</p>;
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task.id} className={`task-item status-${task.status}`}>
          <div className="task-main">
            <span className="task-title">{task.title}</span>
            <span className={`badge priority-${task.priority}`}>{task.priority}</span>
            {task.dueDate && <span className="task-due">due {formatDue(task.dueDate)}</span>}
          </div>
          <div className="task-actions">
            <select
              value={task.status}
              onChange={(e) => onUpdate(task, { status: e.target.value })}
              aria-label="Status"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
            <button
              className="delete-btn"
              onClick={() => onDelete(task.id)}
              title="Delete task"
              aria-label="Delete task"
            >
              ✕
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
