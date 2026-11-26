
import React from "react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Register from "./Register";

const existingUser = {
  id: 1,
  name: "Existing User",
  email: "existing@example.com",
  phone: "9876543210",
  password: "Existing123",
};

function LocationDisplay() {
  const location = useLocation();

  return (
    <div data-testid="current-location">
      {location.pathname}
    </div>
  );
}

function renderRegister({
  initialEntries = ["/register"],
  users = [],
} = {}) {
  localStorage.setItem("laptophub_users", JSON.stringify(users));

  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<h1>Login Page</h1>} />
        <Route path="/" element={<h1>Home Page</h1>} />
      </Routes>

      <LocationDisplay />
    </MemoryRouter>
  );
}

function fillRegistrationForm({
  name = "Shiva Kumar",
  email = "shiva@example.com",
  phone = "9876543210",
  password = "Password123",
  confirmPassword = "Password123",
} = {}) {
  fireEvent.change(screen.getByLabelText("Full Name"), {
    target: { value: name },
  });

  fireEvent.change(screen.getByLabelText("Email Address"), {
    target: { value: email },
  });

  fireEvent.change(screen.getByLabelText("Mobile Number"), {
    target: { value: phone },
  });

  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: password },
  });

  fireEvent.change(screen.getByLabelText("Confirm Password"), {
    target: { value: confirmPassword },
  });
}

function submitRegistration() {
  fireEvent.click(
    screen.getByRole("button", {
      name: /Create Account/i,
    })
  );
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("Register Component", () => {
  describe("Basic Rendering", () => {
  it("renders the registration page", () => {
    renderRegister();

    expect(
      screen.getByRole("heading", { name: "Create an account" })
    ).toBeInTheDocument();
  });

  it("renders the LaptopHub brand", () => {
    renderRegister();

    expect(screen.getByText("LaptopHub")).toBeInTheDocument();
  });

  it("renders the Join LaptopHub heading", () => {
    renderRegister();

    expect(
      screen.getByRole("heading", { name: "Join LaptopHub" })
    ).toBeInTheDocument();
  });

  it("renders the registration subtitle", () => {
    renderRegister();

    expect(
      screen.getByText("Fill in your details to get started.")
    ).toBeInTheDocument();
  });

  it("renders all registration fields", () => {
    renderRegister();

    expect(screen.getByLabelText("Full Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email Address")).toBeInTheDocument();
    expect(screen.getByLabelText("Mobile Number")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(
      screen.getByLabelText("Confirm Password")
    ).toBeInTheDocument();
  });

  it("renders the Create Account button", () => {
    renderRegister();

    expect(
      screen.getByRole("button", { name: "Create Account" })
    ).toBeInTheDocument();
  });

  it("renders the Login link", () => {
    renderRegister();

    expect(
      screen.getByRole("link", { name: "Login" })
    ).toBeInTheDocument();
  });

  it("renders the Back to Home link", () => {
    renderRegister();

    expect(
      screen.getByRole("link", { name: /Back to Home/i })
    ).toBeInTheDocument();
  });

  it("renders the registration benefits", () => {
    renderRegister();

    expect(
      screen.getByText("✓ Explore laptops from top brands")
    ).toBeInTheDocument();

    expect(
      screen.getByText("✓ Create your personal wishlist")
    ).toBeInTheDocument();

    expect(
      screen.getByText("✓ Keep track of your orders")
    ).toBeInTheDocument();
  });

  it("starts with empty form fields", () => {
    renderRegister();

    expect(screen.getByLabelText("Full Name")).toHaveValue("");
    expect(screen.getByLabelText("Email Address")).toHaveValue("");
    expect(screen.getByLabelText("Mobile Number")).toHaveValue("");
    expect(screen.getByLabelText("Password")).toHaveValue("");
    expect(screen.getByLabelText("Confirm Password")).toHaveValue("");
  });

  it("does not show password strength initially", () => {
    renderRegister();

    expect(screen.queryByText("Weak password")).not.toBeInTheDocument();
    expect(screen.queryByText("Medium password")).not.toBeInTheDocument();
    expect(screen.queryByText("Strong password")).not.toBeInTheDocument();
  });
});

  describe("Form Input Handling", () => {
    it("updates the full name field", () => {
      renderRegister();

      fireEvent.change(screen.getByLabelText("Full Name"), {
        target: { value: "Shiva Kumar" },
      });

      expect(screen.getByLabelText("Full Name")).toHaveValue(
        "Shiva Kumar"
      );
    });

    it("updates the email field", () => {
      renderRegister();

      fireEvent.change(screen.getByLabelText("Email Address"), {
        target: { value: "shiva@example.com" },
      });

      expect(screen.getByLabelText("Email Address")).toHaveValue(
        "shiva@example.com"
      );
    });

    it("updates the phone field", () => {
      renderRegister();

      fireEvent.change(screen.getByLabelText("Mobile Number"), {
        target: { value: "9876543210" },
      });

      expect(screen.getByLabelText("Mobile Number")).toHaveValue(
        "9876543210"
      );
    });

    it("removes non-numeric characters from the phone number", () => {
      renderRegister();

      fireEvent.change(screen.getByLabelText("Mobile Number"), {
        target: { value: "987abc6543" },
      });

      expect(screen.getByLabelText("Mobile Number")).toHaveValue(
        "9876543"
      );
    });

    it("limits the phone number to ten digits", () => {
      renderRegister();

      fireEvent.change(screen.getByLabelText("Mobile Number"), {
        target: { value: "987654321099" },
      });

      expect(screen.getByLabelText("Mobile Number")).toHaveValue(
        "9876543210"
      );
    });

    it("allows entering a password", () => {
      renderRegister();

      fireEvent.change(screen.getByLabelText("Password"), {
        target: { value: "Password123" },
      });

      expect(screen.getByLabelText("Password")).toHaveValue(
        "Password123"
      );
    });

    it("clears a field error when the user changes that field", () => {
      renderRegister();

      submitRegistration();

      expect(screen.getByText("Full name is required.")).toBeInTheDocument();

      fireEvent.change(screen.getByLabelText("Full Name"), {
        target: { value: "Shiva Kumar" },
      });

      expect(
        screen.queryByText("Full name is required.")
      ).not.toBeInTheDocument();
    });

    it("clears the general error when a field changes", () => {
      localStorage.setItem("laptophub_users", "{invalid-json");

      render(
        <MemoryRouter initialEntries={["/register"]}>
          <Register />
        </MemoryRouter>
      );

      fillRegistrationForm();
      submitRegistration();

      expect(screen.getByRole("alert")).toBeInTheDocument();

      fireEvent.change(screen.getByLabelText("Full Name"), {
        target: { value: "Updated Name" },
      });

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  describe("Name Validation", () => {
    it("rejects an empty name", () => {
      renderRegister();

      submitRegistration();

      expect(
        screen.getByText("Full name is required.")
      ).toBeInTheDocument();
    });

    it("rejects a name containing only spaces", () => {
      renderRegister();

      fillRegistrationForm({
        name: "   ",
      });

      submitRegistration();

      expect(
        screen.getByText("Full name is required.")
      ).toBeInTheDocument();
    });

    it("rejects a name shorter than two characters", () => {
      renderRegister();

      fillRegistrationForm({
        name: "S",
      });

      submitRegistration();

      expect(
        screen.getByText(
          "Name must contain at least 2 characters."
        )
      ).toBeInTheDocument();
    });

    it("rejects special characters in a name", () => {
      renderRegister();

      fillRegistrationForm({
        name: "Shiva@123",
      });

      submitRegistration();

      expect(
        screen.getByText("Please enter a valid name.")
      ).toBeInTheDocument();
    });

    it("accepts a name containing spaces", () => {
      renderRegister();

      fillRegistrationForm({
        name: "Shiva Kumar",
      });

      submitRegistration();

      expect(
        screen.queryByText("Please enter a valid name.")
      ).not.toBeInTheDocument();
    });

    it("accepts a name containing a hyphen", () => {
      renderRegister();

      fillRegistrationForm({
        name: "Shiva-Kumar",
      });

      submitRegistration();

      expect(
        screen.queryByText("Please enter a valid name.")
      ).not.toBeInTheDocument();
    });

    it("accepts a name containing an apostrophe", () => {
      renderRegister();

      fillRegistrationForm({
        name: "John's Kumar",
      });

      submitRegistration();

      expect(
        screen.queryByText("Please enter a valid name.")
      ).not.toBeInTheDocument();
    });

    it("accepts Unicode names", () => {
      renderRegister();

      fillRegistrationForm({
        name: "शिव कुमार",
      });

      submitRegistration();

      expect(
        screen.queryByText("Please enter a valid name.")
      ).not.toBeInTheDocument();
    });
  });

  describe("Email Validation", () => {
    it("rejects an empty email", () => {
      renderRegister();

      submitRegistration();

      expect(
        screen.getByText("Email address is required.")
      ).toBeInTheDocument();
    });

    it("rejects an invalid email without an @ symbol", () => {
      renderRegister();

      fillRegistrationForm({
        email: "shivagmail.com",
      });

      submitRegistration();

      expect(
        screen.getByText("Please enter a valid email address.")
      ).toBeInTheDocument();
    });

    it("rejects an invalid email without a domain", () => {
      renderRegister();

      fillRegistrationForm({
        email: "shiva@",
      });

      submitRegistration();

      expect(
        screen.getByText("Please enter a valid email address.")
      ).toBeInTheDocument();
    });

    it("rejects an email containing spaces", () => {
      renderRegister();

      fillRegistrationForm({
        email: "shiva kumar@example.com",
      });

      submitRegistration();

      expect(
        screen.getByText("Please enter a valid email address.")
      ).toBeInTheDocument();
    });

    it("accepts a valid email address", () => {
      renderRegister();

      fillRegistrationForm();

      submitRegistration();

      expect(
        screen.queryByText("Please enter a valid email address.")
      ).not.toBeInTheDocument();
    });

    it("converts the email address to lowercase before saving", () => {
      renderRegister();

      fillRegistrationForm({
        email: "SHIVA@EXAMPLE.COM",
      });

      submitRegistration();

      const users = JSON.parse(
        localStorage.getItem("laptophub_users")
      );

      expect(users[0].email).toBe("shiva@example.com");
    });

    it("trims whitespace from the email address before saving", () => {
      renderRegister();

      fillRegistrationForm({
        email: "  shiva@example.com  ",
      });

      submitRegistration();

      const users = JSON.parse(
        localStorage.getItem("laptophub_users")
      );

      expect(users[0].email).toBe("shiva@example.com");
    });
  });

  describe("Phone Validation", () => {
    it("rejects an empty phone number", () => {
      renderRegister();

      submitRegistration();

      expect(
        screen.getByText("Mobile number is required.")
      ).toBeInTheDocument();
    });

    it("rejects a phone number shorter than ten digits", () => {
      renderRegister();

      fillRegistrationForm({
        phone: "987654321",
      });

      submitRegistration();

      expect(
        screen.getByText(
          "Enter a valid 10-digit Indian mobile number."
        )
      ).toBeInTheDocument();
    });

    it("rejects a phone number starting with a digit below six", () => {
      renderRegister();

      fillRegistrationForm({
        phone: "5123456789",
      });

      submitRegistration();

      expect(
        screen.getByText(
          "Enter a valid 10-digit Indian mobile number."
        )
      ).toBeInTheDocument();
    });

    it("rejects a phone number containing fewer than ten digits", () => {
      renderRegister();

      fillRegistrationForm({
        phone: "98765",
      });

      submitRegistration();

      expect(
        screen.getByText(
          "Enter a valid 10-digit Indian mobile number."
        )
      ).toBeInTheDocument();
    });

    it("accepts a valid Indian mobile number", () => {
      renderRegister();

      fillRegistrationForm();

      submitRegistration();

      expect(
        screen.queryByText(
          "Enter a valid 10-digit Indian mobile number."
        )
      ).not.toBeInTheDocument();
    });
  });

  describe("Password Validation", () => {
    it("rejects an empty password", () => {
      renderRegister();

      submitRegistration();

      expect(
        screen.getByText("Password is required.")
      ).toBeInTheDocument();
    });

    it("rejects a password shorter than eight characters", () => {
      renderRegister();

      fillRegistrationForm({
        password: "Pass12",
        confirmPassword: "Pass12",
      });

      submitRegistration();

      expect(
        screen.getByText(
          "Password must contain at least 8 characters."
        )
      ).toBeInTheDocument();
    });

    it("requires an uppercase letter", () => {
      renderRegister();

      fillRegistrationForm({
        password: "password123",
        confirmPassword: "password123",
      });

      submitRegistration();

      expect(
        screen.getByText(
          "Include at least one uppercase letter."
        )
      ).toBeInTheDocument();
    });

    it("requires a lowercase letter", () => {
      renderRegister();

      fillRegistrationForm({
        password: "PASSWORD123",
        confirmPassword: "PASSWORD123",
      });

      submitRegistration();

      expect(
        screen.getByText(
          "Include at least one lowercase letter."
        )
      ).toBeInTheDocument();
    });

    it("requires a number", () => {
      renderRegister();

      fillRegistrationForm({
        password: "PasswordOnly",
        confirmPassword: "PasswordOnly",
      });

      submitRegistration();

      expect(
        screen.getByText("Include at least one number.")
      ).toBeInTheDocument();
    });

    it("accepts a valid password", () => {
      renderRegister();

      fillRegistrationForm();

      submitRegistration();

      expect(
        screen.queryByText(
          "Password must contain at least 8 characters."
        )
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText(
          "Include at least one uppercase letter."
        )
      ).not.toBeInTheDocument();
    });

    it("rejects an empty confirm password", () => {
      renderRegister();

      fillRegistrationForm({
        confirmPassword: "",
      });

      submitRegistration();

      expect(
        screen.getByText("Please confirm your password.")
      ).toBeInTheDocument();
    });

    it("rejects passwords that do not match", () => {
      renderRegister();

      fillRegistrationForm({
        password: "Password123",
        confirmPassword: "Different123",
      });

      submitRegistration();

      expect(
        screen.getByText("Passwords do not match.")
      ).toBeInTheDocument();
    });

    it("accepts matching passwords", () => {
      renderRegister();

      fillRegistrationForm({
        password: "Password123",
        confirmPassword: "Password123",
      });

      submitRegistration();

      expect(
        screen.queryByText("Passwords do not match.")
      ).not.toBeInTheDocument();
    });
  });

  describe("Password Visibility", () => {
    it("hides the password by default", () => {
      renderRegister();

      expect(screen.getByLabelText("Password")).toHaveAttribute(
        "type",
        "password"
      );

      expect(
        screen.getByLabelText("Confirm Password")
      ).toHaveAttribute("type", "password");
    });

    it("shows the password when the Show password button is clicked", () => {
      renderRegister();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Show password",
        })
      );

      expect(screen.getByLabelText("Password")).toHaveAttribute(
        "type",
        "text"
      );

      expect(
        screen.getByLabelText("Confirm Password")
      ).toHaveAttribute("type", "text");
    });

    it("hides the password when the Hide password button is clicked", () => {
      renderRegister();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Show password",
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Hide password",
        })
      );

      expect(screen.getByLabelText("Password")).toHaveAttribute(
        "type",
        "password"
      );

      expect(
        screen.getByLabelText("Confirm Password")
      ).toHaveAttribute("type", "password");
    });

    it("toggles password visibility repeatedly", () => {
      renderRegister();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Show password",
        })
      );

      expect(screen.getByLabelText("Password")).toHaveAttribute(
        "type",
        "text"
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Hide password",
        })
      );

      expect(screen.getByLabelText("Password")).toHaveAttribute(
        "type",
        "password"
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Show password",
        })
      );

      expect(screen.getByLabelText("Password")).toHaveAttribute(
        "type",
        "text"
      );
    });
  });

  describe("Password Strength", () => {
    it("displays a weak password indicator", () => {
      renderRegister();

      fireEvent.change(screen.getByLabelText("Password"), {
        target: { value: "abc" },
      });

      expect(
        screen.getByText("Weak password")
      ).toBeInTheDocument();
    });

    it("displays a medium password indicator", () => {
      renderRegister();

      fireEvent.change(screen.getByLabelText("Password"), {
        target: { value: "Password1" },
      });

      expect(
        screen.getByText("Medium password")
      ).toBeInTheDocument();
    });

    it("displays a strong password indicator", () => {
      renderRegister();

      fireEvent.change(screen.getByLabelText("Password"), {
        target: { value: "Password123!" },
      });

      expect(
        screen.getByText("Strong password")
      ).toBeInTheDocument();
    });

    it("updates password strength when the password changes", () => {
      renderRegister();

      const passwordInput = screen.getByLabelText("Password");

      fireEvent.change(passwordInput, {
        target: { value: "abc" },
      });

      expect(
        screen.getByText("Weak password")
      ).toBeInTheDocument();

      fireEvent.change(passwordInput, {
        target: { value: "Password123!" },
      });

      expect(
        screen.getByText("Strong password")
      ).toBeInTheDocument();

      expect(
        screen.queryByText("Weak password")
      ).not.toBeInTheDocument();
    });

    it("updates the strength bar width", () => {
      renderRegister();

      fireEvent.change(screen.getByLabelText("Password"), {
        target: { value: "Password123!" },
      });

      const strengthBar = document.querySelector(
        ".auth-strength-fill"
      );

      expect(strengthBar).toHaveStyle({
        width: "100%",
      });
    });

    it("does not display the strength bar when the password is empty", () => {
      renderRegister();

      expect(
        document.querySelector(".auth-password-strength")
      ).not.toBeInTheDocument();
    });
  });

  describe("Duplicate Account Validation", () => {
    it("rejects an email that already exists", () => {
      renderRegister({
        users: [existingUser],
      });

      fillRegistrationForm({
        email: "existing@example.com",
      });

      submitRegistration();

      expect(
        screen.getByText(
          "An account with this email already exists."
        )
      ).toBeInTheDocument();
    });

    it("checks duplicate emails without case sensitivity", () => {
      renderRegister({
        users: [existingUser],
      });

      fillRegistrationForm({
        email: "EXISTING@EXAMPLE.COM",
      });

      submitRegistration();

      expect(
        screen.getByText(
          "An account with this email already exists."
        )
      ).toBeInTheDocument();
    });

    it("allows registration with a new email", () => {
      renderRegister({
        users: [existingUser],
      });

      fillRegistrationForm();

      submitRegistration();

      const users = JSON.parse(
        localStorage.getItem("laptophub_users")
      );

      expect(users).toHaveLength(2);
      expect(users[1].email).toBe("shiva@example.com");
    });
  });

  describe("Successful Registration", () => {
    it("creates a new account successfully", () => {
      renderRegister();

      fillRegistrationForm();

      submitRegistration();

      const users = JSON.parse(
        localStorage.getItem("laptophub_users")
      );

      expect(users).toHaveLength(1);
      expect(users[0].name).toBe("Shiva Kumar");
      expect(users[0].email).toBe("shiva@example.com");
      expect(users[0].phone).toBe("9876543210");
      expect(users[0].password).toBe("Password123");
    });

    it("saves a generated user ID", () => {
      renderRegister();

      fillRegistrationForm();

      submitRegistration();

      const users = JSON.parse(
        localStorage.getItem("laptophub_users")
      );

      expect(users[0].id).toEqual(expect.any(Number));
    });

    it("saves the account creation date", () => {
      renderRegister();

      fillRegistrationForm();

      submitRegistration();

      const users = JSON.parse(
        localStorage.getItem("laptophub_users")
      );

      expect(users[0].createdAt).toBeTruthy();
      expect(
        new Date(users[0].createdAt).toString()
      ).not.toBe("Invalid Date");
    });

    it("trims whitespace from the user's name", () => {
      renderRegister();

      fillRegistrationForm({
        name: "  Shiva Kumar  ",
      });

      submitRegistration();

      const users = JSON.parse(
        localStorage.getItem("laptophub_users")
      );

      expect(users[0].name).toBe("Shiva Kumar");
    });

    it("shows the success message after registration", () => {
      renderRegister();

      fillRegistrationForm();

      submitRegistration();

      expect(screen.getByRole("status")).toHaveTextContent(
        "Account created successfully! Redirecting to login..."
      );
    });

    it("preserves existing users when registering another account", () => {
      renderRegister({
        users: [existingUser],
      });

      fillRegistrationForm();

      submitRegistration();

      const users = JSON.parse(
        localStorage.getItem("laptophub_users")
      );

      expect(users).toHaveLength(2);
      expect(users[0]).toEqual(existingUser);
      expect(users[1].email).toBe("shiva@example.com");
    });

    it("redirects to login after successful registration", async () => {
      vi.useFakeTimers();

      renderRegister();

      fillRegistrationForm();

      submitRegistration();

      expect(screen.getByRole("status")).toBeInTheDocument();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
      });

      expect(
        screen.getByRole("heading", {
          name: "Login Page",
        })
      ).toBeInTheDocument();
    });

    it("does not redirect before one second", async () => {
      vi.useFakeTimers();

      renderRegister();

      fillRegistrationForm();

      submitRegistration();

      await act(async () => {
        await vi.advanceTimersByTimeAsync(500);
      });

      expect(
        screen.getByRole("heading", {
          name: "Create an account",
        })
      ).toBeInTheDocument();
    });
  });

  describe("Local Storage Error Handling", () => {
    it("handles malformed saved user JSON", () => {
      localStorage.setItem("laptophub_users", "{invalid-json");

      render(
        <MemoryRouter>
          <Register />
        </MemoryRouter>
      );

      fillRegistrationForm();

      submitRegistration();

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Unable to read saved accounts. Please try again."
      );
    });

    it("rejects saved user data that is not an array", () => {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify({ name: "Invalid Data" })
      );

      render(
        <MemoryRouter>
          <Register />
        </MemoryRouter>
      );

      fillRegistrationForm();

      submitRegistration();

      expect(screen.getByRole("alert")).toHaveTextContent(
        "Saved account data is invalid."
      );
    });

    it("handles an empty users list", () => {
      renderRegister({
        users: [],
      });

      fillRegistrationForm();

      submitRegistration();

      const users = JSON.parse(
        localStorage.getItem("laptophub_users")
      );

      expect(users).toHaveLength(1);
    });

    it("handles an existing user without an email field", () => {
      renderRegister({
        users: [
          {
            name: "Incomplete User",
            password: "Password123",
          },
        ],
      });

      fillRegistrationForm();

      submitRegistration();

      const users = JSON.parse(
        localStorage.getItem("laptophub_users")
      );

      expect(users).toHaveLength(2);
    });
  });

  describe("Navigation", () => {
    it("navigates to login when the Login link is clicked", () => {
      renderRegister();

      fireEvent.click(
        screen.getByRole("link", {
          name: "Login",
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Login Page",
        })
      ).toBeInTheDocument();
    });

    it("navigates to home when the LaptopHub brand is clicked", () => {
      renderRegister();

      fireEvent.click(
        screen.getByRole("link", {
          name: /LaptopHub/i,
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Home Page",
        })
      ).toBeInTheDocument();
    });

    it("navigates to home when Back to Home is clicked", () => {
      renderRegister();

      fireEvent.click(
        screen.getByRole("link", {
          name: /Back to Home/i,
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Home Page",
        })
      ).toBeInTheDocument();
    });
  });

  describe("Accessibility and Form Attributes", () => {
    it("uses the correct input types", () => {
      renderRegister();

      expect(screen.getByLabelText("Full Name")).toHaveAttribute(
        "type",
        "text"
      );

      expect(screen.getByLabelText("Email Address")).toHaveAttribute(
        "type",
        "email"
      );

      expect(screen.getByLabelText("Mobile Number")).toHaveAttribute(
        "type",
        "tel"
      );

      expect(screen.getByLabelText("Password")).toHaveAttribute(
        "type",
        "password"
      );

      expect(
        screen.getByLabelText("Confirm Password")
      ).toHaveAttribute("type", "password");
    });

    it("uses autocomplete attributes", () => {
      renderRegister();

      expect(screen.getByLabelText("Full Name")).toHaveAttribute(
        "autocomplete",
        "name"
      );

      expect(screen.getByLabelText("Email Address")).toHaveAttribute(
        "autocomplete",
        "email"
      );

      expect(screen.getByLabelText("Mobile Number")).toHaveAttribute(
        "autocomplete",
        "tel"
      );

      expect(screen.getByLabelText("Password")).toHaveAttribute(
        "autocomplete",
        "new-password"
      );
    });

    it("limits the name field to 80 characters", () => {
      renderRegister();

      expect(screen.getByLabelText("Full Name")).toHaveAttribute(
        "maxlength",
        "80"
      );
    });

    it("limits the email field to 120 characters", () => {
      renderRegister();

      expect(screen.getByLabelText("Email Address")).toHaveAttribute(
        "maxlength",
        "120"
      );
    });

    it("uses numeric input mode for the mobile field", () => {
      renderRegister();

      expect(screen.getByLabelText("Mobile Number")).toHaveAttribute(
        "inputmode",
        "numeric"
      );
    });

    it("marks invalid fields with aria-invalid", () => {
      renderRegister();

      submitRegistration();

      expect(screen.getByLabelText("Full Name")).toHaveAttribute(
        "aria-invalid",
        "true"
      );

      expect(screen.getByLabelText("Email Address")).toHaveAttribute(
        "aria-invalid",
        "true"
      );
    });

    it("connects field errors with aria-describedby", () => {
      renderRegister();

      submitRegistration();

      expect(screen.getByLabelText("Full Name")).toHaveAttribute(
        "aria-describedby",
        "register-name-error"
      );

      expect(screen.getByLabelText("Email Address")).toHaveAttribute(
        "aria-describedby",
        "register-email-error"
      );
    });

    it("does not submit the form through native browser validation", () => {
      renderRegister();

      const form = screen.getByLabelText("Full Name").closest("form");

      expect(form).toHaveAttribute("novalidate");
    });
  });
});
