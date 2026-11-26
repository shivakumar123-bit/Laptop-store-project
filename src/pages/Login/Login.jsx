
import { useEffect, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useStore } from "../../context/StoreContext";

import "./Login.css";
import "../AuthValidation.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login, isAuthenticated } = useStore();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const requestedPage = location.state?.from;

  const redirectTo = requestedPage
    ? `${requestedPage.pathname || "/"}${requestedPage.search || ""}${requestedPage.hash || ""}`
    : "/";

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
      general: "",
    }));

    setSuccess("");
  };

  const validateForm = () => {
    const nextErrors = {};
    const email = formData.email.trim().toLowerCase();

    if (!email) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!formData.password) {
      nextErrors.password = "Password is required.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (submitting || !validateForm()) return;

    setSubmitting(true);
    setSuccess("");

    try {
      let savedUsers;

      try {
        savedUsers = JSON.parse(
          localStorage.getItem("laptophub_users") || "[]"
        );
      } catch {
        throw new Error(
          "Unable to read account information. Please try again."
        );
      }

      if (!Array.isArray(savedUsers)) {
        throw new Error(
          "Account information is invalid. Please contact support."
        );
      }

      const email = formData.email.trim().toLowerCase();

      const matchedUser = savedUsers.find(
        (user) =>
          String(user.email || "").toLowerCase() === email &&
          user.password === formData.password
      );

      if (!matchedUser) {
        setErrors({
          general:
            "Invalid email address or password. Please try again.",
        });

        setSubmitting(false);
        return;
      }

      const loggedInUser = {
        name: matchedUser.name,
        email: matchedUser.email,
        phone: matchedUser.phone || "",
      };

      const loginSuccessful = login(loggedInUser);

      if (!loginSuccessful) {
        setErrors({
          general: "Login failed. Please try again.",
        });

        setSubmitting(false);
        return;
      }

      setSuccess("Login successful! Welcome to LaptopHub.");

      navigate(redirectTo, { replace: true });
    } catch (error) {
      setErrors({
        general:
          error.message ||
          "Something went wrong. Please try again.",
      });

      setSubmitting(false);
    }
  };

  if (isAuthenticated) return null;

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-info">
          <div className="auth-info-content">
            <h1>Welcome Back!</h1>

            <p>
              Sign in to your LaptopHub account and discover
              laptops that match your needs.
            </p>

            <div className="auth-benefits">
              <div>✓ Track your orders</div>
              <div>✓ Save your favourite laptops</div>
              <div>✓ Enjoy a better shopping experience</div>
            </div>
          </div>
        </div>

        <div className="auth-form-section">
          <div className="auth-form-wrapper">
            <Link to="/" className="auth-brand">
              <span>💻</span> LaptopHub
            </Link>

            <h2>Login to your account</h2>

            <p className="auth-subtitle">
              Enter your details to continue.
            </p>

            {location.state?.message && (
              <div className="auth-alert error" role="status">
                {location.state.message}
              </div>
            )}

            {errors.general && (
              <div className="auth-alert error" role="alert">
                {errors.general}
              </div>
            )}

            {success && (
              <div className="auth-alert success" role="status">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="auth-field">
                <label htmlFor="login-email">
                  Email Address
                </label>

                <input
                  id="login-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email
                      ? "login-email-error"
                      : undefined
                  }
                  className={
                    errors.email ? "auth-input-error" : ""
                  }
                />

                {errors.email && (
                  <small
                    id="login-email-error"
                    className="auth-field-error"
                  >
                    {errors.email}
                  </small>
                )}
              </div>

              <div className="auth-field">
                <label htmlFor="login-password">
                  Password
                </label>

                <div className="auth-password-wrapper">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password
                        ? "login-password-error"
                        : undefined
                    }
                    className={
                      errors.password ? "auth-input-error" : ""
                    }
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() =>
                      setShowPassword((value) => !value)
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {errors.password && (
                  <small
                    id="login-password-error"
                    className="auth-field-error"
                  >
                    {errors.password}
                  </small>
                )}
              </div>

              <button
                type="submit"
                className="auth-submit"
                disabled={submitting}
              >
                {submitting ? "Signing In..." : "Login"}
              </button>
            </form>

            <p className="auth-switch">
              Don't have an account?{" "}
              <Link to="/register">Create Account</Link>
            </p>

            <Link to="/" className="auth-back-link">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
