
import { useCallback, useEffect, useMemo, useState } from "react";
import "./AdminContactMessages.css";

const STORAGE_KEY = "laptophub_contact_messages";
const STATUSES = ["New", "Read", "Resolved"];

const readMessages = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Unable to read contact messages:", error);
    return [];
  }
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
};

function AdminContactMessages() {
  const [messages, setMessages] = useState(readMessages);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(null);
  const [notice, setNotice] = useState("");

  const refreshMessages = useCallback(() => {
    setMessages(readMessages());
  }, []);

  useEffect(() => {
    refreshMessages();

    const handleStorage = (event) => {
      if (!event.key || event.key === STORAGE_KEY) refreshMessages();
    };

    const handleFocus = () => refreshMessages();

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
    };
  }, [refreshMessages]);

  const persistMessages = (updatedMessages, successMessage) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedMessages));
      setMessages(updatedMessages);
      setNotice(successMessage);
      return true;
    } catch (error) {
      console.error("Unable to update contact messages:", error);
      setNotice("Unable to save the change. Please try again.");
      return false;
    }
  };

  const counts = useMemo(
    () => ({
      total: messages.length,
      new: messages.filter(
        (message) => (message.status || "New") === "New"
      ).length,
      read: messages.filter((message) => message.status === "Read").length,
      resolved: messages.filter(
        (message) => message.status === "Resolved"
      ).length,
    }),
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return messages
      .filter((message) => {
        const matchesStatus =
          statusFilter === "All" ||
          (message.status || "New") === statusFilter;

        const searchable = [
          message.name,
          message.email,
          message.subject,
          message.message,
          message.id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return matchesStatus && (!query || searchable.includes(query));
      })
      .sort(
        (a, b) =>
          new Date(b.submittedAt || 0) -
          new Date(a.submittedAt || 0)
      );
  }, [messages, searchTerm, statusFilter]);

  const selectedMessage =
    messages.find((message) => message.id === selectedId) || null;

  const updateStatus = (id, status) => {
    const updated = messages.map((message) =>
      message.id === id ? { ...message, status } : message
    );

    persistMessages(
      updated,
      `Message marked as ${status.toLowerCase()}.`
    );
  };

  const openMessage = (message) => {
    setSelectedId(message.id);

    if ((message.status || "New") === "New") {
      const updated = messages.map((item) =>
        item.id === message.id
          ? { ...item, status: "Read" }
          : item
      );

      persistMessages(updated, "Message opened and marked as read.");
    }
  };

  const deleteMessage = (id) => {
    if (
      !window.confirm(
        "Delete this contact message? This action cannot be undone."
      )
    ) {
      return;
    }

    const updated = messages.filter((message) => message.id !== id);

    if (persistMessages(updated, "Contact message deleted.")) {
      if (selectedId === id) setSelectedId(null);
    }
  };

  return (
    <section className="admin-section admin-contact-messages">
      <div className="admin-section-heading">
        <div>
          <h2>Contact Messages</h2>
          <p>
            Review customer questions, enquiries, and feedback submitted
            through the Contact page.
          </p>
        </div>

        <button
          type="button"
          className="acm-refresh-btn"
          onClick={refreshMessages}
        >
          <i className="bi bi-arrow-clockwise" /> Refresh
        </button>
      </div>

      {notice && (
        <div className="acm-notice" role="status">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notice"
          >
            ×
          </button>
        </div>
      )}

      <div className="acm-stats">
        <article>
          <span className="acm-stat-icon">✉</span>
          <div>
            <small>Total Messages</small>
            <strong>{counts.total}</strong>
          </div>
        </article>

        <article>
          <span className="acm-stat-icon new">●</span>
          <div>
            <small>New</small>
            <strong>{counts.new}</strong>
          </div>
        </article>

        <article>
          <span className="acm-stat-icon read">◉</span>
          <div>
            <small>Read</small>
            <strong>{counts.read}</strong>
          </div>
        </article>

        <article>
          <span className="acm-stat-icon resolved">✓</span>
          <div>
            <small>Resolved</small>
            <strong>{counts.resolved}</strong>
          </div>
        </article>
      </div>

      <div className="acm-toolbar">
        <input
          type="search"
          aria-label="Search contact messages"
          placeholder="Search name, email, subject, or message..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />

        <select
          aria-label="Filter contact messages by status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="All">All statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <span>
          {filteredMessages.length} of {messages.length} messages
        </span>
      </div>

      {selectedMessage && (
        <article className="acm-detail">
          <div className="acm-detail-heading">
            <div>
              <small>MESSAGE DETAILS</small>
              <h3>{selectedMessage.subject || "No subject"}</h3>
            </div>

            <button
              type="button"
              className="acm-close-btn"
              onClick={() => setSelectedId(null)}
              aria-label="Close message details"
            >
              ×
            </button>
          </div>

          <div className="acm-detail-meta">
            <span>
              <strong>From:</strong>{" "}
              {selectedMessage.name || "Unknown sender"}
            </span>

            <a href={`mailto:${selectedMessage.email || ""}`}>
              {selectedMessage.email || "No email provided"}
            </a>

            <span>
              <strong>Received:</strong>{" "}
              {formatDate(selectedMessage.submittedAt)}
            </span>

            <span>
              <strong>Message ID:</strong>{" "}
              {selectedMessage.id || "—"}
            </span>
          </div>

          <div className="acm-message-body">
            {selectedMessage.message || "No message content."}
          </div>

          <div className="acm-detail-actions">
            <label>
              Status
              <select
                value={selectedMessage.status || "New"}
                onChange={(event) =>
                  updateStatus(selectedMessage.id, event.target.value)
                }
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className="acm-delete-btn"
              onClick={() => deleteMessage(selectedMessage.id)}
            >
              <i className="bi bi-trash" /> Delete Message
            </button>
          </div>
        </article>
      )}

      <div className="acm-list">
        {filteredMessages.length ? (
          filteredMessages.map((message) => {
            const status = STATUSES.includes(message.status)
              ? message.status
              : "New";

            return (
              <article
                className={`acm-message-card ${status.toLowerCase()}`}
                key={message.id}
              >
                <button
                  type="button"
                  className="acm-message-main"
                  onClick={() => openMessage(message)}
                >
                  <span className="acm-message-avatar">
                    {(message.name || "G")
                      .trim()
                      .charAt(0)
                      .toUpperCase()}
                  </span>

                  <span className="acm-message-copy">
                    <span className="acm-message-topline">
                      <strong>
                        {message.name || "Unknown sender"}
                      </strong>
                      <small>{formatDate(message.submittedAt)}</small>
                    </span>

                    <span className="acm-message-email">
                      {message.email || "No email provided"}
                    </span>

                    <span className="acm-message-subject">
                      {message.subject || "No subject"}
                    </span>

                    <span className="acm-message-preview">
                      {message.message || "No message content."}
                    </span>
                  </span>
                </button>

                <div className="acm-message-controls">
                  <span className={`acm-status ${status.toLowerCase()}`}>
                    {status}
                  </span>

                  <button
                    type="button"
                    onClick={() => openMessage(message)}
                  >
                    View
                  </button>

                  <button
                    type="button"
                    className="acm-icon-delete"
                    onClick={() => deleteMessage(message.id)}
                    aria-label={`Delete message from ${
                      message.name || "sender"
                    }`}
                    title="Delete message"
                  >
                    <i className="bi bi-trash" />
                  </button>
                </div>
              </article>
            );
          })
        ) : (
          <div className="acm-empty">
            <span>
              <i className="bi bi-inbox" />
            </span>

            <h3>
              {messages.length
                ? "No matching messages"
                : "No contact messages yet"}
            </h3>

            <p>
              {messages.length
                ? "Try changing your search or status filter."
                : "Messages submitted through the Contact page will appear here."}
            </p>
          </div>
        )}
      </div>

      <p className="acm-footnote">
        Messages are stored in this browser's localStorage. This dashboard
        does not send replies or emails.
      </p>
    </section>
  );
}

export default AdminContactMessages;
