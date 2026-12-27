/**
 * Temporary banner that lets the user restore the task they just deleted.
 */
function UndoBanner({ taskTitle, onUndo, onDismiss }) {
  if (!taskTitle) return null;

  return (
    <div className="undo-banner" role="status" aria-live="polite">
      <span>
        Deleted <strong>&ldquo;{taskTitle}&rdquo;</strong>.
      </span>
      <div className="undo-actions">
        <button type="button" className="btn btn-undo btn-small" onClick={onUndo}>
          Undo
        </button>
        <button type="button" className="btn btn-text" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </div>
  );
}

export default UndoBanner;
