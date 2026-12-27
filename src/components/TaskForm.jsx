import { useEffect, useState } from "react";

const EMPTY_FORM = {
  title: "",
  description: "",
  priority: "medium",
  dueDate: "",
};

function getInitialFormData(editingTask) {
  if (!editingTask) return EMPTY_FORM;

  return {
    title: editingTask.title,
    description: editingTask.description || "",
    priority: editingTask.priority,
    dueDate: editingTask.dueDate || "",
  };
}

/**
 * Reusable form component used for both adding a new task and editing an existing one.
 * Pass a changing `key` prop from the parent so it resets cleanly when switching tasks.
 */
function TaskForm({ editingTask, onSave, onCancel, titleInputRef }) {
  const [formData, setFormData] = useState(() =>
    getInitialFormData(editingTask)
  );
  const [error, setError] = useState("");

  const isEditing = Boolean(editingTask);

  // Focus the title field when the user enters edit mode.
  useEffect(() => {
    if (isEditing) {
      titleInputRef.current?.focus();
    }
  }, [isEditing, titleInputRef]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "title" && value.trim() !== "") {
      setError("");
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedTitle = formData.title.trim();
    if (!trimmedTitle) {
      setError("Please enter a task title.");
      titleInputRef.current?.focus();
      return;
    }

    onSave({
      title: trimmedTitle,
      description: formData.description.trim(),
      priority: formData.priority,
      dueDate: formData.dueDate,
    });

    // Clear the form after adding a new task.
    if (!isEditing) {
      setFormData(EMPTY_FORM);
    }
    setError("");
  }

  return (
    <form
      className={`card task-form ${isEditing ? "task-form-editing" : ""}`}
      onSubmit={handleSubmit}
      aria-label={isEditing ? "Edit task form" : "Add task form"}
      noValidate
    >
      <div className="form-header">
        <h2>{isEditing ? "Edit Task" : "Add a New Task"}</h2>
      </div>

      <div className="form-field">
        <label htmlFor="task-title">
          Title <span className="required">*</span>
        </label>
        <input
          ref={titleInputRef}
          id="task-title"
          name="title"
          type="text"
          placeholder="e.g., Prepare React interview notes"
          value={formData.title}
          onChange={handleChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "task-title-error" : undefined}
        />
        {error && (
          <p id="task-title-error" className="field-error" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="task-description">Description (optional)</label>
        <textarea
          id="task-description"
          name="description"
          rows="2"
          placeholder="Add extra details or notes..."
          value={formData.description}
          onChange={handleChange}
        />
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="task-due-date">Due Date (optional)</label>
          <input
            id="task-due-date"
            name="dueDate"
            type="date"
            value={formData.dueDate}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {isEditing ? "Save Changes" : "Add Task"}
        </button>
        {isEditing && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default TaskForm;
