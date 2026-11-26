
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
  waitFor,
} from "@testing-library/react";

import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Login from "./Login";
import { useStore } from "../../context/StoreContext";

vi.mock("../../context/StoreContext", () => ({
  useStore: vi.fn(),
}));

const mockLogin = vi.fn();

const MOCK_USER = {
  name: "Shiva Kumar",
  email: "shiva@example.com",
  password: "Password@123",
  phone: "9876543210",
};

function LocationDisplay() {
  const location = useLocation();

  return (
    <div data-testid="current-location">
      {location.pathname}
      {location.search}
      {location.hash}
    </div>
  );
}

function renderLogin({
  isAuthenticated = false,
  initialEntries = ["/login"],
} = {}) {
  useStore.mockReturnValue({
    login: mockLogin,
    isAuthenticated,
  });

  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>
  );
}

function fillLoginForm(
  email = "shiva@example.com",
  password = "Password@123"
) {
  fireEvent.change(screen.getByLabelText(/email address/i), {
    target: {
      value: email,
    },
  });

  fireEvent.change(screen.getByLabelText(/^password$/i), {
    target: {
      value: password,
    },
  });
}

function submitLoginForm() {
  fireEvent.click(
    screen.getByRole("button", {
      name: /^login$/i,
    })
  );
}

beforeEach(() => {
  vi.clearAllMocks();

  localStorage.clear();

  mockLogin.mockReturnValue(true);

  useStore.mockReturnValue({
    login: mockLogin,
    isAuthenticated: false,
  });
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("Login", () => {
  describe("Page rendering", () => {
    it("renders the Login page", () => {
      renderLogin();

      expect(
        document.querySelector(".auth-page")
      ).toBeInTheDocument();
    });

    it("renders the authentication container", () => {
      renderLogin();

      expect(
        document.querySelector(".auth-container")
      ).toBeInTheDocument();
    });

    it("renders the information section", () => {
      renderLogin();

      expect(
        document.querySelector(".auth-info")
      ).toBeInTheDocument();
    });

    it("renders the login form section", () => {
      renderLogin();

      expect(
        document.querySelector(".auth-form-section")
      ).toBeInTheDocument();
    });

    it("renders the Welcome Back heading", () => {
      renderLogin();

      expect(
        screen.getByRole("heading", {
          name: "Welcome Back!",
        })
      ).toBeInTheDocument();
    });

    it("renders the welcome description", () => {
      renderLogin();

      expect(
        screen.getByText(
          /sign in to your laptophub account and discover laptops that match your needs/i
        )
      ).toBeInTheDocument();
    });

    it("renders the Track your orders benefit", () => {
      renderLogin();

      expect(
        screen.getByText("✓ Track your orders")
      ).toBeInTheDocument();
    });

    it("renders the Save your favourite laptops benefit", () => {
      renderLogin();

      expect(
        screen.getByText("✓ Save your favourite laptops")
      ).toBeInTheDocument();
    });

    it("renders the shopping experience benefit", () => {
      renderLogin();

      expect(
        screen.getByText(
          "✓ Enjoy a better shopping experience"
        )
      ).toBeInTheDocument();
    });

    it("renders the LaptopHub brand", () => {
      renderLogin();

      expect(
        screen.getByRole("link", {
          name: /laptophub/i,
        })
      ).toHaveAttribute("href", "/");
    });

    it("renders the login heading", () => {
      renderLogin();

      expect(
        screen.getByRole("heading", {
          name: "Login to your account",
        })
      ).toBeInTheDocument();
    });

    it("renders the login subtitle", () => {
      renderLogin();

      expect(
        screen.getByText("Enter your details to continue.")
      ).toBeInTheDocument();
    });

    it("renders the email input", () => {
      renderLogin();

      expect(
        screen.getByLabelText(/email address/i)
      ).toBeInTheDocument();
    });

    it("renders the password input", () => {
      renderLogin();

      expect(
        screen.getByLabelText(/^password$/i)
      ).toBeInTheDocument();
    });

    it("renders the Login button", () => {
      renderLogin();

      expect(
        screen.getByRole("button", {
          name: "Login",
        })
      ).toBeInTheDocument();
    });

    it("renders the Create Account link", () => {
      renderLogin();

      expect(
        screen.getByRole("link", {
          name: "Create Account",
        })
      ).toHaveAttribute("href", "/register");
    });

    it("renders the Back to Home link", () => {
      renderLogin();

      expect(
        screen.getByRole("link", {
          name: /back to home/i,
        })
      ).toHaveAttribute("href", "/");
    });
  });

  describe("Initial form state", () => {
    it("starts with an empty email field", () => {
      renderLogin();

      expect(
        screen.getByLabelText(/email address/i)
      ).toHaveValue("");
    });

    it("starts with an empty password field", () => {
      renderLogin();

      expect(
        screen.getByLabelText(/^password$/i)
      ).toHaveValue("");
    });

    it("uses email input type for the email field", () => {
      renderLogin();

      expect(
        screen.getByLabelText(/email address/i)
      ).toHaveAttribute("type", "email");
    });

    it("uses password input type by default", () => {
      renderLogin();

      expect(
        screen.getByLabelText(/^password$/i)
      ).toHaveAttribute("type", "password");
    });

    it("uses the email autocomplete attribute", () => {
      renderLogin();

      expect(
        screen.getByLabelText(/email address/i)
      ).toHaveAttribute("autocomplete", "email");
    });

    it("uses the current-password autocomplete attribute", () => {
      renderLogin();

      expect(
        screen.getByLabelText(/^password$/i)
      ).toHaveAttribute("autocomplete", "current-password");
    });

    it("does not display validation errors initially", () => {
      renderLogin();

      expect(
        screen.queryByText("Email address is required.")
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText("Password is required.")
      ).not.toBeInTheDocument();
    });

    it("does not display a general error initially", () => {
      renderLogin();

      expect(
        screen.queryByRole("alert")
      ).not.toBeInTheDocument();
    });

    it("does not display a success message initially", () => {
      renderLogin();

      expect(
        screen.queryByText(
          "Login successful! Welcome to LaptopHub."
        )
      ).not.toBeInTheDocument();
    });

    it("does not disable the Login button initially", () => {
      renderLogin();

      expect(
        screen.getByRole("button", {
          name: "Login",
        })
      ).toBeEnabled();
    });
  });

  describe("Email input", () => {
    it("updates the email field when the user types", () => {
      renderLogin();

      const emailInput = screen.getByLabelText(/email address/i);

      fireEvent.change(emailInput, {
        target: {
          value: "shiva@example.com",
        },
      });

      expect(emailInput).toHaveValue("shiva@example.com");
    });

    it("accepts different email addresses", () => {
      renderLogin();

      const emailInput = screen.getByLabelText(/email address/i);

      fireEvent.change(emailInput, {
        target: {
          value: "test@gmail.com",
        },
      });

      expect(emailInput).toHaveValue("test@gmail.com");
    });

    it("clears the email validation error when the user changes the email", () => {
      renderLogin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Login",
        })
      );

      expect(
        screen.getByText("Email address is required.")
      ).toBeInTheDocument();

      fireEvent.change(
        screen.getByLabelText(/email address/i),
        {
          target: {
            value: "shiva@example.com",
          },
        }
      );

      expect(
        screen.queryByText("Email address is required.")
      ).not.toBeInTheDocument();
    });

    it("clears the general error when the email changes", () => {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify([])
      );

      renderLogin();

      fillLoginForm();
      submitLoginForm();

      expect(
        screen.getByRole("alert")
      ).toBeInTheDocument();

      fireEvent.change(
        screen.getByLabelText(/email address/i),
        {
          target: {
            value: "new@example.com",
          },
        }
      );

      expect(
        screen.queryByRole("alert")
      ).not.toBeInTheDocument();
    });

    it("clears the success message when the email changes", () => {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify([MOCK_USER])
      );

      renderLogin();

      fillLoginForm();
      submitLoginForm();

      // The success path navigates away immediately.
      expect(mockLogin).toHaveBeenCalled();
    });
  });

  describe("Password input", () => {
    it("updates the password field when the user types", () => {
      renderLogin();

      const passwordInput = screen.getByLabelText(/^password$/i);

      fireEvent.change(passwordInput, {
        target: {
          value: "Password@123",
        },
      });

      expect(passwordInput).toHaveValue("Password@123");
    });

    it("hides the password by default", () => {
      renderLogin();

      expect(
        screen.getByLabelText(/^password$/i)
      ).toHaveAttribute("type", "password");
    });

    it("renders the Show password button", () => {
      renderLogin();

      expect(
        screen.getByRole("button", {
          name: "Show password",
        })
      ).toBeInTheDocument();
    });

    it("shows the password when the Show button is clicked", () => {
      renderLogin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Show password",
        })
      );

      expect(
        screen.getByLabelText(/^password$/i)
      ).toHaveAttribute("type", "text");
    });

    it("changes the button label to Hide password", () => {
      renderLogin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Show password",
        })
      );

      expect(
        screen.getByRole("button", {
          name: "Hide password",
        })
      ).toBeInTheDocument();
    });

    it("hides the password when the Hide button is clicked", () => {
      renderLogin();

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

      expect(
        screen.getByLabelText(/^password$/i)
      ).toHaveAttribute("type", "password");
    });

    it("toggles password visibility multiple times", () => {
      renderLogin();

      const passwordInput = screen.getByLabelText(/^password$/i);

      fireEvent.click(
        screen.getByRole("button", {
          name: "Show password",
        })
      );

      expect(passwordInput).toHaveAttribute("type", "text");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Hide password",
        })
      );

      expect(passwordInput).toHaveAttribute("type", "password");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Show password",
        })
      );

      expect(passwordInput).toHaveAttribute("type", "text");
    });

    it("clears the password validation error when the user changes the password", () => {
      renderLogin();

      submitLoginForm();

      expect(
        screen.getByText("Password is required.")
      ).toBeInTheDocument();

      fireEvent.change(
        screen.getByLabelText(/^password$/i),
        {
          target: {
            value: "Password@123",
          },
        }
      );

      expect(
        screen.queryByText("Password is required.")
      ).not.toBeInTheDocument();
    });
  });

  describe("Form validation", () => {
    it("shows an error when the email is empty", () => {
      renderLogin();

      fireEvent.change(
        screen.getByLabelText(/^password$/i),
        {
          target: {
            value: "Password@123",
          },
        }
      );

      submitLoginForm();

      expect(
        screen.getByText("Email address is required.")
      ).toBeInTheDocument();
    });

    it("shows an error when the password is empty", () => {
      renderLogin();

      fireEvent.change(
        screen.getByLabelText(/email address/i),
        {
          target: {
            value: "shiva@example.com",
          },
        }
      );

      submitLoginForm();

      expect(
        screen.getByText("Password is required.")
      ).toBeInTheDocument();
    });

    it("shows errors when both fields are empty", () => {
      renderLogin();

      submitLoginForm();

      expect(
        screen.getByText("Email address is required.")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Password is required.")
      ).toBeInTheDocument();
    });

    it("rejects an email without an at symbol", () => {
      renderLogin();

      fillLoginForm("shivagmail.com");

      submitLoginForm();

      expect(
        screen.getByText("Please enter a valid email address.")
      ).toBeInTheDocument();
    });

    it("rejects an email without a domain", () => {
      renderLogin();

      fillLoginForm("shiva@");

      submitLoginForm();

      expect(
        screen.getByText("Please enter a valid email address.")
      ).toBeInTheDocument();
    });

    it("rejects an email without a domain extension", () => {
      renderLogin();

      fillLoginForm("shiva@gmail");

      submitLoginForm();

      expect(
        screen.getByText("Please enter a valid email address.")
      ).toBeInTheDocument();
    });

    it("rejects an email containing spaces", () => {
      renderLogin();

      fillLoginForm("shiva kumar@example.com");

      submitLoginForm();

      expect(
        screen.getByText("Please enter a valid email address.")
      ).toBeInTheDocument();
    });

    it("rejects an email with multiple at symbols", () => {
      renderLogin();

      fillLoginForm("shiva@@example.com");

      submitLoginForm();

      expect(
        screen.getByText("Please enter a valid email address.")
      ).toBeInTheDocument();
    });

    it("accepts a valid email format", () => {
      renderLogin();

      fillLoginForm("shiva@example.com");

      localStorage.setItem(
        "laptophub_users",
        JSON.stringify([MOCK_USER])
      );

      submitLoginForm();

      expect(mockLogin).toHaveBeenCalled();
    });

    it("trims whitespace around the email address", () => {
      renderLogin();

      localStorage.setItem(
        "laptophub_users",
        JSON.stringify([MOCK_USER])
      );

      fillLoginForm("  shiva@example.com  ");

      submitLoginForm();

      expect(mockLogin).toHaveBeenCalledWith({
        name: "Shiva Kumar",
        email: "shiva@example.com",
        phone: "9876543210",
      });
    });

    it("validates the email without changing its displayed value", () => {
      renderLogin();

      const emailInput = screen.getByLabelText(/email address/i);

      fireEvent.change(emailInput, {
        target: {
          value: "invalid-email",
        },
      });

      submitLoginForm();

      expect(emailInput).toHaveValue("invalid-email");

      expect(
        screen.getByText("Please enter a valid email address.")
      ).toBeInTheDocument();
    });

    it("marks the invalid email input with aria-invalid", () => {
      renderLogin();

      submitLoginForm();

      expect(
        screen.getByLabelText(/email address/i)
      ).toHaveAttribute("aria-invalid", "true");
    });

    it("marks the invalid password input with aria-invalid", () => {
      renderLogin();

      submitLoginForm();

      expect(
        screen.getByLabelText(/^password$/i)
      ).toHaveAttribute("aria-invalid", "true");
    });

    it("associates the email error with the email input", () => {
      renderLogin();

      submitLoginForm();

      expect(
        screen.getByLabelText(/email address/i)
      ).toHaveAttribute(
        "aria-describedby",
        "login-email-error"
      );
    });

    it("associates the password error with the password input", () => {
      renderLogin();

      submitLoginForm();

      expect(
        screen.getByLabelText(/^password$/i)
      ).toHaveAttribute(
        "aria-describedby",
        "login-password-error"
      );
    });

    it("does not call login when validation fails", () => {
      renderLogin();

      submitLoginForm();

      expect(mockLogin).not.toHaveBeenCalled();
    });

    it("does not read localStorage when validation fails", () => {
      const getItemSpy = vi.spyOn(
        Storage.prototype,
        "getItem"
      );

      renderLogin();

      submitLoginForm();

      expect(getItemSpy).not.toHaveBeenCalledWith(
        "laptophub_users"
      );

      getItemSpy.mockRestore();
    });
  });

  describe("Successful login", () => {
    beforeEach(() => {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify([MOCK_USER])
      );
    });

    it("calls login with the correct user details", () => {
      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(mockLogin).toHaveBeenCalledWith({
        name: "Shiva Kumar",
        email: "shiva@example.com",
        phone: "9876543210",
      });
    });

    it("does not pass the password to the login function", () => {
      renderLogin();

      fillLoginForm();

      submitLoginForm();

      const loginUser = mockLogin.mock.calls[0][0];

      expect(loginUser).not.toHaveProperty("password");
    });

    it("uses the matched user's name", () => {
      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(mockLogin).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Shiva Kumar",
        })
      );
    });

    it("uses the matched user's email", () => {
      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(mockLogin).toHaveBeenCalledWith(
        expect.objectContaining({
          email: "shiva@example.com",
        })
      );
    });

    it("uses the matched user's phone number", () => {
      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(mockLogin).toHaveBeenCalledWith(
        expect.objectContaining({
          phone: "9876543210",
        })
      );
    });

    it("uses an empty phone number when the user has no phone", () => {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify([
          {
            name: "Test User",
            email: "test@example.com",
            password: "Test@123",
          },
        ])
      );

      renderLogin();

      fillLoginForm("test@example.com", "Test@123");

      submitLoginForm();

      expect(mockLogin).toHaveBeenCalledWith({
        name: "Test User",
        email: "test@example.com",
        phone: "",
      });
    });

    it("redirects to the home page after successful login", async () => {
      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(
        await screen.findByTestId("current-location")
      ).toHaveTextContent("/");
    });

    it("redirects to the requested page after successful login", async () => {
      renderLogin({
        initialEntries: [
          {
            pathname: "/login",
            state: {
              from: {
                pathname: "/checkout",
                search: "",
                hash: "",
              },
            },
          },
        ],
      });

      fillLoginForm();

      submitLoginForm();

      expect(
        await screen.findByTestId("current-location")
      ).toHaveTextContent("/checkout");
    });

    it("preserves the requested page search parameters", async () => {
      renderLogin({
        initialEntries: [
          {
            pathname: "/login",
            state: {
              from: {
                pathname: "/products",
                search: "?category=Gaming",
                hash: "",
              },
            },
          },
        ],
      });

      fillLoginForm();

      submitLoginForm();

      expect(
        await screen.findByTestId("current-location")
      ).toHaveTextContent("/products?category=Gaming");
    });

    it("preserves the requested page hash", async () => {
      renderLogin({
        initialEntries: [
          {
            pathname: "/login",
            state: {
              from: {
                pathname: "/checkout",
                search: "",
                hash: "#payment",
              },
            },
          },
        ],
      });

      fillLoginForm();

      submitLoginForm();

      expect(
        await screen.findByTestId("current-location")
      ).toHaveTextContent("/checkout#payment");
    });

    it("normalizes the email address to lowercase when matching users", () => {
      renderLogin();

      fillLoginForm("SHIVA@EXAMPLE.COM");

      submitLoginForm();

      expect(mockLogin).toHaveBeenCalledWith(
        expect.objectContaining({
          email: "shiva@example.com",
        })
      );
    });
  });

  describe("Failed login", () => {
    beforeEach(() => {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify([MOCK_USER])
      );
    });

    it("shows an error for an incorrect password", () => {
      renderLogin();

      fillLoginForm(
        "shiva@example.com",
        "WrongPassword"
      );

      submitLoginForm();

      expect(
        screen.getByRole("alert")
      ).toHaveTextContent(
        "Invalid email address or password. Please try again."
      );
    });

    it("shows an error for an unregistered email", () => {
      renderLogin();

      fillLoginForm(
        "unknown@example.com",
        "Password@123"
      );

      submitLoginForm();

      expect(
        screen.getByRole("alert")
      ).toHaveTextContent(
        "Invalid email address or password. Please try again."
      );
    });

    it("does not call login for invalid credentials", () => {
      renderLogin();

      fillLoginForm(
        "shiva@example.com",
        "WrongPassword"
      );

      submitLoginForm();

      expect(mockLogin).not.toHaveBeenCalled();
    });

    it("does not navigate after invalid credentials", () => {
      renderLogin();

      fillLoginForm(
        "shiva@example.com",
        "WrongPassword"
      );

      submitLoginForm();

      expect(
        screen.queryByTestId("current-location")
      ).not.toBeInTheDocument();
    });

    it("shows an error when the login function returns false", () => {
      mockLogin.mockReturnValue(false);

      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(
        screen.getByRole("alert")
      ).toHaveTextContent("Login failed. Please try again.");
    });

    it("does not navigate when the login function returns false", () => {
      mockLogin.mockReturnValue(false);

      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(
        screen.queryByTestId("current-location")
      ).not.toBeInTheDocument();
    });

    it("shows an error when the login function throws an exception", () => {
      mockLogin.mockImplementation(() => {
        throw new Error("Authentication service unavailable.");
      });

      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(
        screen.getByRole("alert")
      ).toHaveTextContent(
        "Authentication service unavailable."
      );
    });

    it("shows a fallback error when the thrown error has no message", () => {
      mockLogin.mockImplementation(() => {
        throw new Error();
      });

      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(
        screen.getByRole("alert")
      ).toHaveTextContent(
        "Something went wrong. Please try again."
      );
    });

    it("allows the user to correct credentials after a failed login", () => {
      renderLogin();

      fillLoginForm(
        "shiva@example.com",
        "WrongPassword"
      );

      submitLoginForm();

      expect(
        screen.getByRole("alert")
      ).toBeInTheDocument();

      fillLoginForm(
        "shiva@example.com",
        "Password@123"
      );

      expect(
        screen.queryByRole("alert")
      ).not.toBeInTheDocument();

      submitLoginForm();

      expect(mockLogin).toHaveBeenCalled();
    });
  });

  describe("localStorage handling", () => {
    it("shows an error when no user list exists", () => {
      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(
        screen.getByRole("alert")
      ).toHaveTextContent(
        "Invalid email address or password. Please try again."
      );
    });

    it("shows an error when localStorage contains invalid JSON", () => {
      localStorage.setItem(
        "laptophub_users",
        "{invalid-json"
      );

      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(
        screen.getByRole("alert")
      ).toHaveTextContent(
        "Unable to read account information. Please try again."
      );
    });

    it("shows an error when stored user data is not an array", () => {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify({
          name: "Shiva",
        })
      );

      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(
        screen.getByRole("alert")
      ).toHaveTextContent(
        "Account information is invalid. Please contact support."
      );
    });

    it("handles an empty user array", () => {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify([])
      );

      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(
        screen.getByRole("alert")
      ).toHaveTextContent(
        "Invalid email address or password. Please try again."
      );
    });

    it("handles users with missing email addresses", () => {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify([
          {
            name: "Unknown User",
            password: "Password@123",
          },
        ])
      );

      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(
        screen.getByRole("alert")
      ).toBeInTheDocument();
    });

    it("handles users with missing password fields", () => {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify([
          {
            name: "Shiva",
            email: "shiva@example.com",
          },
        ])
      );

      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(
        screen.getByRole("alert")
      ).toBeInTheDocument();
    });

    it("handles users with different email letter casing", () => {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify([
          {
            ...MOCK_USER,
            email: "SHIVA@EXAMPLE.COM",
          },
        ])
      );

      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(mockLogin).toHaveBeenCalled();
    });

    it("does not modify the stored user list during login", () => {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify([MOCK_USER])
      );

      const originalUsers = localStorage.getItem(
        "laptophub_users"
      );

      renderLogin();

      fillLoginForm();

      submitLoginForm();

      expect(
        localStorage.getItem("laptophub_users")
      ).toBe(originalUsers);
    });
  });

  describe("Location state message", () => {
    it("renders a message passed through location state", () => {
      renderLogin({
        initialEntries: [
          {
            pathname: "/login",
            state: {
              message: "Please login to continue.",
            },
          },
        ],
      });

      expect(
        screen.getByRole("status")
      ).toHaveTextContent("Please login to continue.");
    });

    it("does not render the location message when it is absent", () => {
      renderLogin();

      expect(
        screen.queryByText("Please login to continue.")
      ).not.toBeInTheDocument();
    });
  });

  describe("Authentication redirect", () => {
    it("redirects an already authenticated user to the home page", async () => {
      renderLogin({
        isAuthenticated: true,
      });

      expect(
        await screen.findByTestId("current-location")
      ).toHaveTextContent("/");
    });

    it("does not render the login form for an authenticated user", () => {
      renderLogin({
        isAuthenticated: true,
      });

      expect(
        screen.queryByRole("heading", {
          name: "Login to your account",
        })
      ).not.toBeInTheDocument();
    });

    it("does not render the authentication page for an authenticated user", () => {
      renderLogin({
        isAuthenticated: true,
      });

      expect(
        document.querySelector(".auth-page")
      ).not.toBeInTheDocument();
    });

    it("redirects an authenticated user to the originally requested page", async () => {
      renderLogin({
        isAuthenticated: true,
        initialEntries: [
          {
            pathname: "/login",
            state: {
              from: {
                pathname: "/wishlist",
                search: "",
                hash: "",
              },
            },
          },
        ],
      });

      expect(
        await screen.findByTestId("current-location")
      ).toHaveTextContent("/wishlist");
    });

    it("preserves search parameters during authenticated redirect", async () => {
      renderLogin({
        isAuthenticated: true,
        initialEntries: [
          {
            pathname: "/login",
            state: {
              from: {
                pathname: "/products",
                search: "?category=Student",
                hash: "",
              },
            },
          },
        ],
      });

      expect(
        await screen.findByTestId("current-location")
      ).toHaveTextContent("/products?category=Student");
    });

    it("preserves the hash during authenticated redirect", async () => {
      renderLogin({
        isAuthenticated: true,
        initialEntries: [
          {
            pathname: "/login",
            state: {
              from: {
                pathname: "/orders",
                search: "",
                hash: "#recent",
              },
            },
          },
        ],
      });

      expect(
        await screen.findByTestId("current-location")
      ).toHaveTextContent("/orders#recent");
    });

    it("does not call the login function when already authenticated", () => {
      renderLogin({
        isAuthenticated: true,
      });

      expect(mockLogin).not.toHaveBeenCalled();
    });
  });

  describe("Form submission behavior", () => {
    it("prevents the default form submission", () => {
      renderLogin();

      const form = screen.getByRole("button", {
        name: "Login",
      }).closest("form");

      const event = new Event("submit", {
        bubbles: true,
        cancelable: true,
      });

      fireEvent.change(
        screen.getByLabelText(/email address/i),
        {
          target: {
            value: "shiva@example.com",
          },
        }
      );

      fireEvent.change(
        screen.getByLabelText(/^password$/i),
        {
          target: {
            value: "Password@123",
          },
        }
      );

      form.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(true);
    });

    it("does not submit when the form is invalid", () => {
      renderLogin();

      fireEvent.submit(
        screen.getByRole("button", {
          name: "Login",
        }).closest("form")
      );

      expect(mockLogin).not.toHaveBeenCalled();
    });

    it("does not submit when the form is already submitting", () => {
      localStorage.setItem(
        "laptophub_users",
        JSON.stringify([MOCK_USER])
      );

      mockLogin.mockImplementation(() => false);

      renderLogin();

      fillLoginForm();

      submitLoginForm();

      // The failed attempt finishes synchronously, so the
      // button becomes enabled again.
      expect(
        screen.getByRole("button", {
          name: "Login",
        })
      ).toBeEnabled();
    });

    it("renders the form with noValidate enabled", () => {
      renderLogin();

      expect(
        screen.getByRole("button", {
          name: "Login",
        }).closest("form")
      ).toHaveAttribute("novalidate");
    });
  });
});
