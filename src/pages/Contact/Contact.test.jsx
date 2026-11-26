
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Contact from "./Contact";

const STORAGE_KEY = "laptophub_contact_messages";

const VALID_FORM = {
  name: "Shiva Kumar",
  email: "shiva@example.com",
  subject: "Product Enquiry",
  message: "I would like to know more about your laptops.",
};

function renderContact() {
  return render(
    <MemoryRouter>
      <Contact />
    </MemoryRouter>
  );
}

function fillContactForm(values = VALID_FORM) {
  fireEvent.change(screen.getByLabelText(/full name/i), {
    target: {
      name: "name",
      value: values.name,
    },
  });

  fireEvent.change(screen.getByLabelText(/email address/i), {
    target: {
      name: "email",
      value: values.email,
    },
  });

  fireEvent.change(screen.getByLabelText(/^subject/i), {
    target: {
      name: "subject",
      value: values.subject,
    },
  });

  fireEvent.change(screen.getByLabelText(/your message/i), {
    target: {
      name: "message",
      value: values.message,
    },
  });
}

function submitContactForm() {
  fireEvent.click(
    screen.getByRole("button", {
      name: /send message/i,
    })
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();

  // jsdom does not consistently provide scrollIntoView.
  HTMLElement.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Contact", () => {
  describe("Page rendering", () => {
    it("renders the Contact page", () => {
      renderContact();

      expect(
        screen.getByRole("heading", {
          name: /let's start a conversation/i,
        })
      ).toBeInTheDocument();
    });

    it("renders the hero eyebrow text", () => {
      renderContact();

      expect(
        screen.getByText("WE'RE HERE TO HELP")
      ).toBeInTheDocument();
    });

    it("renders the hero description", () => {
      renderContact();

      expect(
        screen.getByText(
          /have a question, suggestion, or feedback about laptophub/i
        )
      ).toBeInTheDocument();
    });

    it("renders the contact information section", () => {
      renderContact();

      expect(
        screen.getByRole("heading", {
          name: "How can we help?",
        })
      ).toBeInTheDocument();
    });

    it("renders the contact information items", () => {
      renderContact();

      expect(
        screen.getByText("Contact Form")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Submit Anytime")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Suggestions")
      ).toBeInTheDocument();
    });

    it("renders the frontend demonstration information", () => {
      renderContact();

      expect(
        screen.getByText(
          /messages are stored in your browser's localstorage/i
        )
      ).toBeInTheDocument();
    });

    it("renders the Contact Us form heading", () => {
      renderContact();

      expect(
        screen.getByRole("heading", {
          name: "Contact Us",
        })
      ).toBeInTheDocument();
    });

    it("renders all required form fields", () => {
      renderContact();

      expect(
        screen.getByLabelText(/full name/i)
      ).toBeInTheDocument();

      expect(
        screen.getByLabelText(/email address/i)
      ).toBeInTheDocument();

      expect(
        screen.getByLabelText(/^subject/i)
      ).toBeInTheDocument();

      expect(
        screen.getByLabelText(/your message/i)
      ).toBeInTheDocument();
    });

    it("renders the Send Message button", () => {
      renderContact();

      expect(
        screen.getByRole("button", {
          name: /send message/i,
        })
      ).toBeInTheDocument();
    });

    it("renders the Clear Form button", () => {
      renderContact();

      expect(
        screen.getByRole("button", {
          name: /clear form/i,
        })
      ).toBeInTheDocument();
    });

    it("renders the subject options", () => {
      renderContact();

      const subjectSelect = screen.getByLabelText(/^subject/i);

      expect(
        within(subjectSelect).getByRole("option", {
          name: "Select a subject",
        })
      ).toBeInTheDocument();

      expect(
        within(subjectSelect).getByRole("option", {
          name: "Product Enquiry",
        })
      ).toBeInTheDocument();

      expect(
        within(subjectSelect).getByRole("option", {
          name: "Order Related",
        })
      ).toBeInTheDocument();

      expect(
        within(subjectSelect).getByRole("option", {
          name: "Payment Related",
        })
      ).toBeInTheDocument();

      expect(
        within(subjectSelect).getByRole("option", {
          name: "Technical Support",
        })
      ).toBeInTheDocument();

      expect(
        within(subjectSelect).getByRole("option", {
          name: "Feedback",
        })
      ).toBeInTheDocument();

      expect(
        within(subjectSelect).getByRole("option", {
          name: "Other",
        })
      ).toBeInTheDocument();
    });

    it("renders the message character counter initially", () => {
      renderContact();

      expect(
        screen.getByText("0/1000")
      ).toBeInTheDocument();
    });

    it("renders the message length instructions", () => {
      renderContact();

      expect(
        screen.getByText(
          /minimum 10 characters and maximum 1000 characters/i
        )
      ).toBeInTheDocument();
    });
  });

  describe("Form initial state", () => {
    it("starts with empty form fields", () => {
      renderContact();

      expect(
        screen.getByLabelText(/full name/i)
      ).toHaveValue("");

      expect(
        screen.getByLabelText(/email address/i)
      ).toHaveValue("");

      expect(
        screen.getByLabelText(/^subject/i)
      ).toHaveValue("");

      expect(
        screen.getByLabelText(/your message/i)
      ).toHaveValue("");
    });

    it("does not display validation errors initially", () => {
      renderContact();

      expect(
        screen.queryByText("Full name is required.")
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText("Email address is required.")
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText("Please select a subject.")
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText("Message is required.")
      ).not.toBeInTheDocument();
    });

    it("does not display a success message initially", () => {
      renderContact();

      expect(
        screen.queryByRole("status")
      ).not.toBeInTheDocument();
    });

    it("does not display an error message initially", () => {
      renderContact();

      expect(
        screen.queryByRole("alert")
      ).not.toBeInTheDocument();
    });
  });

  describe("Name field validation", () => {
    it("shows an error when the name is empty on blur", () => {
      renderContact();

      fireEvent.blur(screen.getByLabelText(/full name/i));

      expect(
        screen.getByText("Full name is required.")
      ).toBeInTheDocument();
    });

    it("rejects a name containing only one character", () => {
      renderContact();

      const nameInput = screen.getByLabelText(/full name/i);

      fireEvent.change(nameInput, {
        target: {
          name: "name",
          value: "A",
        },
      });

      fireEvent.blur(nameInput);

      expect(
        screen.getByText(
          "Name must contain at least 2 characters."
        )
      ).toBeInTheDocument();
    });

    it("rejects a name containing invalid characters", () => {
      renderContact();

      const nameInput = screen.getByLabelText(/full name/i);

      fireEvent.change(nameInput, {
        target: {
          name: "name",
          value: "John123",
        },
      });

      fireEvent.blur(nameInput);

      expect(
        screen.getByText("Please enter a valid name.")
      ).toBeInTheDocument();
    });

    it("accepts a valid name containing spaces and punctuation", () => {
      renderContact();

      const nameInput = screen.getByLabelText(/full name/i);

      fireEvent.change(nameInput, {
        target: {
          name: "name",
          value: "John O'Connor",
        },
      });

      fireEvent.blur(nameInput);

      expect(
        screen.queryByText("Please enter a valid name.")
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText(
          "Name must contain at least 2 characters."
        )
      ).not.toBeInTheDocument();
    });

    it("accepts a valid name containing Unicode characters", () => {
      renderContact();

      const nameInput = screen.getByLabelText(/full name/i);

      fireEvent.change(nameInput, {
        target: {
          name: "name",
          value: "शिव कुमार",
        },
      });

      fireEvent.blur(nameInput);

      expect(
        screen.queryByText("Please enter a valid name.")
      ).not.toBeInTheDocument();
    });

    it("marks an invalid name input with aria-invalid", () => {
      renderContact();

      const nameInput = screen.getByLabelText(/full name/i);

      fireEvent.blur(nameInput);

      expect(nameInput).toHaveAttribute(
        "aria-invalid",
        "true"
      );
    });

    it("removes the name validation error after entering a valid name", () => {
      renderContact();

      const nameInput = screen.getByLabelText(/full name/i);

      fireEvent.blur(nameInput);

      fireEvent.change(nameInput, {
        target: {
          name: "name",
          value: "Shiva Kumar",
        },
      });

      expect(
        screen.queryByText("Full name is required.")
      ).not.toBeInTheDocument();
    });
  });

  describe("Email field validation", () => {
    it("shows an error when the email is empty on blur", () => {
      renderContact();

      fireEvent.blur(screen.getByLabelText(/email address/i));

      expect(
        screen.getByText("Email address is required.")
      ).toBeInTheDocument();
    });

    it("rejects an email without an @ symbol", () => {
      renderContact();

      const emailInput = screen.getByLabelText(/email address/i);

      fireEvent.change(emailInput, {
        target: {
          name: "email",
          value: "shivaexample.com",
        },
      });

      fireEvent.blur(emailInput);

      expect(
        screen.getByText("Please enter a valid email address.")
      ).toBeInTheDocument();
    });

    it("rejects an email without a domain extension", () => {
      renderContact();

      const emailInput = screen.getByLabelText(/email address/i);

      fireEvent.change(emailInput, {
        target: {
          name: "email",
          value: "shiva@example",
        },
      });

      fireEvent.blur(emailInput);

      expect(
        screen.getByText("Please enter a valid email address.")
      ).toBeInTheDocument();
    });

    it("accepts a valid email address", () => {
      renderContact();

      const emailInput = screen.getByLabelText(/email address/i);

      fireEvent.change(emailInput, {
        target: {
          name: "email",
          value: "shiva@example.com",
        },
      });

      fireEvent.blur(emailInput);

      expect(
        screen.queryByText("Please enter a valid email address.")
      ).not.toBeInTheDocument();
    });

    it("marks an invalid email input with aria-invalid", () => {
      renderContact();

      const emailInput = screen.getByLabelText(/email address/i);

      fireEvent.change(emailInput, {
        target: {
          name: "email",
          value: "invalid-email",
        },
      });

      fireEvent.blur(emailInput);

      expect(emailInput).toHaveAttribute(
        "aria-invalid",
        "true"
      );
    });
  });

  describe("Subject field validation", () => {
    it("shows an error when no subject is selected", () => {
      renderContact();

      fireEvent.blur(screen.getByLabelText(/^subject/i));

      expect(
        screen.getByText("Please select a subject.")
      ).toBeInTheDocument();
    });

    it("accepts a valid subject", () => {
      renderContact();

      const subjectSelect = screen.getByLabelText(/^subject/i);

      fireEvent.change(subjectSelect, {
        target: {
          name: "subject",
          value: "Feedback",
        },
      });

      fireEvent.blur(subjectSelect);

      expect(
        screen.queryByText("Please select a subject.")
      ).not.toBeInTheDocument();

      expect(subjectSelect).toHaveValue("Feedback");
    });

    it("rejects an invalid subject value", () => {
      renderContact();

      const subjectSelect = screen.getByLabelText(/^subject/i);

      fireEvent.change(subjectSelect, {
        target: {
          name: "subject",
          value: "Invalid Subject",
        },
      });

      fireEvent.blur(subjectSelect);

      // The component uses the same validation message
      // for empty and invalid subject values.
      expect(
        screen.getByText("Please select a subject.")
      ).toBeInTheDocument();

      expect(subjectSelect).toHaveAttribute(
        "aria-invalid",
        "true"
      );
    });
  });

  describe("Message field validation", () => {
    it("shows an error when the message is empty on blur", () => {
      renderContact();

      fireEvent.blur(screen.getByLabelText(/your message/i));

      expect(
        screen.getByText("Message is required.")
      ).toBeInTheDocument();
    });

    it("rejects a message shorter than 10 characters", () => {
      renderContact();

      const messageInput = screen.getByLabelText(/your message/i);

      fireEvent.change(messageInput, {
        target: {
          name: "message",
          value: "Too short",
        },
      });

      fireEvent.blur(messageInput);

      expect(
        screen.getByText(
          "Message must contain at least 10 characters."
        )
      ).toBeInTheDocument();
    });

    it("accepts a message containing exactly 10 characters", () => {
      renderContact();

      const messageInput = screen.getByLabelText(/your message/i);

      fireEvent.change(messageInput, {
        target: {
          name: "message",
          value: "1234567890",
        },
      });

      fireEvent.blur(messageInput);

      expect(
        screen.queryByText(
          "Message must contain at least 10 characters."
        )
      ).not.toBeInTheDocument();
    });

    it("updates the message character counter", () => {
      renderContact();

      const messageInput = screen.getByLabelText(/your message/i);

      fireEvent.change(messageInput, {
        target: {
          name: "message",
          value: "Hello LaptopHub",
        },
      });

      expect(
        screen.getByText("15/1000")
      ).toBeInTheDocument();
    });

    it("does not allow more than 1000 message characters", () => {
      renderContact();

      const messageInput = screen.getByLabelText(/your message/i);
      const longMessage = "a".repeat(1100);

      fireEvent.change(messageInput, {
        target: {
          name: "message",
          value: longMessage,
        },
      });

      expect(messageInput).toHaveValue("a".repeat(1000));

      expect(
        screen.getByText("1000/1000")
      ).toBeInTheDocument();
    });

    it("applies the character limit styling at 1000 characters", () => {
      renderContact();

      const messageInput = screen.getByLabelText(/your message/i);

      fireEvent.change(messageInput, {
        target: {
          name: "message",
          value: "a".repeat(1000),
        },
      });

      expect(
        screen.getByText("1000/1000")
      ).toHaveClass("contact-count-limit");
    });

    it("marks an invalid message with aria-invalid", () => {
      renderContact();

      const messageInput = screen.getByLabelText(/your message/i);

      fireEvent.change(messageInput, {
        target: {
          name: "message",
          value: "Short",
        },
      });

      fireEvent.blur(messageInput);

      expect(messageInput).toHaveAttribute(
        "aria-invalid",
        "true"
      );
    });
  });

  describe("Form submission validation", () => {
    it("does not submit an empty form", () => {
      renderContact();

      submitContactForm();

      expect(
        screen.getByText("Full name is required.")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Email address is required.")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Please select a subject.")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Message is required.")
      ).toBeInTheDocument();

      expect(
        screen.queryByRole("status")
      ).not.toBeInTheDocument();
    });

    it("marks all fields as invalid when submitting an empty form", () => {
      renderContact();

      submitContactForm();

      expect(
        screen.getByLabelText(/full name/i)
      ).toHaveAttribute("aria-invalid", "true");

      expect(
        screen.getByLabelText(/email address/i)
      ).toHaveAttribute("aria-invalid", "true");

      expect(
        screen.getByLabelText(/^subject/i)
      ).toHaveAttribute("aria-invalid", "true");

      expect(
        screen.getByLabelText(/your message/i)
      ).toHaveAttribute("aria-invalid", "true");
    });

    it("focuses the first invalid field after submission", () => {
      renderContact();

      submitContactForm();

      expect(
        screen.getByLabelText(/full name/i)
      ).toHaveFocus();
    });

    it("does not save an invalid form to localStorage", () => {
      const setItemSpy = vi.spyOn(Storage.prototype, "setItem");

      renderContact();

      submitContactForm();

      expect(setItemSpy).not.toHaveBeenCalledWith(
        STORAGE_KEY,
        expect.any(String)
      );
    });

    it("submits a valid contact form successfully", () => {
      renderContact();

      fillContactForm();

      submitContactForm();

      expect(
        screen.getByRole("status")
      ).toHaveTextContent(
        "Thank you, Shiva Kumar! Your message has been saved successfully."
      );
    });

    it("saves the submitted contact message to localStorage", () => {
      renderContact();

      fillContactForm();

      submitContactForm();

      const savedMessages = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      );

      expect(savedMessages).toHaveLength(1);

      expect(savedMessages[0]).toMatchObject({
        name: "Shiva Kumar",
        email: "shiva@example.com",
        subject: "Product Enquiry",
        message: "I would like to know more about your laptops.",
        status: "New",
      });
    });

    it("generates a message ID when submitting the form", () => {
      renderContact();

      fillContactForm();

      submitContactForm();

      const savedMessages = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      );

      expect(savedMessages[0].id).toMatch(/^MSG-\d+$/);
    });

    it("saves a submission timestamp", () => {
      renderContact();

      fillContactForm();

      submitContactForm();

      const savedMessages = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      );

      expect(
        new Date(savedMessages[0].submittedAt).toString()
      ).not.toBe("Invalid Date");
    });

    it("trims whitespace from the submitted name", () => {
      renderContact();

      fillContactForm({
        ...VALID_FORM,
        name: "  Shiva Kumar  ",
      });

      submitContactForm();

      const savedMessages = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      );

      expect(savedMessages[0].name).toBe("Shiva Kumar");
    });

    it("trims whitespace and converts the email to lowercase", () => {
      renderContact();

      fillContactForm({
        ...VALID_FORM,
        email: "  SHIVA@EXAMPLE.COM  ",
      });

      submitContactForm();

      const savedMessages = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      );

      expect(savedMessages[0].email).toBe(
        "shiva@example.com"
      );
    });

    it("trims whitespace from the message before saving", () => {
      renderContact();

      fillContactForm({
        ...VALID_FORM,
        subject: "Feedback",
        message: "  This is a valid contact message.  ",
      });

      submitContactForm();

      const savedMessages = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      );

      expect(savedMessages).not.toBeNull();
      expect(savedMessages).toHaveLength(1);
      expect(savedMessages[0].subject).toBe("Feedback");
      expect(savedMessages[0].message).toBe(
        "This is a valid contact message."
      );
    });

    it("clears the form after successful submission", () => {
      renderContact();

      fillContactForm();

      submitContactForm();

      expect(
        screen.getByLabelText(/full name/i)
      ).toHaveValue("");

      expect(
        screen.getByLabelText(/email address/i)
      ).toHaveValue("");

      expect(
        screen.getByLabelText(/^subject/i)
      ).toHaveValue("");

      expect(
        screen.getByLabelText(/your message/i)
      ).toHaveValue("");
    });

    it("clears validation errors after successful submission", () => {
      renderContact();

      submitContactForm();

      expect(
        screen.getByText("Full name is required.")
      ).toBeInTheDocument();

      fillContactForm();

      submitContactForm();

      expect(
        screen.queryByText("Full name is required.")
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText("Email address is required.")
      ).not.toBeInTheDocument();
    });

    it("preserves previously saved messages", () => {
      const previousMessage = {
        id: "MSG-OLD",
        name: "Previous User",
        email: "previous@example.com",
        subject: "Feedback",
        message: "This is an older saved message.",
        status: "New",
        submittedAt: "2026-01-01T10:00:00.000Z",
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([previousMessage])
      );

      renderContact();

      fillContactForm();

      submitContactForm();

      const savedMessages = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      );

      expect(savedMessages).toHaveLength(2);

      expect(savedMessages[0].name).toBe("Shiva Kumar");

      expect(savedMessages[1]).toEqual(previousMessage);
    });

    it("saves the newest message before previously saved messages", () => {
      const previousMessage = {
        id: "MSG-OLD",
        name: "Previous User",
        email: "previous@example.com",
        subject: "Feedback",
        message: "This is an older saved message.",
        status: "New",
        submittedAt: "2026-01-01T10:00:00.000Z",
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([previousMessage])
      );

      renderContact();

      fillContactForm();

      submitContactForm();

      const savedMessages = JSON.parse(
        localStorage.getItem(STORAGE_KEY)
      );

      expect(savedMessages[0].id).not.toBe("MSG-OLD");

      expect(savedMessages[1].id).toBe("MSG-OLD");
    });
  });

  describe("LocalStorage error handling", () => {
    it("displays an error when saved message data contains invalid JSON", () => {
      const consoleErrorSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      localStorage.setItem(STORAGE_KEY, "{invalid json");

      renderContact();

      fillContactForm();

      submitContactForm();

      expect(
        screen.getByRole("alert")
      ).toHaveTextContent(
        "Saved message data could not be read. Please try again."
      );

      consoleErrorSpy.mockRestore();
    });

    it("displays an error when localStorage saving fails", () => {
      const consoleErrorSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      const setItemSpy = vi
        .spyOn(Storage.prototype, "setItem")
        .mockImplementation(() => {
          throw new Error("Storage is unavailable.");
        });

      renderContact();

      fillContactForm();

      submitContactForm();

      expect(
        screen.getByRole("alert")
      ).toHaveTextContent("Storage is unavailable.");

      expect(setItemSpy).toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });

    it("does not clear the form when saving fails", () => {
      vi.spyOn(console, "error").mockImplementation(() => {});

      vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("Storage is unavailable.");
      });

      renderContact();

      fillContactForm();

      submitContactForm();

      expect(
        screen.getByLabelText(/full name/i)
      ).toHaveValue("Shiva Kumar");

      expect(
        screen.getByLabelText(/email address/i)
      ).toHaveValue("shiva@example.com");
    });

    it("allows the user to retry after a storage error", () => {
      vi.spyOn(console, "error").mockImplementation(() => {});

      const setItemSpy = vi
        .spyOn(Storage.prototype, "setItem")
        .mockImplementationOnce(() => {
          throw new Error("Storage is unavailable.");
        });

      renderContact();

      fillContactForm();

      submitContactForm();

      expect(
        screen.getByRole("alert")
      ).toBeInTheDocument();

      setItemSpy.mockRestore();

      submitContactForm();

      expect(
        screen.getByRole("status")
      ).toHaveTextContent(/message has been saved successfully/i);
    });
  });

  describe("Form reset functionality", () => {
    it("clears all form fields when Clear Form is clicked", () => {
      renderContact();

      fillContactForm();

      fireEvent.click(
        screen.getByRole("button", {
          name: /clear form/i,
        })
      );

      expect(
        screen.getByLabelText(/full name/i)
      ).toHaveValue("");

      expect(
        screen.getByLabelText(/email address/i)
      ).toHaveValue("");

      expect(
        screen.getByLabelText(/^subject/i)
      ).toHaveValue("");

      expect(
        screen.getByLabelText(/your message/i)
      ).toHaveValue("");
    });

    it("clears validation errors when Clear Form is clicked", () => {
      renderContact();

      submitContactForm();

      expect(
        screen.getByText("Full name is required.")
      ).toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", {
          name: /clear form/i,
        })
      );

      expect(
        screen.queryByText("Full name is required.")
      ).not.toBeInTheDocument();
    });

    it("clears the success message when Clear Form is clicked", () => {
      renderContact();

      fillContactForm();

      submitContactForm();

      expect(
        screen.getByRole("status")
      ).toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", {
          name: /clear form/i,
        })
      );

      expect(
        screen.queryByRole("status")
      ).not.toBeInTheDocument();
    });

    it("does not remove previously saved messages when the form is cleared", () => {
      renderContact();

      fillContactForm();

      submitContactForm();

      const savedBeforeReset = localStorage.getItem(STORAGE_KEY);

      fireEvent.click(
        screen.getByRole("button", {
          name: /clear form/i,
        })
      );

      expect(
        localStorage.getItem(STORAGE_KEY)
      ).toBe(savedBeforeReset);
    });
  });

  describe("FAQ section", () => {
    it("renders the FAQ section heading", () => {
      renderContact();

      expect(
        screen.getByRole("heading", {
          name: "Frequently Asked Questions",
        })
      ).toBeInTheDocument();
    });

    it("renders the FAQ description", () => {
      renderContact();

      expect(
        screen.getByText(
          /find answers to some common questions about laptophub/i
        )
      ).toBeInTheDocument();
    });

    it("renders all five FAQ questions", () => {
      renderContact();

      expect(
        screen.getByRole("button", {
          name: /how can i find the right laptop/i,
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", {
          name: /can i compare different laptops/i,
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", {
          name: /how can i track my order/i,
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", {
          name: /can i save products for later/i,
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", {
          name: /how do i contact laptophub support/i,
        })
      ).toBeInTheDocument();
    });

    it("opens the first FAQ by default", () => {
      renderContact();

      const firstFAQ = screen.getByRole("button", {
        name: /how can i find the right laptop/i,
      });

      expect(firstFAQ).toHaveAttribute(
        "aria-expanded",
        "true"
      );

      expect(
        screen.getByText(
          /explore our laptop categories, use product filters/i
        )
      ).toBeInTheDocument();
    });

    it("closes the initially open FAQ when clicked", () => {
      renderContact();

      const firstFAQ = screen.getByRole("button", {
        name: /how can i find the right laptop/i,
      });

      fireEvent.click(firstFAQ);

      expect(firstFAQ).toHaveAttribute(
        "aria-expanded",
        "false"
      );

      expect(
        screen.queryByText(
          /explore our laptop categories, use product filters/i
        )
      ).not.toBeInTheDocument();
    });

    it("opens another FAQ when clicked", () => {
      renderContact();

      const secondFAQ = screen.getByRole("button", {
        name: /can i compare different laptops/i,
      });

      fireEvent.click(secondFAQ);

      expect(secondFAQ).toHaveAttribute(
        "aria-expanded",
        "true"
      );

      expect(
        screen.getByText(
          /add laptops to your compare list/i
        )
      ).toBeInTheDocument();
    });

    it("closes the previously open FAQ when another FAQ is opened", () => {
      renderContact();

      const firstFAQ = screen.getByRole("button", {
        name: /how can i find the right laptop/i,
      });

      const secondFAQ = screen.getByRole("button", {
        name: /can i compare different laptops/i,
      });

      expect(firstFAQ).toHaveAttribute(
        "aria-expanded",
        "true"
      );

      fireEvent.click(secondFAQ);

      expect(firstFAQ).toHaveAttribute(
        "aria-expanded",
        "false"
      );

      expect(secondFAQ).toHaveAttribute(
        "aria-expanded",
        "true"
      );
    });

    it("closes an FAQ when its open question is clicked again", () => {
      renderContact();

      const firstFAQ = screen.getByRole("button", {
        name: /how can i find the right laptop/i,
      });

      fireEvent.click(firstFAQ);

      fireEvent.click(
        screen.getByRole("button", {
          name: /can i compare different laptops/i,
        })
      );

      const secondFAQ = screen.getByRole("button", {
        name: /can i compare different laptops/i,
      });

      fireEvent.click(secondFAQ);

      expect(secondFAQ).toHaveAttribute(
        "aria-expanded",
        "false"
      );
    });

    it("renders the correct answer for the order tracking FAQ", () => {
      renderContact();

      fireEvent.click(
        screen.getByRole("button", {
          name: /how can i track my order/i,
        })
      );

      expect(
        screen.getByText(
          /visit my orders after logging in/i
        )
      ).toBeInTheDocument();
    });

    it("renders the correct answer for the wishlist FAQ", () => {
      renderContact();

      fireEvent.click(
        screen.getByRole("button", {
          name: /can i save products for later/i,
        })
      );

      expect(
        screen.getByText(
          /use the wishlist option on a product/i
        )
      ).toBeInTheDocument();
    });

    it("renders the correct answer for the support FAQ", () => {
      renderContact();

      fireEvent.click(
        screen.getByRole("button", {
          name: /how do i contact laptophub support/i,
        })
      );

      expect(
        screen.getByText(
          /complete the contact form on this page/i
        )
      ).toBeInTheDocument();
    });

    it("sets the FAQ answer relationship through aria-controls", () => {
      renderContact();

      const firstFAQ = screen.getByRole("button", {
        name: /how can i find the right laptop/i,
      });

      expect(firstFAQ).toHaveAttribute(
        "aria-controls",
        "contact-faq-answer-0"
      );

      expect(
        document.getElementById("contact-faq-answer-0")
      ).toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("associates the name field with its label", () => {
      renderContact();

      expect(
        screen.getByLabelText(/full name/i)
      ).toHaveAttribute("id", "contact-name");
    });

    it("associates the email field with its label", () => {
      renderContact();

      expect(
        screen.getByLabelText(/email address/i)
      ).toHaveAttribute("id", "contact-email");
    });

    it("associates the subject field with its label", () => {
      renderContact();

      expect(
        screen.getByLabelText(/^subject/i)
      ).toHaveAttribute("id", "contact-subject");
    });

    it("associates the message field with its label", () => {
      renderContact();

      expect(
        screen.getByLabelText(/your message/i)
      ).toHaveAttribute("id", "contact-message");
    });

    it("uses a polite live region for success messages", () => {
      renderContact();

      fillContactForm();

      submitContactForm();

      expect(
        screen.getByRole("status")
      ).toHaveAttribute("aria-live", "polite");
    });

    it("uses an assertive live region for error messages", () => {
      vi.spyOn(console, "error").mockImplementation(() => {});

      vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("Storage error");
      });

      renderContact();

      fillContactForm();

      submitContactForm();

      expect(
        screen.getByRole("alert")
      ).toHaveAttribute("aria-live", "assertive");
    });

    it("uses aria-expanded on FAQ buttons", () => {
      renderContact();

      const firstFAQ = screen.getByRole("button", {
        name: /how can i find the right laptop/i,
      });

      expect(firstFAQ).toHaveAttribute(
        "aria-expanded",
        "true"
      );
    });
  });
});
