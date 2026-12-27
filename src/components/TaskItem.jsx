// Parse YYYY-MM-DD as a local date to avoid timezone off-by-one bugs.
function parseLocalDate(dateString) {
  if (typeof dateString !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return null;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

function formatDueDate(date) {
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isPastDue(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
}

/**
 * Displays a single task with complete toggle, details, priority badge, and actions.
 */
function TaskItem({ task, isEditing, onToggle, onEdit, onDelete }) {
  const dueDate = task.dueDate ? parseLocalDate(task.dueDate) : null;
  const isOverdue = Boolean(dueDate && !task.completed && isPastDue(dueDate));

  return (
    <li
      className={`card task-item ${task.completed ? "task-completed" : ""} ${
        isOverdue ? "task-overdue-card" : ""
      } ${isEditing ? "task-editing" : ""}`}
    >
      <div className="task-main">
        <input
          type="checkbox"
          className="task-checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          aria-label={`Mark "${task.title}" as ${
            task.completed ? "incomplete" : "complete"
          }`}
        />

        <div className="task-content">
          <div className="task-title-row">
            <h3 className="task-title">{task.title}</h3>
            <span className={`badge badge-${task.priority}`}>
              {task.priority}
            </span>
            {isOverdue && <span className="badge badge-overdue">Overdue</span>}
          </div>

          {task.description && (
            <p className="task-description">{task.description}</p>
          )}

          {dueDate && (
            <p className={`task-due ${isOverdue ? "task-overdue" : ""}`}>
              {isOverdue ? "Overdue: " : "Due: "}
              {formatDueDate(dueDate)}
            </p>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="btn btn-secondary btn-small"
          onClick={() => onEdit(task.id)}
          aria-label={`Edit "${task.title}"`}
        >
          Edit
        </button>
        <button
          type="button"
          className="btn btn-danger btn-small"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete "${task.title}"`}
        >
          Delete
        </button>
      </div>
    </li>
  );
}

export default TaskItem;
