import { useCallback, useEffect, useRef, useState } from "react";
import { useLocalStorage } from "./hooks/useLocalStorage";
import ThemeToggle from "./components/ThemeToggle";
import TaskForm from "./components/TaskForm";
import RemainingCount from "./components/RemainingCount";
import TaskFilters from "./components/TaskFilters";
import UndoBanner from "./components/UndoBanner";
import TaskList from "./components/TaskList";
import "./App.css";

const TASKS_STORAGE_KEY = "task_manager_tasks";
const THEME_STORAGE_KEY = "task_manager_theme";
const UNDO_TIMEOUT_MS = 6000;

function createTaskId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function isValidDueDate(value) {
  if (value === undefined || value === "") return true;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

// Makes sure data loaded from localStorage actually matches our task shape.
function isValidTaskList(data) {
  if (!Array.isArray(data)) return false;

  return data.every(
    (item) =>
      item &&
      typeof item === "object" &&
      typeof item.id === "string" &&
      item.id.trim() !== "" &&
      typeof item.title === "string" &&
      item.title.trim() !== "" &&
      typeof item.completed === "boolean" &&
      ["low", "medium", "high"].includes(item.priority) &&
      (item.description === undefined || typeof item.description === "string") &&
      isValidDueDate(item.dueDate)
  );
}

function isValidTheme(value) {
  return value === "light" || value === "dark";
}

function getDefaultTheme() {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}

const DEFAULT_THEME = getDefaultTheme();

function App() {
  const [tasks, setTasks, storageError, clearStorageError] = useLocalStorage(
    TASKS_STORAGE_KEY,
    [],
    isValidTaskList
  );
  const [theme, setTheme] = useLocalStorage(
    THEME_STORAGE_KEY,
    DEFAULT_THEME,
    isValidTheme
  );
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [lastDeleted, setLastDeleted] = useState(null);

  const undoTimerRef = useRef(null);
  const titleInputRef = useRef(null);
  const searchInputRef = useRef(null);

  const clearUndoState = useCallback(() => {
    clearTimeout(undoTimerRef.current);
    undoTimerRef.current = null;
    setLastDeleted(null);
  }, []);

  // Apply the selected theme to <html> so all CSS variables update together.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Clean up the undo timer if the app unmounts.
  useEffect(() => {
    return () => clearTimeout(undoTimerRef.current);
  }, []);

  // Keyboard shortcuts: "/" focuses search, "Escape" cancels edit or hides undo banner.
  useEffect(() => {
    function handleKeyDown(event) {
      const target = event.target;
      const isTypingField =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (
        event.key === "/" &&
        !isTypingField &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (event.key === "Escape") {
        // Let Escape clear a non-empty search box natively before dismissing banners.
        if (
          target instanceof HTMLInputElement &&
          target.type === "search" &&
          target.value !== ""
        ) {
          return;
        }

        if (editingTaskId !== null) {
          setEditingTaskId(null);
        } else if (lastDeleted !== null) {
          clearUndoState();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [editingTaskId, lastDeleted, clearUndoState]);

  // Derived values calculated directly from state (no duplicate state needed).
  const editingTask = tasks.find((task) => task.id === editingTaskId) || null;
  const remainingCount = tasks.filter((task) => !task.completed).length;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleTasks = tasks.filter((task) => {
    if (statusFilter === "active" && task.completed) return false;
    if (statusFilter === "completed" && !task.completed) return false;

    if (normalizedQuery) {
      const matchesTitle = task.title.toLowerCase().includes(normalizedQuery);
      const matchesDescription = (task.description || "")
        .toLowerCase()
        .includes(normalizedQuery);
      return matchesTitle || matchesDescription;
    }

    return true;
  });

  function handleToggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  function handleSaveTask(taskData) {
    const cleanTitle = taskData.title.trim();
    if (!cleanTitle) return; // Extra safety guard against empty tasks.

    const sanitizedTask = {
      title: cleanTitle,
      description: taskData.description.trim(),
      priority: taskData.priority,
      dueDate: taskData.dueDate,
    };

    if (editingTaskId) {
      setTasks((prev) =>
        prev.map((task) =>
          task.id === editingTaskId ? { ...task, ...sanitizedTask } : task
        )
      );
      setEditingTaskId(null);
    } else {
      const newTask = {
        id: createTaskId(),
        ...sanitizedTask,
        completed: false,
      };
      setTasks((prev) => [newTask, ...prev]);
    }
  }

  function handleToggleTask(id) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function handleEditTask(id) {
    setEditingTaskId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleCancelEdit() {
    setEditingTaskId(null);
  }

  function handleDeleteTask(id) {
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) return;

    const deletedTask = tasks[index];
    setTasks((prev) => prev.filter((task) => task.id !== id));

    if (editingTaskId === id) {
      setEditingTaskId(null);
    }

    clearTimeout(undoTimerRef.current);
    setLastDeleted({ task: deletedTask, index });
    undoTimerRef.current = setTimeout(() => {
      setLastDeleted(null);
      undoTimerRef.current = null;
    }, UNDO_TIMEOUT_MS);
  }

  function handleUndoDelete() {
    if (!lastDeleted) return;

    const { task, index } = lastDeleted;
    clearUndoState();

    setTasks((prev) => {
      if (prev.some((item) => item.id === task.id)) return prev;
      const next = [...prev];
      const safeIndex = Math.min(Math.max(index, 0), next.length);
      next.splice(safeIndex, 0, task);
      return next;
    });
  }

  function handleResetFilters() {
    setSearchQuery("");
    setStatusFilter("all");
  }

  function handleFocusNewTask() {
    window.scrollTo({ top: 0, behavior: "smooth" });
    titleInputRef.current?.focus();
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to tasks
      </a>

      <header className="app-header">
        <div className="header-text">
          <h1>Task Manager</h1>
          <p className="app-subtitle">
            Organize your tasks cleanly — saved automatically in your browser.
          </p>
        </div>
        <ThemeToggle theme={theme} onToggle={handleToggleTheme} />
      </header>

      {storageError && (
        <div className="storage-alert" role="alert">
          <span>{storageError}</span>
          <button
            type="button"
            className="btn btn-text"
            onClick={clearStorageError}
          >
            Dismiss
          </button>
        </div>
      )}

      <main id="main-content" className="app-main">
        <TaskForm
          key={editingTask ? editingTask.id : "new"}
          editingTask={editingTask}
          onSave={handleSaveTask}
          onCancel={handleCancelEdit}
          titleInputRef={titleInputRef}
        />

        <TaskFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          searchInputRef={searchInputRef}
        />

        <RemainingCount count={remainingCount} />

        <UndoBanner
          taskTitle={lastDeleted?.task.title}
          onUndo={handleUndoDelete}
          onDismiss={clearUndoState}
        />

        <TaskList
          tasks={visibleTasks}
          totalTasks={tasks.length}
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          editingTaskId={editingTaskId}
          onToggle={handleToggleTask}
          onEdit={handleEditTask}
          onDelete={handleDeleteTask}
          onResetFilters={handleResetFilters}
          onFocusNewTask={handleFocusNewTask}
        />
      </main>
    </div>
  );
}

export default App;
