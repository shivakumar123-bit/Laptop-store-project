
import { Link } from "react-router-dom";
import "./EmptyState.css";

function EmptyState({
  icon = "bi-inbox",
  title = "Nothing here yet",
  description = "There is no content to display right now.",
  actionLabel = "",
  actionTo = "",
  onAction,
}) {
  return (
    <section className="lh-empty-state" aria-live="polite">
      <div className="lh-empty-state-icon" aria-hidden="true">
        <i className={`bi ${icon}`}></i>
      </div>

      <h2>{title}</h2>

      <p>{description}</p>

      {actionLabel && actionTo && (
        <Link className="lh-empty-state-action" to={actionTo}>
          {actionLabel}
          <i className="bi bi-arrow-right"></i>
        </Link>
      )}

      {actionLabel && !actionTo && onAction && (
        <button
          type="button"
          className="lh-empty-state-action"
          onClick={onAction}
        >
          {actionLabel}
          <i className="bi bi-arrow-right"></i>
        </button>
      )}
    </section>
  );
}

export default EmptyState;
