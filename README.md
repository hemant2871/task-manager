# Task Manager

A simple, responsive Task Manager built with React, Vite, JavaScript, and plain CSS. There is no backend — tasks and theme preference are saved directly in the browser using `localStorage`.

The project is structured with small, reusable components and a custom `useLocalStorage` hook so the code stays easy to read and explain.

## Features

- **Add, edit, delete, and mark tasks as complete**
  - Each task includes a required **title**, optional **description**, **priority** (`low`, `medium`, `high`), optional **due date**, and completion status.
  - One reusable `TaskForm` component handles both adding and editing tasks.
- **Empty task validation**
  - Trims whitespace and blocks empty titles on both add and edit with an inline error message and automatic focus back to the title field.
  - Includes a backup check in `App.jsx` before saving.
- **Undo after delete**
  - Deleting a task displays a temporary banner (`UndoBanner`) for **6 seconds** so you can restore the deleted task to its previous position or dismiss the banner.
  - Deleting the task currently being edited cleanly exits edit mode.
- **Due dates & overdue highlighting**
  - Dates are parsed as local `YYYY-MM-DD` values to avoid timezone off-by-one issues.
  - Incomplete tasks past their due date are highlighted with a red left border, soft red background, an **Overdue** badge, and `"Overdue: <date>"` text.
  - Completing an overdue task removes the overdue highlight.
- **Search & status filters**
  - Filter tasks by **All**, **Active**, or **Completed**.
  - Live case-insensitive search matches both task title and description, working together with the active status filter.
- **Remaining tasks count**
  - Displays how many incomplete tasks remain (derived directly from state, with `aria-live="polite"`).
- **Safe `localStorage` persistence (`useLocalStorage`)**
  - Stores tasks under `"task_manager_tasks"` and theme preference under `"task_manager_theme"`.
  - Uses `try/catch` and custom validation functions (`isValidTaskList` with `isValidDueDate`, and `isValidTheme`) to handle unavailable storage, corrupted JSON, and invalid data shapes without crashing.
  - Shows a dismissible warning banner if task storage cannot be read or written.
  - Avoids overwriting corrupted storage on initial load before the user makes a change.
- **Dark mode toggle**
  - Switches between light and dark themes using CSS custom properties on `:root[data-theme="dark"]` (also setting `color-scheme` so native inputs match).
  - Defaults to the OS preference (`prefers-color-scheme: dark`) when no theme is saved.
- **Helpful empty states**
  - Shows a `"No tasks yet"` state with an **Add your first task** button that focuses the title field.
  - Shows a `"No matching tasks"` state with a tailored message and a **Reset search & filter** button when filters hide all tasks.
- **Responsive layout & accessibility**
  - Adapts cleanly for mobile screens (`<= 600px`), with comfortable touch targets and full-width filter tabs.
  - Includes a **Skip to tasks** link, semantic landmarks (`header`, `main`, `section`, `ul`), form `<label>`s, `aria-label`/`aria-pressed`/`aria-invalid`/`aria-describedby`/`aria-live` attributes, and visible `:focus-visible` outlines.
  - Respects `prefers-reduced-motion`.
- **Keyboard shortcuts**
  - `/` (outside typing fields) focuses the search input.
  - `Escape` cancels editing, or dismisses the undo banner (while letting `Escape` clear a non-empty search box natively first).

## Tech Stack

- **React** (`^19.3.1`) & **React DOM** (`^19.3.1`)
- **Vite** (`^8.4.5`) with `@vitejs/plugin-react` (`^6.3.1`)
- **JavaScript** (ES modules, no TypeScript)
- **Plain CSS** (custom properties, Flexbox, CSS Grid)
- **Oxlint** (`^1.98.0`) for linting
- **Browser `localStorage` API** (no backend or external runtime dependencies)

## Folder Structure

```text
TaskManager/
├── public/
│   └── favicon.svg                # App icon referenced in index.html
├── src/
│   ├── components/
│   │   ├── RemainingCount.jsx     # Displays remaining incomplete task count & shortcut tip
│   │   ├── TaskFilters.jsx        # Search box and All / Active / Completed tabs
│   │   ├── TaskForm.jsx           # Reusable add/edit task form with validation
│   │   ├── TaskItem.jsx           # Single task card (checkbox, badge, due date, actions)
│   │   ├── TaskList.jsx           # Renders visible tasks or tailored empty states
│   │   ├── ThemeToggle.jsx        # Light/dark mode toggle button with SVG icons
│   │   └── UndoBanner.jsx         # Temporary delete confirmation banner with Undo
│   ├── hooks/
│   │   └── useLocalStorage.js     # Custom hook for safe localStorage read/write
│   ├── App.css                    # Layout, component, theme, and responsive styles
│   ├── App.jsx                    # Main state, validation, shortcuts, and component wiring
│   ├── index.css                  # Spacing scale, light/dark color tokens, global resets
│   └── main.jsx                   # Entry point mounting <App /> in StrictMode
├── .gitignore
├── .oxlintrc.json                 # Oxlint React & Oxc rules
├── index.html                     # Root HTML page loading /src/main.jsx
├── package.json
├── package-lock.json
├── README.md
└── vite.config.js
```

## Run Locally

### Prerequisites
- [Node.js](https://nodejs.org/) (with `npm`)

### Steps
1. Open a terminal in the project folder:
   ```bash
   cd TaskManager
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the local URL shown in the terminal (usually `http://localhost:5173`).

### Available Scripts
- `npm run dev` — Start the Vite development server
- `npm run build` — Build the production bundle into `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — Run Oxlint checks across the codebase

## Possible Future Improvements

These are **not** currently implemented and could be added next:

- Priority filtering and sorting options (e.g., sort by due date or priority)
- A "Clear completed" action button
- Confirmation or multi-step undo stack for multiple consecutive deletes
- Cross-tab synchronization using the browser `storage` event
- Automated unit and component tests (e.g., Vitest and React Testing Library)
- Export/import tasks as JSON for backup across devices
- Optional backend API and user accounts
