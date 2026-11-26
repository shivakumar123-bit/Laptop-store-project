
import { Link, useLocation } from "react-router-dom";
import "./NotFound.css";

function NotFound() {
  const location = useLocation();

  return (
    <main className="not-found-page">
      <div className="not-found-content">
        <div className="not-found-illustration" aria-hidden="true">
          <i className="bi bi-laptop"></i>
          <span className="not-found-question">?</span>
        </div>

        <p className="not-found-eyebrow">ERROR 404</p>

        <h1>Oops! Page Not Found</h1>

        <p className="not-found-description">
          We couldn't find the page you're looking for. It may have
          been moved, deleted, or the address may be incorrect.
        </p>

        <p className="not-found-address">
          Requested address: <strong>{location.pathname}</strong>
        </p>

        <div className="not-found-actions">
          <Link to="/" className="not-found-home-button">
            <i className="bi bi-house-door"></i>
            Back to Home
          </Link>

          <Link to="/products" className="not-found-products-button">
            Explore Laptops
            <i className="bi bi-arrow-right"></i>
          </Link>
        </div>

        <p className="not-found-help">
          Need help? <Link to="/contact">Contact our support team</Link>
        </p>
      </div>
    </main>
  );
}

export default NotFound;
