
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Register.css";
import "../AuthValidation.css";

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

function getPasswordStrength(password) {
  if (!password) {
    return {
      score: 0,
      label: "",
    };
  }

  let score = 0;

  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  let label = "Weak";

  if (score >= 5) label = "Strong";
  else if (score >= 3) label = "Medium";

  return { score, label };
}

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const passwordStrength = useMemo(
    () => getPasswordStrength(formData.password),
    [formData.password]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    const nextValue =
      name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;

    setFormData((previous) => ({
      ...previous,
      [name]: nextValue,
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

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const password = formData.password;

    if (!name) {
      nextErrors.name = "Full name is required.";
    } else if (name.length < 2) {
      nextErrors.name = "Name must contain at least 2 characters.";
    } else if (!/^[\p{L}\p{M} .'-]+$/u.test(name)) {
      nextErrors.name = "Please enter a valid name.";
    }

    if (!email) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!phone) {
      nextErrors.phone = "Mobile number is required.";
    } else if (!/^[6-9]\d{9}$/.test(phone)) {
      nextErrors.phone =
        "Enter a valid 10-digit Indian mobile number.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 8) {
      nextErrors.password =
        "Password must contain at least 8 characters.";
    } else if (!/[A-Z]/.test(password)) {
      nextErrors.password =
        "Include at least one uppercase letter.";
    } else if (!/[a-z]/.test(password)) {
      nextErrors.password =
        "Include at least one lowercase letter.";
    } else if (!/\d/.test(password)) {
      nextErrors.password = "Include at least one number.";
    }

    if (!formData.confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (password !== formData.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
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
          "Unable to read saved accounts. Please try again."
        );
      }

      if (!Array.isArray(savedUsers)) {
        throw new Error("Saved account data is invalid.");
      }

      const name = formData.name.trim();
      const email = formData.email.trim().toLowerCase();
      const phone = formData.phone.trim();

      const existingUser = savedUsers.find(
        (user) =>
          String(user.email || "").toLowerCase() === email
      );

      if (existingUser) {
        setErrors({
          email: "An account with this email already exists.",
        });

        setSubmitting(false);
        return;
      }

      const newUser = {
        id: Date.now(),
        name,
        email,
        phone,
        password: formData.password,
        createdAt: new Date().toISOString(),
      };

      savedUsers.push(newUser);

      localStorage.setItem(
        "laptophub_users",
        JSON.stringify(savedUsers)
      );

      setSuccess(
        "Account created successfully! Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1000);
    } catch (error) {
      setErrors({
        general:
          error.message ||
          "Unable to create your account. Please try again.",
      });

      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container register-container">
        <div className="auth-info">
          <div className="auth-info-content">
            <h1>Join LaptopHub</h1>

            <p>
              Create your account and make your laptop shopping
              experience easier.
            </p>

            <div className="auth-benefits">
              <div>✓ Explore laptops from top brands</div>
              <div>✓ Create your personal wishlist</div>
              <div>✓ Keep track of your orders</div>
            </div>
          </div>
        </div>

        <div className="auth-form-section">
          <div className="auth-form-wrapper register-form-wrapper">
            <Link to="/" className="auth-brand">
              <span>💻</span> LaptopHub
            </Link>

            <h2>Create an account</h2>

            <p className="auth-subtitle">
              Fill in your details to get started.
            </p>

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
                <label htmlFor="register-name">Full Name</label>

                <input
                  id="register-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                  maxLength={80}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "register-name-error" : undefined
                  }
                  className={errors.name ? "auth-input-error" : ""}
                />

                {errors.name && (
                  <small
                    id="register-name-error"
                    className="auth-field-error"
                  >
                    {errors.name}
                  </small>
                )}
              </div>

              <div className="auth-field">
                <label htmlFor="register-email">Email Address</label>

                <input
                  id="register-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  maxLength={120}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "register-email-error" : undefined
                  }
                  className={errors.email ? "auth-input-error" : ""}
                />

                {errors.email && (
                  <small
                    id="register-email-error"
                    className="auth-field-error"
                  >
                    {errors.email}
                  </small>
                )}
              </div>

              <div className="auth-field">
                <label htmlFor="register-phone">Mobile Number</label>

                <input
                  id="register-phone"
                  type="tel"
                  name="phone"
                  placeholder="10-digit mobile number"
                  value={formData.phone}
                  onChange={handleChange}
                  maxLength={10}
                  inputMode="numeric"
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={
                    errors.phone ? "register-phone-error" : undefined
                  }
                  className={errors.phone ? "auth-input-error" : ""}
                />

                {errors.phone && (
                  <small
                    id="register-phone-error"
                    className="auth-field-error"
                  >
                    {errors.phone}
                  </small>
                )}
              </div>

              <div className="auth-field">
                <label htmlFor="register-password">Password</label>

                <div className="auth-password-wrapper">
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Minimum 8 characters"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby="register-password-help"
                    className={errors.password ? "auth-input-error" : ""}
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() =>
                      setShowPassword((value) => !value)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {formData.password && (
                  <div className="auth-password-strength">
                    <div className="auth-strength-track">
                      <span
                        className={`auth-strength-fill strength-${passwordStrength.label.toLowerCase()}`}
                        style={{
                          width: `${passwordStrength.score * 20}%`,
                        }}
                      ></span>
                    </div>

                    <span
                      className={`auth-strength-label strength-text-${passwordStrength.label.toLowerCase()}`}
                    >
                      {passwordStrength.label} password
                    </span>
                  </div>
                )}

                <small
                  id="register-password-help"
                  className="auth-field-hint"
                >
                  Use at least 8 characters with uppercase, lowercase
                  letters and a number.
                </small>

                {errors.password && (
                  <small className="auth-field-error">
                    {errors.password}
                  </small>
                )}
              </div>

              <div className="auth-field">
                <label htmlFor="register-confirm-password">
                  Confirm Password
                </label>

                <input
                  id="register-confirm-password"
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={
                    errors.confirmPassword
                      ? "register-confirm-error"
                      : undefined
                  }
                  className={
                    errors.confirmPassword ? "auth-input-error" : ""
                  }
                />

                {errors.confirmPassword && (
                  <small
                    id="register-confirm-error"
                    className="auth-field-error"
                  >
                    {errors.confirmPassword}
                  </small>
                )}
              </div>

              <button
                type="submit"
                className="auth-submit"
                disabled={submitting}
              >
                {submitting ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account?{" "}
              <Link to="/login">Login</Link>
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

export default Register;
