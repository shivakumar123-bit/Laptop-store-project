
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./AdminLogin.css";

const ADMIN_EMAIL = "admin@laptophub.com";
const ADMIN_PASSWORD = "Admin@123";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (
      email.trim().toLowerCase() === ADMIN_EMAIL &&
      password === ADMIN_PASSWORD
    ) {
      sessionStorage.setItem("laptophub_admin_authenticated", "true");
      navigate("/admin", { replace: true });
      return;
    }

    setError("Invalid admin email or password.");
  };

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <Link to="/" className="admin-login-brand">
          <i className="bi bi-laptop"></i>
          LaptopHub
        </Link>

        <div className="admin-login-icon">
          <i className="bi bi-shield-lock"></i>
        </div>

        <h1>Admin Login</h1>
        <p className="admin-login-subtitle">
          Sign in to manage your LaptopHub store.
        </p>

        {error && (
          <div className="admin-login-error" role="alert">
            <i className="bi bi-exclamation-circle"></i>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="admin-email">Admin Email</label>
          <div className="admin-login-input">
            <i className="bi bi-envelope"></i>
            <input
              id="admin-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter admin email"
              autoComplete="username"
              required
            />
          </div>

          <label htmlFor="admin-password">Password</label>
          <div className="admin-login-input">
            <i className="bi bi-lock"></i>
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter admin password"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
            </button>
          </div>

          <button type="submit" className="admin-login-submit">
            Sign In to Dashboard
            <i className="bi bi-arrow-right"></i>
          </button>
        </form>

        <div className="admin-login-demo">
          <strong>Demo credentials</strong>
          <span>Email: admin@laptophub.com</span>
          <span>Password: Admin@123</span>
        </div>

        <Link to="/" className="admin-login-back">
          <i className="bi bi-arrow-left"></i>
          Back to LaptopHub
        </Link>
      </section>
    </main>
  );
}

export default AdminLogin;
