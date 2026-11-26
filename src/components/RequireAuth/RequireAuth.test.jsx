
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  cleanup,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import {
  MemoryRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import RequireAuth from "./RequireAuth";

const mockUseStore = vi.fn();

vi.mock("../../context/StoreContext", () => ({
  useStore: () => mockUseStore(),
}));

function LoginPage() {
  const location = useLocation();

  return (
    <div>
      <h1>Login Page</h1>

      <p data-testid="redirect-from">
        {location.state?.from || ""}
      </p>

      <p data-testid="redirect-message">
        {location.state?.message || ""}
      </p>
    </div>
  );
}

function ProtectedPage() {
  return <h1>Protected Content</h1>;
}

function renderRequireAuth({
  isAuthenticated = false,
  initialEntry = "/profile",
  children = <ProtectedPage />,
} = {}) {
  mockUseStore.mockReturnValue({
    isAuthenticated,
  });

  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route
          path="/login"
          element={<LoginPage />}
        />

        <Route
          path="*"
          element={
            <RequireAuth>
              {children}
            </RequireAuth>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe("RequireAuth", () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();

    mockUseStore.mockReturnValue({
      isAuthenticated: false,
    });
  });

  // Rendering protected content

  it("should render protected content when authenticated", () => {
    renderRequireAuth({
      isAuthenticated: true,
    });

    expect(
      screen.getByRole("heading", {
        name: "Protected Content",
      })
    ).toBeInTheDocument();
  });

  it("should not redirect authenticated users to login", () => {
    renderRequireAuth({
      isAuthenticated: true,
    });

    expect(
      screen.queryByRole("heading", {
        name: "Login Page",
      })
    ).not.toBeInTheDocument();
  });

  it("should render the provided children", () => {
    renderRequireAuth({
      isAuthenticated: true,
      children: <p>Custom protected component</p>,
    });

    expect(
      screen.getByText("Custom protected component")
    ).toBeInTheDocument();
  });

  it("should render multiple child elements when authenticated", () => {
    renderRequireAuth({
      isAuthenticated: true,
      children: (
        <>
          <h1>Dashboard</h1>
          <p>Welcome to your dashboard</p>
        </>
      ),
    });

    expect(
      screen.getByRole("heading", {
        name: "Dashboard",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Welcome to your dashboard")
    ).toBeInTheDocument();
  });

  // Redirecting unauthenticated users

  it("should redirect unauthenticated users to login", () => {
    renderRequireAuth({
      isAuthenticated: false,
    });

    expect(
      screen.getByRole("heading", {
        name: "Login Page",
      })
    ).toBeInTheDocument();
  });

  it("should not render protected content when unauthenticated", () => {
    renderRequireAuth({
      isAuthenticated: false,
    });

    expect(
      screen.queryByRole("heading", {
        name: "Protected Content",
      })
    ).not.toBeInTheDocument();
  });

  it("should redirect to the /login route", () => {
    renderRequireAuth({
      isAuthenticated: false,
      initialEntry: "/orders",
    });

    expect(
      screen.getByRole("heading", {
        name: "Login Page",
      })
    ).toBeInTheDocument();
  });

  // Preserving the requested URL

  it("should preserve the requested pathname in redirect state", () => {
    renderRequireAuth({
      isAuthenticated: false,
      initialEntry: "/profile",
    });

    expect(
      screen.getByTestId("redirect-from")
    ).toHaveTextContent("/profile");
  });

  it("should preserve the requested pathname and query string", () => {
    renderRequireAuth({
      isAuthenticated: false,
      initialEntry: "/products?category=Gaming",
    });

    expect(
      screen.getByTestId("redirect-from")
    ).toHaveTextContent("/products?category=Gaming");
  });

  it("should preserve multiple query parameters", () => {
    renderRequireAuth({
      isAuthenticated: false,
      initialEntry: "/products?category=Gaming&sort=price-low",
    });

    expect(
      screen.getByTestId("redirect-from")
    ).toHaveTextContent(
      "/products?category=Gaming&sort=price-low"
    );
  });

  it("should preserve the requested cart route", () => {
    renderRequireAuth({
      isAuthenticated: false,
      initialEntry: "/cart",
    });

    expect(
      screen.getByTestId("redirect-from")
    ).toHaveTextContent("/cart");
  });

  it("should preserve the requested checkout route", () => {
    renderRequireAuth({
      isAuthenticated: false,
      initialEntry: "/checkout",
    });

    expect(
      screen.getByTestId("redirect-from")
    ).toHaveTextContent("/checkout");
  });

  it("should preserve the requested orders route", () => {
    renderRequireAuth({
      isAuthenticated: false,
      initialEntry: "/orders",
    });

    expect(
      screen.getByTestId("redirect-from")
    ).toHaveTextContent("/orders");
  });

  it("should preserve a nested product route", () => {
    renderRequireAuth({
      isAuthenticated: false,
      initialEntry: "/products/123",
    });

    expect(
      screen.getByTestId("redirect-from")
    ).toHaveTextContent("/products/123");
  });

  // Redirect message

  it("should provide the login redirect message", () => {
    renderRequireAuth({
      isAuthenticated: false,
    });

    expect(
      screen.getByTestId("redirect-message")
    ).toHaveTextContent(
      "Please log in to access this page."
    );
  });

  it("should provide redirect state with both from and message properties", () => {
    renderRequireAuth({
      isAuthenticated: false,
      initialEntry: "/wishlist",
    });

    expect(
      screen.getByTestId("redirect-from")
    ).toHaveTextContent("/wishlist");

    expect(
      screen.getByTestId("redirect-message")
    ).toHaveTextContent(
      "Please log in to access this page."
    );
  });

  // Authentication state

  it("should call useStore to check authentication", () => {
    renderRequireAuth({
      isAuthenticated: true,
    });

    expect(mockUseStore).toHaveBeenCalled();
  });

  it("should allow access when isAuthenticated is true", () => {
    renderRequireAuth({
      isAuthenticated: true,
      initialEntry: "/profile",
    });

    expect(
      screen.getByRole("heading", {
        name: "Protected Content",
      })
    ).toBeInTheDocument();
  });

  it("should deny access when isAuthenticated is false", () => {
    renderRequireAuth({
      isAuthenticated: false,
      initialEntry: "/profile",
    });

    expect(
      screen.queryByRole("heading", {
        name: "Protected Content",
      })
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: "Login Page",
      })
    ).toBeInTheDocument();
  });

  // Replace navigation behavior

  it("should replace the protected route with the login route", () => {
    renderRequireAuth({
      isAuthenticated: false,
      initialEntry: "/profile",
    });

    expect(
      screen.getByRole("heading", {
        name: "Login Page",
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Protected Content",
      })
    ).not.toBeInTheDocument();
  });
});
