
import { useState } from "react";
import "./Contact.css";
import "./ContactEnhancement.css";
import "./ContactValidation.css";

const FAQS = [
  {
    question: "How can I find the right laptop?",
    answer:
      "Explore our laptop categories, use product filters, and compare specifications to find a laptop that matches your requirements.",
  },
  {
    question: "Can I compare different laptops?",
    answer:
      "Yes. Add laptops to your Compare list to review their specifications, prices, ratings, and features side by side.",
  },
  {
    question: "How can I track my order?",
    answer:
      "Visit My Orders after logging in. You can view your order details and the latest status available in LaptopHub.",
  },
  {
    question: "Can I save products for later?",
    answer:
      "Yes. Use the Wishlist option on a product to save it and revisit it later.",
  },
  {
    question: "How do I contact LaptopHub support?",
    answer:
      "Complete the contact form on this page with your name, email, subject, and message. Your submission will be saved in this frontend demonstration.",
  },
];

const INITIAL_FORM = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const MAX_MESSAGE_LENGTH = 1000;
const MIN_MESSAGE_LENGTH = 10;

const SUBJECTS = [
  "Product Enquiry",
  "Order Related",
  "Payment Related",
  "Technical Support",
  "Feedback",
  "Other",
];

function validateField(name, value) {
  const trimmedValue = value.trim();

  switch (name) {
    case "name":
      if (!trimmedValue) return "Full name is required.";
      if (trimmedValue.length < 2) {
        return "Name must contain at least 2 characters.";
      }
      if (!/^[\p{L}\p{M} .'-]+$/u.test(trimmedValue)) {
        return "Please enter a valid name.";
      }
      return "";

    case "email":
      if (!trimmedValue) return "Email address is required.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) {
        return "Please enter a valid email address.";
      }
      return "";

    case "subject":
      if (!trimmedValue) return "Please select a subject.";
      if (!SUBJECTS.includes(trimmedValue)) {
        return "Please select a valid subject.";
      }
      return "";

    case "message":
      if (!trimmedValue) return "Message is required.";
      if (trimmedValue.length < MIN_MESSAGE_LENGTH) {
        return `Message must contain at least ${MIN_MESSAGE_LENGTH} characters.`;
      }
      if (trimmedValue.length > MAX_MESSAGE_LENGTH) {
        return `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`;
      }
      return "";

    default:
      return "";
  }
}

function readContactMessages() {
  try {
    const storedMessages = localStorage.getItem(
      "laptophub_contact_messages"
    );

    if (!storedMessages) return [];

    const parsedMessages = JSON.parse(storedMessages);

    return Array.isArray(parsedMessages) ? parsedMessages : [];
  } catch (error) {
    console.error("Unable to read contact messages:", error);
    throw new Error(
      "Saved message data could not be read. Please try again."
    );
  }
}

function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [activeFAQ, setActiveFAQ] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const validateForm = () => {
    const nextErrors = {};

    Object.entries(formData).forEach(([field, value]) => {
      const fieldError = validateField(field, value);

      if (fieldError) {
        nextErrors[field] = fieldError;
      }
    });

    setErrors(nextErrors);
    setTouched({
      name: true,
      email: true,
      subject: true,
      message: true,
    });

    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === "message"
          ? value.slice(0, MAX_MESSAGE_LENGTH)
          : value,
    }));

    if (touched[name]) {
      setErrors((previous) => ({
        ...previous,
        [name]: validateField(name, value),
      }));
    }

    setSuccess("");
    setError("");
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;

    setTouched((previous) => ({
      ...previous,
      [name]: true,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: validateField(name, value),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (submitting) return;

    setSuccess("");
    setError("");

    if (!validateForm()) {
      const firstInvalidField = Object.keys(formData).find(
        (field) => validateField(field, formData[field])
      );

      if (firstInvalidField) {
        document
          .getElementById(`contact-${firstInvalidField}`)
          ?.focus();

        document
          .getElementById(`contact-${firstInvalidField}`)
          ?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
      }

      return;
    }

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    setSubmitting(true);

    const contactMessage = {
      id: `MSG-${Date.now()}`,
      name,
      email,
      subject,
      message,
      status: "New",
      submittedAt: new Date().toISOString(),
    };

    try {
      const savedMessages = readContactMessages();

      localStorage.setItem(
        "laptophub_contact_messages",
        JSON.stringify([contactMessage, ...savedMessages])
      );

      setSuccess(
        `Thank you, ${name}! Your message has been saved successfully.`
      );

      setFormData(INITIAL_FORM);
      setErrors({});
      setTouched({});
    } catch (storageError) {
      console.error("Unable to save contact message:", storageError);

      setError(
        storageError.message ||
          "Unable to save your message. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (submitting) return;

    setFormData(INITIAL_FORM);
    setErrors({});
    setTouched({});
    setSuccess("");
    setError("");
  };

  const toggleFAQ = (index) => {
    setActiveFAQ((current) => (current === index ? -1 : index));
  };

  const messageLength = formData.message.length;

  return (
    <main className="container py-5 contact-page contact-enhanced-page">
      <section className="contact-hero">
        <span className="contact-eyebrow">WE'RE HERE TO HELP</span>

        <h1>
          Let's Start a <span>Conversation</span>
        </h1>

        <p>
          Have a question, suggestion, or feedback about LaptopHub?
          We'd love to hear from you.
        </p>

        <div className="contact-hero-stats">
          <div>
            <i className="bi bi-chat-dots"></i>
            <span>Share your feedback</span>
          </div>

          <div>
            <i className="bi bi-question-circle"></i>
            <span>Get your questions answered</span>
          </div>
        </div>
      </section>

      <section className="contact-layout">
        <div className="contact-information">
          <span className="contact-section-label">
            CONTACT INFORMATION
          </span>

          <h2>How can we help?</h2>

          <p>
            Choose a topic and send us your message. We'll keep your
            submission available in this browser demonstration.
          </p>

          <div className="contact-info-item">
            <span className="contact-info-icon">
              <i className="bi bi-envelope"></i>
            </span>

            <div>
              <strong>Contact Form</strong>
              <span>Send questions and feedback here</span>
            </div>
          </div>

          <div className="contact-info-item">
            <span className="contact-info-icon">
              <i className="bi bi-clock"></i>
            </span>

            <div>
              <strong>Submit Anytime</strong>
              <span>The form is available whenever you need it</span>
            </div>
          </div>

          <div className="contact-info-item">
            <span className="contact-info-icon">
              <i className="bi bi-lightbulb"></i>
            </span>

            <div>
              <strong>Suggestions</strong>
              <span>Share ideas to improve LaptopHub</span>
            </div>
          </div>

          <div className="contact-note">
            <i className="bi bi-info-circle"></i>

            <p>
              This is a frontend demonstration. Messages are stored
              in your browser's localStorage. No email or external
              support request is sent.
            </p>
          </div>
        </div>

        <div className="contact-form-card">
          <div className="contact-form-heading">
            <span className="contact-section-label">
              SEND A MESSAGE
            </span>

            <h2>Contact Us</h2>

            <p>Fields marked with * are required.</p>
          </div>

          {success && (
            <div
              className="contact-alert success contact-validation-alert"
              role="status"
              aria-live="polite"
            >
              <i className="bi bi-check-circle-fill"></i>
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div
              className="contact-alert error contact-validation-alert"
              role="alert"
              aria-live="assertive"
            >
              <i className="bi bi-exclamation-circle-fill"></i>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="contact-form-row">
              <div className="contact-field">
                <label htmlFor="contact-name">Full Name *</label>

                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  maxLength={80}
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "contact-name-error" : undefined
                  }
                  className={errors.name ? "contact-input-invalid" : ""}
                />

                {errors.name && (
                  <small
                    id="contact-name-error"
                    className="contact-field-error"
                  >
                    {errors.name}
                  </small>
                )}
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">Email Address *</label>

                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  maxLength={120}
                  autoComplete="email"
                  required
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "contact-email-error" : undefined
                  }
                  className={errors.email ? "contact-input-invalid" : ""}
                />

                {errors.email && (
                  <small
                    id="contact-email-error"
                    className="contact-field-error"
                  >
                    {errors.email}
                  </small>
                )}
              </div>
            </div>

            <div className="contact-field">
              <label htmlFor="contact-subject">Subject *</label>

              <select
                id="contact-subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                onBlur={handleBlur}
                required
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={
                  errors.subject ? "contact-subject-error" : undefined
                }
                className={errors.subject ? "contact-input-invalid" : ""}
              >
                <option value="">Select a subject</option>

                {SUBJECTS.map((subject) => (
                  <option value={subject} key={subject}>
                    {subject}
                  </option>
                ))}
              </select>

              {errors.subject && (
                <small
                  id="contact-subject-error"
                  className="contact-field-error"
                >
                  {errors.subject}
                </small>
              )}
            </div>

            <div className="contact-field">
              <div className="contact-message-label">
                <label htmlFor="contact-message">Your Message *</label>

                <span
                  className={
                    messageLength >= MAX_MESSAGE_LENGTH
                      ? "contact-count-limit"
                      : ""
                  }
                >
                  {messageLength}/{MAX_MESSAGE_LENGTH}
                </span>
              </div>

              <textarea
                id="contact-message"
                name="message"
                rows={6}
                placeholder="Tell us how we can help..."
                value={formData.message}
                onChange={handleChange}
                onBlur={handleBlur}
                minLength={MIN_MESSAGE_LENGTH}
                maxLength={MAX_MESSAGE_LENGTH}
                required
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message
                    ? "contact-message-error contact-message-help"
                    : "contact-message-help"
                }
                className={errors.message ? "contact-input-invalid" : ""}
              ></textarea>

              <small
                id="contact-message-help"
                className="contact-field-hint"
              >
                Minimum {MIN_MESSAGE_LENGTH} characters and maximum{" "}
                {MAX_MESSAGE_LENGTH} characters.
              </small>

              {errors.message && (
                <small
                  id="contact-message-error"
                  className="contact-field-error"
                >
                  {errors.message}
                </small>
              )}
            </div>

            <div className="contact-form-actions">
              <button
                type="submit"
                className="contact-submit-btn"
                disabled={submitting}
              >
                {submitting ? "Saving Message..." : "Send Message"}

                {submitting ? (
                  <span
                    className="contact-submit-spinner"
                    aria-hidden="true"
                  ></span>
                ) : (
                  <i className="bi bi-send"></i>
                )}
              </button>

              <button
                type="button"
                className="contact-reset-btn"
                onClick={handleReset}
                disabled={submitting}
              >
                Clear Form
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="contact-faq-section">
        <div className="contact-faq-heading">
          <span className="contact-section-label">HELP CENTER</span>

          <h2>Frequently Asked Questions</h2>

          <p>
            Find answers to some common questions about LaptopHub.
          </p>
        </div>

        <div className="contact-faq-list">
          {FAQS.map((faq, index) => {
            const isOpen = activeFAQ === index;

            return (
              <article
                className={`contact-faq-item ${isOpen ? "open" : ""}`}
                key={faq.question}
              >
                <button
                  type="button"
                  className="contact-faq-question"
                  onClick={() => toggleFAQ(index)}
                  aria-expanded={isOpen}
                  aria-controls={`contact-faq-answer-${index}`}
                >
                  <span>
                    <span className="contact-faq-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    {faq.question}
                  </span>

                  <i
                    className={`bi ${
                      isOpen ? "bi-dash-lg" : "bi-plus-lg"
                    }`}
                  ></i>
                </button>

                {isOpen && (
                  <div
                    className="contact-faq-answer"
                    id={`contact-faq-answer-${index}`}
                  >
                    <p>{faq.answer}</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <p className="visually-hidden">Currently working on it.</p>
    </main>
  );
}

export default Contact;
