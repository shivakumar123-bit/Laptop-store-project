
import "./Loader.css";

function Loader({
  message = "Loading laptops...",
  fullPage = false,
  size = "normal",
}) {
  return (
    <div
      className={`loader-container ${
        fullPage ? "loader-full-page" : ""
      } ${size === "small" ? "loader-small" : ""}`}
    >
      <div
        className="spinner-border text-primary"
        role="status"
        aria-label={message}
      >
        <span className="visually-hidden">Loading...</span>
      </div>

      <p>{message}</p>
    </div>
  );
}

export default Loader;
