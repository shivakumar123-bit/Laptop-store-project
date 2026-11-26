
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  createEvent,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AdminLogin from "./AdminLogin";

const { mockNavigate } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const ADMIN_EMAIL = "admin@laptophub.com";
const ADMIN_PASSWORD = "Admin@123";
const AUTH_KEY = "laptophub_admin_authenticated";

function renderAdminLogin() {
  return render(
    <MemoryRouter>
      <AdminLogin />
    </MemoryRouter>
  );
}

function getEmailInput() {
  return screen.getByLabelText("Admin Email");
}

function getPasswordInput() {
  return screen.getByLabelText("Password");
}

function getBrandLink() {
  return document.querySelector(".admin-login-brand");
}

function enterCredentials(email, password) {
  fireEvent.change(getEmailInput(), {
    target: { value: email },
  });

  fireEvent.change(getPasswordInput(), {
    target: { value: password },
  });
}

function submitForm() {
  fireEvent.click(
    screen.getByRole("button", {
      name: /sign in to dashboard/i,
    })
  );
}

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  sessionStorage.clear();
});

describe("AdminLogin", () => {
  describe("Rendering", () => {
    it("renders the admin login page", () => {
      renderAdminLogin();

      expect(
        screen.getByRole("heading", { name: "Admin Login" })
      ).toBeInTheDocument();
    });

    it("renders the LaptopHub brand", () => {
      renderAdminLogin();

      expect(screen.getByText("LaptopHub")).toBeInTheDocument();
    });

    it("renders the login subtitle", () => {
      renderAdminLogin();

      expect(
        screen.getByText("Sign in to manage your LaptopHub store.")
      ).toBeInTheDocument();
    });

    it("renders the admin email label", () => {
      renderAdminLogin();

      expect(screen.getByText("Admin Email")).toBeInTheDocument();
    });

    it("renders the password label", () => {
      renderAdminLogin();

      expect(getPasswordInput()).toBeInTheDocument();
    });

    it("renders the email placeholder", () => {
      renderAdminLogin();

      expect(
        screen.getByPlaceholderText("Enter admin email")
      ).toBeInTheDocument();
    });

    it("renders the password placeholder", () => {
      renderAdminLogin();

      expect(
        screen.getByPlaceholderText("Enter admin password")
      ).toBeInTheDocument();
    });

    it("renders the sign-in button", () => {
      renderAdminLogin();

      expect(
        screen.getByRole("button", {
          name: /sign in to dashboard/i,
        })
      ).toBeInTheDocument();
    });

    it("renders the demo credentials section", () => {
      renderAdminLogin();

      expect(screen.getByText("Demo credentials")).toBeInTheDocument();
      expect(
        screen.getByText(`Email: ${ADMIN_EMAIL}`)
      ).toBeInTheDocument();
      expect(
        screen.getByText(`Password: ${ADMIN_PASSWORD}`)
      ).toBeInTheDocument();
    });

    it("renders the back to LaptopHub link", () => {
      renderAdminLogin();

      expect(
        screen.getByRole("link", {
          name: /back to laptophub/i,
        })
      ).toHaveAttribute("href", "/");
    });

    it("renders the brand link pointing to home", () => {
      renderAdminLogin();

      expect(getBrandLink()).toHaveAttribute("href", "/");
    });

    it("does not display an error initially", () => {
      renderAdminLogin();

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("starts with an empty email field", () => {
      renderAdminLogin();

      expect(getEmailInput()).toHaveValue("");
    });

    it("starts with an empty password field", () => {
      renderAdminLogin();

      expect(getPasswordInput()).toHaveValue("");
    });

    it("starts with password hidden", () => {
      renderAdminLogin();

      expect(getPasswordInput()).toHaveAttribute("type", "password");
    });
  });

  describe("Input handling", () => {
    it("allows entering an email address", () => {
      renderAdminLogin();

      fireEvent.change(getEmailInput(), {
        target: { value: ADMIN_EMAIL },
      });

      expect(getEmailInput()).toHaveValue(ADMIN_EMAIL);
    });

    it("allows entering a password", () => {
      renderAdminLogin();

      fireEvent.change(getPasswordInput(), {
        target: { value: ADMIN_PASSWORD },
      });

      expect(getPasswordInput()).toHaveValue(ADMIN_PASSWORD);
    });

    it("updates the email field when changed", () => {
      renderAdminLogin();

      fireEvent.change(getEmailInput(), {
        target: { value: "newadmin@example.com" },
      });

      expect(getEmailInput()).toHaveValue("newadmin@example.com");
    });

    it("updates the password field when changed", () => {
      renderAdminLogin();

      fireEvent.change(getPasswordInput(), {
        target: { value: "NewPassword@123" },
      });

      expect(getPasswordInput()).toHaveValue("NewPassword@123");
    });

    it("marks the email input as required", () => {
      renderAdminLogin();

      expect(getEmailInput()).toBeRequired();
    });

    it("marks the password input as required", () => {
      renderAdminLogin();

      expect(getPasswordInput()).toBeRequired();
    });

    it("uses username autocomplete for email", () => {
      renderAdminLogin();

      expect(getEmailInput()).toHaveAttribute(
        "autoComplete",
        "username"
      );
    });

    it("uses current-password autocomplete", () => {
      renderAdminLogin();

      expect(getPasswordInput()).toHaveAttribute(
        "autoComplete",
        "current-password"
      );
    });

    it("uses email input type", () => {
      renderAdminLogin();

      expect(getEmailInput()).toHaveAttribute("type", "email");
    });
  });

  describe("Password visibility", () => {
    it("renders the show password button initially", () => {
      renderAdminLogin();

      expect(
        screen.getByRole("button", { name: "Show password" })
      ).toBeInTheDocument();
    });

    it("shows the password when show password is clicked", () => {
      renderAdminLogin();

      fireEvent.change(getPasswordInput(), {
        target: { value: ADMIN_PASSWORD },
      });

      fireEvent.click(
        screen.getByRole("button", { name: "Show password" })
      );

      expect(getPasswordInput()).toHaveAttribute("type", "text");
      expect(getPasswordInput()).toHaveValue(ADMIN_PASSWORD);
    });

    it("changes the button label to hide password", () => {
      renderAdminLogin();

      fireEvent.click(
        screen.getByRole("button", { name: "Show password" })
      );

      expect(
        screen.getByRole("button", { name: "Hide password" })
      ).toBeInTheDocument();
    });

    it("hides the password when hide password is clicked", () => {
      renderAdminLogin();

      fireEvent.click(
        screen.getByRole("button", { name: "Show password" })
      );

      fireEvent.click(
        screen.getByRole("button", { name: "Hide password" })
      );

      expect(getPasswordInput()).toHaveAttribute("type", "password");
    });

    it("toggles password visibility multiple times", () => {
      renderAdminLogin();

      fireEvent.click(
        screen.getByRole("button", { name: "Show password" })
      );

      expect(getPasswordInput()).toHaveAttribute("type", "text");

      fireEvent.click(
        screen.getByRole("button", { name: "Hide password" })
      );

      expect(getPasswordInput()).toHaveAttribute("type", "password");

      fireEvent.click(
        screen.getByRole("button", { name: "Show password" })
      );

      expect(getPasswordInput()).toHaveAttribute("type", "text");
    });

    it("does not authenticate when password visibility is toggled", () => {
      renderAdminLogin();

      fireEvent.click(
        screen.getByRole("button", { name: "Show password" })
      );

      expect(mockNavigate).not.toHaveBeenCalled();
      expect(sessionStorage.getItem(AUTH_KEY)).toBeNull();
    });
  });

  describe("Successful login", () => {
    it("accepts valid admin credentials", () => {
      renderAdminLogin();

      enterCredentials(ADMIN_EMAIL, ADMIN_PASSWORD);
      submitForm();

      expect(sessionStorage.getItem(AUTH_KEY)).toBe("true");
    });

    it("navigates to the admin dashboard after successful login", () => {
      renderAdminLogin();

      enterCredentials(ADMIN_EMAIL, ADMIN_PASSWORD);
      submitForm();

      expect(mockNavigate).toHaveBeenCalledWith("/admin", {
        replace: true,
      });
    });

    it("sets admin authentication in session storage", () => {
      renderAdminLogin();

      enterCredentials(ADMIN_EMAIL, ADMIN_PASSWORD);
      submitForm();

      expect(sessionStorage.getItem(AUTH_KEY)).toBe("true");
    });

    it("accepts uppercase email addresses", () => {
      renderAdminLogin();

      enterCredentials(ADMIN_EMAIL.toUpperCase(), ADMIN_PASSWORD);
      submitForm();

      expect(sessionStorage.getItem(AUTH_KEY)).toBe("true");
      expect(mockNavigate).toHaveBeenCalledWith("/admin", {
        replace: true,
      });
    });

    it("accepts email addresses with surrounding spaces", () => {
      renderAdminLogin();

      enterCredentials(`  ${ADMIN_EMAIL}  `, ADMIN_PASSWORD);
      submitForm();

      expect(sessionStorage.getItem(AUTH_KEY)).toBe("true");
    });

    it("does not show an error after successful login", () => {
      renderAdminLogin();

      enterCredentials(ADMIN_EMAIL, ADMIN_PASSWORD);
      submitForm();

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("uses replace navigation after successful login", () => {
      renderAdminLogin();

      enterCredentials(ADMIN_EMAIL, ADMIN_PASSWORD);
      submitForm();

      expect(mockNavigate).toHaveBeenCalledWith("/admin", {
        replace: true,
      });
    });
  });

  describe("Invalid credentials", () => {
    it("shows an error for an incorrect email", () => {
      renderAdminLogin();

      enterCredentials("wrong@laptophub.com", ADMIN_PASSWORD);
      submitForm();

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Invalid admin email or password."
      );
    });

    it("shows an error for an incorrect password", () => {
      renderAdminLogin();

      enterCredentials(ADMIN_EMAIL, "WrongPassword");
      submitForm();

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Invalid admin email or password."
      );
    });

    it("shows an error when both credentials are incorrect", () => {
      renderAdminLogin();

      enterCredentials("wrong@example.com", "WrongPassword");
      submitForm();

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Invalid admin email or password."
      );
    });

    it("does not authenticate with incorrect credentials", () => {
      renderAdminLogin();

      enterCredentials(ADMIN_EMAIL, "WrongPassword");
      submitForm();

      expect(sessionStorage.getItem(AUTH_KEY)).toBeNull();
    });

    it("does not navigate with incorrect credentials", () => {
      renderAdminLogin();

      enterCredentials(ADMIN_EMAIL, "WrongPassword");
      submitForm();

      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it("rejects an email with an incorrect domain", () => {
      renderAdminLogin();

      enterCredentials("admin@example.com", ADMIN_PASSWORD);
      submitForm();

      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(sessionStorage.getItem(AUTH_KEY)).toBeNull();
    });

    it("rejects a password with incorrect casing", () => {
      renderAdminLogin();

      enterCredentials(ADMIN_EMAIL, "admin@123");
      submitForm();

      expect(screen.getByRole("alert")).toBeInTheDocument();
      expect(sessionStorage.getItem(AUTH_KEY)).toBeNull();
    });

    it("clears the previous error before checking credentials again", () => {
      renderAdminLogin();

      enterCredentials(ADMIN_EMAIL, "WrongPassword");
      submitForm();

      expect(screen.getByRole("alert")).toBeInTheDocument();

      enterCredentials(ADMIN_EMAIL, ADMIN_PASSWORD);
      submitForm();

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(sessionStorage.getItem(AUTH_KEY)).toBe("true");
    });

    it("does not authenticate when email is empty", () => {
      renderAdminLogin();

      fireEvent.change(getPasswordInput(), {
        target: { value: ADMIN_PASSWORD },
      });

      fireEvent.submit(document.querySelector("form"));

      expect(sessionStorage.getItem(AUTH_KEY)).toBeNull();
    });

    it("does not authenticate when password is empty", () => {
      renderAdminLogin();

      fireEvent.change(getEmailInput(), {
        target: { value: ADMIN_EMAIL },
      });

      fireEvent.submit(document.querySelector("form"));

      expect(sessionStorage.getItem(AUTH_KEY)).toBeNull();
    });
  });

  describe("Navigation links", () => {
    it("provides a link to the home page through the brand", () => {
      renderAdminLogin();

      expect(getBrandLink()).toHaveAttribute("href", "/");
    });

    it("provides a link to the home page through the back link", () => {
      renderAdminLogin();

      expect(
        screen.getByRole("link", {
          name: /back to laptophub/i,
        })
      ).toHaveAttribute("href", "/");
    });
  });

  describe("Form behavior", () => {
    it("prevents the browser's default form submission", () => {
      renderAdminLogin();

      const form = document.querySelector("form");
      const event = createEvent.submit(form);

      const preventDefaultSpy = vi.spyOn(event, "preventDefault");

      fireEvent(form, event);

      expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it("does not navigate when the form is submitted with invalid credentials", () => {
      renderAdminLogin();

      enterCredentials(ADMIN_EMAIL, "InvalidPassword");

      fireEvent.submit(document.querySelector("form"));

      expect(mockNavigate).not.toHaveBeenCalled();
      expect(sessionStorage.getItem(AUTH_KEY)).toBeNull();
    });
  });
});
