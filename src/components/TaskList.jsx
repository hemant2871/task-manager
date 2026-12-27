import TaskItem from "./TaskItem";

/**
 * Renders the list of visible tasks, or a helpful empty state with a next action.
 */
function TaskList({
  tasks,
  totalTasks,
  searchQuery,
  statusFilter,
  editingTaskId,
  onToggle,
  onEdit,
  onDelete,
  onResetFilters,
  onFocusNewTask,
}) {
  if (totalTasks === 0) {
    return (
      <div className="card empty-state">
        <svg
          className="empty-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="4" y="3" width="16" height="18" rx="3" />
          <path d="M8 9h8M8 13h8M8 17h5" />
        </svg>
        <h2 className="empty-title">No tasks yet</h2>
        <p className="empty-subtitle">
          Add your first task above with a priority and optional due date to
          keep track of what matters.
        </p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onFocusNewTask}
        >
          Add your first task
        </button>
      </div>
    );
  }

  if (tasks.length === 0) {
    const trimmedSearch = searchQuery.trim();
    const filterNote = trimmedSearch
      ? statusFilter === "all"
        ? `No tasks match "${trimmedSearch}".`
        : `No ${statusFilter} tasks match "${trimmedSearch}".`
      : `You have no ${statusFilter} tasks right now.`;

    return (
      <div className="card empty-state">
        <svg
          className="empty-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <h2 className="empty-title">No matching tasks</h2>
        <p className="empty-subtitle">{filterNote}</p>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onResetFilters}
        >
          Reset search &amp; filter
        </button>
      </div>
    );
  }

  return (
    <ul className="task-list" aria-label="Tasks">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          isEditing={task.id === editingTaskId}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

export default TaskList;
