
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";

import AdminContactMessages from "./AdminContactMessages";

const STORAGE_KEY = "laptophub_contact_messages";

const createMessage = (overrides = {}) => ({
  id: "MSG001",
  name: "Rahul Sharma",
  email: "rahul@example.com",
  subject: "Laptop enquiry",
  message: "I want to know more about gaming laptops.",
  submittedAt: "2026-11-20T10:30:00.000Z",
  status: "New",
  ...overrides,
});

const saveMessages = (messages) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
};

const getMessages = () => {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
};

const getStatCard = (label) => {
  const labelElement = screen.getByText(label, {
    selector: "small",
  });

  return labelElement.closest("article");
};

const getMessageCard = (subject) => {
  const subjectElement = screen.getByText(subject, {
    selector: ".acm-message-subject",
  });

  return subjectElement.closest(".acm-message-card");
};

const openMessage = (subject) => {
  const card = getMessageCard(subject);

  fireEvent.click(
    card.querySelector(".acm-message-main")
  );
};

const getDetailPanel = () => {
  const panel = document.querySelector(".acm-detail");

  expect(panel).not.toBeNull();

  return panel;
};

const clickDetailDelete = () => {
  fireEvent.click(
    within(getDetailPanel()).getByRole("button", {
      name: /Delete Message/i,
    })
  );
};

describe("AdminContactMessages Component", () => {
  beforeEach(() => {
    localStorage.clear();

    vi.spyOn(window, "confirm").mockReturnValue(true);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  // =============================================
  // 1. BASIC RENDERING
  // =============================================

  describe("Basic Rendering", () => {
    it("should render the Contact Messages heading", () => {
      render(<AdminContactMessages />);

      expect(
        screen.getByRole("heading", {
          name: "Contact Messages",
        })
      ).toBeInTheDocument();
    });

    it("should render the page description", () => {
      render(<AdminContactMessages />);

      expect(
        screen.getByText(
          /Review customer questions, enquiries, and feedback/i
        )
      ).toBeInTheDocument();
    });

    it("should render the Refresh button", () => {
      render(<AdminContactMessages />);

      expect(
        screen.getByRole("button", {
          name: /Refresh/i,
        })
      ).toBeInTheDocument();
    });

    it("should render the search input", () => {
      render(<AdminContactMessages />);

      expect(
        screen.getByRole("searchbox", {
          name: "Search contact messages",
        })
      ).toBeInTheDocument();
    });

    it("should render the status filter", () => {
      render(<AdminContactMessages />);

      expect(
        screen.getByRole("combobox", {
          name: "Filter contact messages by status",
        })
      ).toBeInTheDocument();
    });

    it("should render all status filter options", () => {
      render(<AdminContactMessages />);

      const filter = screen.getByRole("combobox", {
        name: "Filter contact messages by status",
      });

      ["All statuses", "New", "Read", "Resolved"].forEach(
        (status) => {
          expect(
            within(filter).getByRole("option", {
              name: status,
            })
          ).toBeInTheDocument();
        }
      );
    });

    it("should render the localStorage information", () => {
      render(<AdminContactMessages />);

      expect(
        screen.getByText(
          /Messages are stored in this browser's localStorage/i
        )
      ).toBeInTheDocument();
    });

    it("should render the empty state when no messages exist", () => {
      render(<AdminContactMessages />);

      expect(
        screen.getByRole("heading", {
          name: "No contact messages yet",
        })
      ).toBeInTheDocument();
    });
  });

  // =============================================
  // 2. LOADING MESSAGES
  // =============================================

  describe("Loading Messages", () => {
    it("should load messages from localStorage", () => {
      saveMessages([createMessage()]);

      render(<AdminContactMessages />);

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();

      expect(
        screen.getByText("Laptop enquiry", {
          selector: ".acm-message-subject",
        })
      ).toBeInTheDocument();
    });

    it("should display multiple messages", () => {
      saveMessages([
        createMessage(),
        createMessage({
          id: "MSG002",
          name: "Priya Reddy",
          email: "priya@example.com",
          subject: "Order enquiry",
        }),
      ]);

      render(<AdminContactMessages />);

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
      expect(screen.getByText("Priya Reddy")).toBeInTheDocument();
    });

    it("should handle empty localStorage", () => {
      localStorage.removeItem(STORAGE_KEY);

      render(<AdminContactMessages />);

      expect(
        screen.getByRole("heading", {
          name: "No contact messages yet",
        })
      ).toBeInTheDocument();
    });

    it("should handle invalid JSON", () => {
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      localStorage.setItem(STORAGE_KEY, "{invalid json");

      render(<AdminContactMessages />);

      expect(
        screen.getByRole("heading", {
          name: "No contact messages yet",
        })
      ).toBeInTheDocument();

      expect(consoleError).toHaveBeenCalled();
    });

    it("should handle a non-array localStorage value", () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ message: "Test" })
      );

      render(<AdminContactMessages />);

      expect(
        screen.getByRole("heading", {
          name: "No contact messages yet",
        })
      ).toBeInTheDocument();
    });
  });

  // =============================================
  // 3. MESSAGE STATISTICS
  // =============================================

  describe("Message Statistics", () => {
    it("should display the total message count", () => {
      saveMessages([
        createMessage({ id: "MSG001" }),
        createMessage({ id: "MSG002" }),
        createMessage({ id: "MSG003" }),
      ]);

      render(<AdminContactMessages />);

      expect(
        within(getStatCard("Total Messages")).getByText("3")
      ).toBeInTheDocument();
    });

    it("should calculate New messages correctly", () => {
      saveMessages([
        createMessage({ id: "MSG001", status: "New" }),
        createMessage({ id: "MSG002", status: "New" }),
        createMessage({ id: "MSG003", status: "Read" }),
      ]);

      render(<AdminContactMessages />);

      expect(
        within(getStatCard("New")).getByText("2")
      ).toBeInTheDocument();
    });

    it("should calculate Read messages correctly", () => {
      saveMessages([
        createMessage({ id: "MSG001", status: "Read" }),
        createMessage({ id: "MSG002", status: "Read" }),
        createMessage({ id: "MSG003", status: "New" }),
      ]);

      render(<AdminContactMessages />);

      expect(
        within(getStatCard("Read")).getByText("2")
      ).toBeInTheDocument();
    });

    it("should calculate Resolved messages correctly", () => {
      saveMessages([
        createMessage({ id: "MSG001", status: "Resolved" }),
        createMessage({ id: "MSG002", status: "New" }),
      ]);

      render(<AdminContactMessages />);

      expect(
        within(getStatCard("Resolved")).getByText("1")
      ).toBeInTheDocument();
    });

    it("should treat missing status as New", () => {
      saveMessages([
        createMessage({ id: "MSG001", status: undefined }),
        createMessage({ id: "MSG002", status: "Read" }),
      ]);

      render(<AdminContactMessages />);

      expect(
        within(getStatCard("New")).getByText("1")
      ).toBeInTheDocument();
    });

    it("should display zero counts when there are no messages", () => {
      render(<AdminContactMessages />);

      ["Total Messages", "New", "Read", "Resolved"].forEach(
        (label) => {
          expect(
            within(getStatCard(label)).getByText("0")
          ).toBeInTheDocument();
        }
      );
    });
  });

  // =============================================
  // 4. SEARCH MESSAGES
  // =============================================

  describe("Search Messages", () => {
    beforeEach(() => {
      saveMessages([
        createMessage({
          id: "MSG001",
          name: "Rahul Sharma",
          email: "rahul@example.com",
          subject: "Gaming laptop enquiry",
          message: "I need a gaming laptop.",
        }),
        createMessage({
          id: "MSG002",
          name: "Priya Reddy",
          email: "priya@example.com",
          subject: "Order status",
          message: "Please check my order.",
        }),
      ]);
    });

    it("should search by sender name", () => {
      render(<AdminContactMessages />);

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "Rahul" } }
      );

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
      expect(screen.queryByText("Priya Reddy")).not.toBeInTheDocument();
    });

    it("should search by email", () => {
      render(<AdminContactMessages />);

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "priya@example.com" } }
      );

      expect(screen.getByText("Priya Reddy")).toBeInTheDocument();
      expect(screen.queryByText("Rahul Sharma")).not.toBeInTheDocument();
    });

    it("should search by subject", () => {
      render(<AdminContactMessages />);

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "Gaming laptop" } }
      );

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
      expect(screen.queryByText("Priya Reddy")).not.toBeInTheDocument();
    });

    it("should search by message content", () => {
      render(<AdminContactMessages />);

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "check my order" } }
      );

      expect(screen.getByText("Priya Reddy")).toBeInTheDocument();
      expect(screen.queryByText("Rahul Sharma")).not.toBeInTheDocument();
    });

    it("should search by message ID", () => {
      render(<AdminContactMessages />);

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "MSG002" } }
      );

      expect(screen.getByText("Priya Reddy")).toBeInTheDocument();
      expect(screen.queryByText("Rahul Sharma")).not.toBeInTheDocument();
    });

    it("should perform case-insensitive searches", () => {
      render(<AdminContactMessages />);

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "RAHUL" } }
      );

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    });

    it("should ignore leading and trailing spaces", () => {
      render(<AdminContactMessages />);

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "  Rahul  " } }
      );

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    });

    it("should show no matching messages for an invalid search", () => {
      render(<AdminContactMessages />);

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "not-found" } }
      );

      expect(
        screen.getByRole("heading", {
          name: "No matching messages",
        })
      ).toBeInTheDocument();
    });

    it("should update the filtered message count", () => {
      render(<AdminContactMessages />);

      fireEvent.change(
        screen.getByRole("searchbox"),
        { target: { value: "Rahul" } }
      );

      expect(screen.getByText("1 of 2 messages")).toBeInTheDocument();
    });
  });

  // =============================================
  // 5. FILTER MESSAGES
  // =============================================

  describe("Filter Messages", () => {
    beforeEach(() => {
      saveMessages([
        createMessage({ id: "MSG001", status: "New" }),
        createMessage({
          id: "MSG002",
          name: "Priya Reddy",
          subject: "Order question",
          status: "Read",
        }),
        createMessage({
          id: "MSG003",
          name: "Amit Kumar",
          subject: "Product feedback",
          status: "Resolved",
        }),
      ]);
    });

    it("should display all messages by default", () => {
      render(<AdminContactMessages />);

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
      expect(screen.getByText("Priya Reddy")).toBeInTheDocument();
      expect(screen.getByText("Amit Kumar")).toBeInTheDocument();
    });

    it("should filter New messages", () => {
      render(<AdminContactMessages />);

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Filter contact messages by status",
        }),
        { target: { value: "New" } }
      );

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
      expect(screen.queryByText("Priya Reddy")).not.toBeInTheDocument();
      expect(screen.queryByText("Amit Kumar")).not.toBeInTheDocument();
    });

    it("should filter Read messages", () => {
      render(<AdminContactMessages />);

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Filter contact messages by status",
        }),
        { target: { value: "Read" } }
      );

      expect(screen.getByText("Priya Reddy")).toBeInTheDocument();
      expect(screen.queryByText("Rahul Sharma")).not.toBeInTheDocument();
    });

    it("should filter Resolved messages", () => {
      render(<AdminContactMessages />);

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Filter contact messages by status",
        }),
        { target: { value: "Resolved" } }
      );

      expect(screen.getByText("Amit Kumar")).toBeInTheDocument();
      expect(screen.queryByText("Rahul Sharma")).not.toBeInTheDocument();
    });

    it("should display all messages when All statuses is selected", () => {
      render(<AdminContactMessages />);

      const filter = screen.getByRole("combobox", {
        name: "Filter contact messages by status",
      });

      fireEvent.change(filter, {
        target: { value: "New" },
      });

      fireEvent.change(filter, {
        target: { value: "All" },
      });

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
      expect(screen.getByText("Priya Reddy")).toBeInTheDocument();
      expect(screen.getByText("Amit Kumar")).toBeInTheDocument();
    });

    it("should display the filtered message count", () => {
      render(<AdminContactMessages />);

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Filter contact messages by status",
        }),
        { target: { value: "Read" } }
      );

      expect(screen.getByText("1 of 3 messages")).toBeInTheDocument();
    });
  });

  // =============================================
  // 6. MESSAGE SORTING
  // =============================================

  describe("Message Sorting", () => {
    it("should display newest messages first", () => {
      saveMessages([
        createMessage({
          id: "MSG001",
          name: "Older Sender",
          subject: "Older message",
          submittedAt: "2026-11-10T10:00:00.000Z",
        }),
        createMessage({
          id: "MSG002",
          name: "Newer Sender",
          subject: "Newer message",
          submittedAt: "2026-11-25T10:00:00.000Z",
        }),
      ]);

      render(<AdminContactMessages />);

      const cards = document.querySelectorAll(".acm-message-card");

      expect(cards).toHaveLength(2);

      expect(
        cards[0].querySelector(".acm-message-subject").textContent
      ).toBe("Newer message");

      expect(
        cards[1].querySelector(".acm-message-subject").textContent
      ).toBe("Older message");
    });
  });

  // =============================================
  // 7. VIEW MESSAGE DETAILS
  // =============================================

  describe("View Message Details", () => {
    beforeEach(() => {
      saveMessages([createMessage()]);
    });

    it("should open message details", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      expect(
        screen.getByRole("heading", {
          name: "Laptop enquiry",
        })
      ).toBeInTheDocument();
    });

    it("should display sender information", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      expect(
        within(getDetailPanel()).getByText("Rahul Sharma")
      ).toBeInTheDocument();
    });

    it("should display sender email with a mailto link", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      expect(
        within(getDetailPanel()).getByRole("link", {
          name: "rahul@example.com",
        })
      ).toHaveAttribute("href", "mailto:rahul@example.com");
    });

    it("should display the message ID", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      expect(
        within(getDetailPanel()).getByText("MSG001")
      ).toBeInTheDocument();
    });

    it("should display the message content", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      expect(
        within(getDetailPanel()).getByText(
          "I want to know more about gaming laptops."
        )
      ).toBeInTheDocument();
    });

    it("should mark a New message as Read when opened", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      expect(getMessages()[0].status).toBe("Read");
    });

    it("should display a notice when a New message is opened", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      expect(screen.getByRole("status")).toHaveTextContent(
        "Message opened and marked as read."
      );
    });

    it("should not change an already Read message", () => {
      saveMessages([createMessage({ status: "Read" })]);

      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      expect(getMessages()[0].status).toBe("Read");
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("should close message details", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Close message details",
        })
      );

      expect(
        document.querySelector(".acm-detail")
      ).toBeNull();
    });

    it("should display the status selector", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      expect(
        within(getDetailPanel()).getByLabelText("Status")
      ).toBeInTheDocument();
    });
  });

  // =============================================
  // 8. UPDATE MESSAGE STATUS
  // =============================================

  describe("Update Message Status", () => {
    beforeEach(() => {
      saveMessages([createMessage()]);
    });

    it("should update status to Read", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      fireEvent.change(screen.getByLabelText("Status"), {
        target: { value: "Read" },
      });

      expect(getMessages()[0].status).toBe("Read");
    });

    it("should update status to Resolved", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      fireEvent.change(screen.getByLabelText("Status"), {
        target: { value: "Resolved" },
      });

      expect(getMessages()[0].status).toBe("Resolved");
    });

    it("should update status to New", () => {
      saveMessages([createMessage({ status: "Resolved" })]);

      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      fireEvent.change(screen.getByLabelText("Status"), {
        target: { value: "New" },
      });

      expect(getMessages()[0].status).toBe("New");
    });

    it("should display a success notice after updating status", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      fireEvent.change(screen.getByLabelText("Status"), {
        target: { value: "Resolved" },
      });

      expect(screen.getByRole("status")).toHaveTextContent(
        "Message marked as resolved."
      );
    });

    it("should update the status badge", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      fireEvent.change(screen.getByLabelText("Status"), {
        target: { value: "Resolved" },
      });

      expect(
        within(getMessageCard("Laptop enquiry")).getByText("Resolved")
      ).toBeInTheDocument();
    });

    it("should update statistics after changing status", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      fireEvent.change(screen.getByLabelText("Status"), {
        target: { value: "Resolved" },
      });

      expect(
        within(getStatCard("New")).getByText("0")
      ).toBeInTheDocument();

      expect(
        within(getStatCard("Resolved")).getByText("1")
      ).toBeInTheDocument();
    });
  });

  // =============================================
  // 9. DELETE MESSAGES
  // =============================================

  describe("Delete Messages", () => {
    beforeEach(() => {
      saveMessages([
        createMessage(),
        createMessage({
          id: "MSG002",
          name: "Priya Reddy",
          email: "priya@example.com",
          subject: "Order question",
        }),
      ]);
    });

    it("should display the delete button in message details", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      expect(
        within(getDetailPanel()).getByRole("button", {
          name: /Delete Message/i,
        })
      ).toBeInTheDocument();
    });

    it("should ask for confirmation before deleting", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      clickDetailDelete();

      expect(window.confirm).toHaveBeenCalledWith(
        "Delete this contact message? This action cannot be undone."
      );
    });

    it("should delete a message after confirmation", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      clickDetailDelete();

      expect(getMessages()).toHaveLength(1);
      expect(getMessages()[0].id).toBe("MSG002");
    });

    it("should remove the deleted message from the list", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      clickDetailDelete();

      expect(
        screen.queryByText("Laptop enquiry", {
          selector: ".acm-message-subject",
        })
      ).not.toBeInTheDocument();
    });

    it("should close details after deleting the selected message", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      clickDetailDelete();

      expect(
        document.querySelector(".acm-detail")
      ).toBeNull();
    });

    it("should not delete when confirmation is cancelled", () => {
      window.confirm.mockReturnValue(false);

      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      clickDetailDelete();

      expect(getMessages()).toHaveLength(2);
    });

    it("should delete a message directly from the list", () => {
      render(<AdminContactMessages />);

      fireEvent.click(
        screen.getByRole("button", {
          name: "Delete message from Rahul Sharma",
        })
      );

      expect(getMessages()).toHaveLength(1);
      expect(getMessages()[0].id).toBe("MSG002");
    });

    it("should display a success notice after deletion", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      clickDetailDelete();

      expect(screen.getByRole("status")).toHaveTextContent(
        "Contact message deleted."
      );
    });

    it("should update the total count after deletion", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      clickDetailDelete();

      expect(
        within(getStatCard("Total Messages")).getByText("1")
      ).toBeInTheDocument();
    });

    it("should preserve the other messages after deletion", () => {
      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      clickDetailDelete();

      expect(screen.getByText("Priya Reddy")).toBeInTheDocument();
    });
  });

  // =============================================
  // 10. NOTICE HANDLING
  // =============================================

  describe("Notice Handling", () => {
    it("should display a notice after opening a New message", () => {
      saveMessages([createMessage()]);

      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      expect(screen.getByRole("status")).toBeInTheDocument();
    });

    it("should dismiss a notice", () => {
      saveMessages([createMessage()]);

      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Dismiss notice",
        })
      );

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("should clear the notice text after dismissal", () => {
      saveMessages([createMessage()]);

      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Dismiss notice",
        })
      );

      expect(
        screen.queryByText("Message opened and marked as read.")
      ).not.toBeInTheDocument();
    });
  });

  // =============================================
  // 11. REFRESH AND BROWSER EVENTS
  // =============================================

  describe("Refresh and Browser Events", () => {
    it("should reload messages when Refresh is clicked", () => {
      render(<AdminContactMessages />);

      saveMessages([createMessage()]);

      fireEvent.click(
        screen.getByRole("button", {
          name: /Refresh/i,
        })
      );

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    });

    it("should refresh messages on a storage event for the same key", () => {
      render(<AdminContactMessages />);

      saveMessages([createMessage()]);

      fireEvent(
        window,
        new StorageEvent("storage", {
          key: STORAGE_KEY,
        })
      );

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    });

    it("should refresh messages when the storage event key is null", () => {
      render(<AdminContactMessages />);

      saveMessages([createMessage()]);

      fireEvent(
        window,
        new StorageEvent("storage", {
          key: null,
        })
      );

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    });

    it("should ignore storage events for unrelated keys", () => {
      render(<AdminContactMessages />);

      saveMessages([createMessage()]);

      fireEvent(
        window,
        new StorageEvent("storage", {
          key: "unrelated-storage-key",
        })
      );

      expect(
        screen.queryByText("Rahul Sharma")
      ).not.toBeInTheDocument();
    });

    it("should refresh messages when the window receives focus", () => {
      render(<AdminContactMessages />);

      saveMessages([createMessage()]);

      fireEvent.focus(window);

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    });
  });

  // =============================================
  // 12. PERSISTENCE AND ERROR HANDLING
  // =============================================

  describe("Persistence and Error Handling", () => {
    it("should persist status changes in localStorage", () => {
      saveMessages([createMessage()]);

      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      fireEvent.change(screen.getByLabelText("Status"), {
        target: { value: "Resolved" },
      });

      expect(getMessages()[0].status).toBe("Resolved");
    });

    it("should preserve other messages when updating one message", () => {
      saveMessages([
        createMessage(),
        createMessage({
          id: "MSG002",
          name: "Priya Reddy",
          subject: "Order question",
          status: "New",
        }),
      ]);

      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      fireEvent.change(screen.getByLabelText("Status"), {
        target: { value: "Resolved" },
      });

      const savedMessages = getMessages();

      expect(savedMessages).toHaveLength(2);
      expect(savedMessages[0].status).toBe("Resolved");
      expect(savedMessages[1].status).toBe("New");
    });

    it("should display an error notice when saving fails", () => {
      saveMessages([createMessage()]);

      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      const originalSetItem = Storage.prototype.setItem;

      vi.spyOn(Storage.prototype, "setItem").mockImplementation(
        function (key, value) {
          if (key === STORAGE_KEY) {
            throw new Error("Storage unavailable");
          }

          return originalSetItem.call(this, key, value);
        }
      );

      fireEvent.change(screen.getByLabelText("Status"), {
        target: { value: "Resolved" },
      });

      expect(screen.getByRole("status")).toHaveTextContent(
        "Unable to save the change. Please try again."
      );
    });

    it("should not update the displayed status when saving fails", () => {
      saveMessages([createMessage()]);

      render(<AdminContactMessages />);

      openMessage("Laptop enquiry");

      const originalSetItem = Storage.prototype.setItem;

      vi.spyOn(Storage.prototype, "setItem").mockImplementation(
        function (key, value) {
          if (key === STORAGE_KEY) {
            throw new Error("Storage unavailable");
          }

          return originalSetItem.call(this, key, value);
        }
      );

      fireEvent.change(screen.getByLabelText("Status"), {
        target: { value: "Resolved" },
      });

      expect(getMessages()[0].status).toBe("Read");
    });

    it("should display fallback text for missing sender information", () => {
      saveMessages([
        createMessage({
          name: "",
          email: "",
          subject: "",
          message: "",
        }),
      ]);

      render(<AdminContactMessages />);

      expect(screen.getByText("Unknown sender")).toBeInTheDocument();
      expect(screen.getByText("No email provided")).toBeInTheDocument();

      expect(
        screen.getByText("No subject", {
          selector: ".acm-message-subject",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByText("No message content.")
      ).toBeInTheDocument();
    });

    it("should display fallback text for an invalid date", () => {
      saveMessages([
        createMessage({
          submittedAt: "invalid-date",
        }),
      ]);

      render(<AdminContactMessages />);

      expect(
        screen.getByText("Date unavailable")
      ).toBeInTheDocument();
    });

    it("should display fallback text when the date is missing", () => {
      saveMessages([
        createMessage({
          submittedAt: "",
        }),
      ]);

      render(<AdminContactMessages />);

      expect(
        screen.getByText("Date unavailable")
      ).toBeInTheDocument();
    });
  });

  // =============================================
  // 13. MESSAGE STATUS STYLING
  // =============================================

  describe("Message Status Styling", () => {
    it("should apply the New status class", () => {
      saveMessages([createMessage({ status: "New" })]);

      render(<AdminContactMessages />);

      expect(
        getMessageCard("Laptop enquiry")
      ).toHaveClass("new");
    });

    it("should apply the Read status class", () => {
      saveMessages([createMessage({ status: "Read" })]);

      render(<AdminContactMessages />);

      expect(
        getMessageCard("Laptop enquiry")
      ).toHaveClass("read");
    });

    it("should apply the Resolved status class", () => {
      saveMessages([createMessage({ status: "Resolved" })]);

      render(<AdminContactMessages />);

      expect(
        getMessageCard("Laptop enquiry")
      ).toHaveClass("resolved");
    });

    it("should treat an unsupported status as New in the list", () => {
      saveMessages([createMessage({ status: "Invalid" })]);

      render(<AdminContactMessages />);

      const card = getMessageCard("Laptop enquiry");

      expect(card).toHaveClass("new");

      expect(
        within(card).getByText("New")
      ).toBeInTheDocument();
    });
  });
});
