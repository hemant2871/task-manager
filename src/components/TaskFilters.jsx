const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

/**
 * Controls for searching tasks and filtering by All, Active, or Completed.
 */
function TaskFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  searchInputRef,
}) {
  return (
    <section className="card filters-card" aria-label="Search and filter tasks">
      <div className="filters-row">
        <div className="search-field">
          <label htmlFor="task-search" className="sr-only">
            Search tasks
          </label>
          <input
            ref={searchInputRef}
            id="task-search"
            type="search"
            placeholder="Search tasks... (press /)"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            aria-keyshortcuts="/"
          />
        </div>

        <div className="status-tabs" role="group" aria-label="Filter by status">
          {STATUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`tab-btn ${
                statusFilter === option.value ? "tab-btn-active" : ""
              }`}
              onClick={() => onStatusChange(option.value)}
              aria-pressed={statusFilter === option.value}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TaskFilters;
