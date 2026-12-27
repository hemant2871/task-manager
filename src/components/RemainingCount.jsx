/**
 * Shows how many incomplete tasks are left.
 */
function RemainingCount({ count }) {
  const label = count === 1 ? "task" : "tasks";

  return (
    <section className="remaining-bar" aria-label="Remaining tasks">
      <p className="remaining-count" aria-live="polite">
        <strong>{count}</strong> {label} remaining
      </p>
      <p className="shortcut-hint" aria-hidden="true">
        Tip: press <kbd>/</kbd> to search, <kbd>Esc</kbd> to cancel
      </p>
    </section>
  );
}

export default RemainingCount;
