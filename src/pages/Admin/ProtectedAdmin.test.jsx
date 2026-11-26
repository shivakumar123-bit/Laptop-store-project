
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
} from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedAdmin from "./ProtectedAdmin";

// Mock the Admin component to test ProtectedAdmin independently.
vi.mock("./Admin", () => ({
  default: () => <div data-testid="admin-dashboard">Admin Dashboard</div>,
}));

const AUTH_KEY = "laptophub_admin_authenticated";

const renderProtectedAdmin = (initialEntries = ["/admin"]) => {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/admin" element={<ProtectedAdmin />} />
        <Route
          path="/admin/login"
          element={<div data-testid="admin-login">Admin Login Page</div>}
        />
      </Routes>
    </MemoryRouter>
  );
};

describe("ProtectedAdmin", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  // Authentication and access control
  describe("Authentication", () => {
    it("redirects unauthenticated users to the admin login page", () => {
      renderProtectedAdmin();

      expect(screen.getByTestId("admin-login")).toBeInTheDocument();
      expect(screen.queryByTestId("admin-dashboard")).not.toBeInTheDocument();
    });

    it("renders the admin dashboard when authenticated", () => {
      sessionStorage.setItem(AUTH_KEY, "true");

      renderProtectedAdmin();

      expect(screen.getByTestId("admin-dashboard")).toBeInTheDocument();
      expect(screen.queryByTestId("admin-login")).not.toBeInTheDocument();
    });

    it("does not allow access when authentication value is false", () => {
      sessionStorage.setItem(AUTH_KEY, "false");

      renderProtectedAdmin();

      expect(screen.getByTestId("admin-login")).toBeInTheDocument();
      expect(screen.queryByTestId("admin-dashboard")).not.toBeInTheDocument();
    });

    it("does not allow access when authentication value is invalid", () => {
      sessionStorage.setItem(AUTH_KEY, "yes");

      renderProtectedAdmin();

      expect(screen.getByTestId("admin-login")).toBeInTheDocument();
      expect(screen.queryByTestId("admin-dashboard")).not.toBeInTheDocument();
    });

    it("does not render the logout button when unauthenticated", () => {
      renderProtectedAdmin();

      expect(
        screen.queryByRole("button", { name: /admin logout/i })
      ).not.toBeInTheDocument();
    });
  });

  // Admin dashboard
  describe("Admin dashboard", () => {
    beforeEach(() => {
      sessionStorage.setItem(AUTH_KEY, "true");
    });

    it("renders the Admin component", () => {
      renderProtectedAdmin();

      expect(screen.getByTestId("admin-dashboard")).toBeInTheDocument();
    });

    it("renders the admin logout button", () => {
      renderProtectedAdmin();

      expect(
        screen.getByRole("button", { name: /admin logout/i })
      ).toBeInTheDocument();
    });

    it("renders the logout icon", () => {
      renderProtectedAdmin();

      const logoutButton = screen.getByRole("button", {
        name: /admin logout/i,
      });

      expect(
        logoutButton.querySelector(".bi-box-arrow-right")
      ).toBeInTheDocument();
    });

    it("sets the logout button title", () => {
      renderProtectedAdmin();

      expect(
        screen.getByTitle("Logout from admin")
      ).toBeInTheDocument();
    });

    it("renders the logout button as a button type", () => {
      renderProtectedAdmin();

      expect(
        screen.getByRole("button", { name: /admin logout/i })
      ).toHaveAttribute("type", "button");
    });
  });

  // Logout functionality
  describe("Admin logout", () => {
    beforeEach(() => {
      sessionStorage.setItem(AUTH_KEY, "true");
    });

    it("removes admin authentication from session storage", () => {
      renderProtectedAdmin();

      fireEvent.click(
        screen.getByRole("button", { name: /admin logout/i })
      );

      expect(sessionStorage.getItem(AUTH_KEY)).toBeNull();
    });

    it("redirects to the admin login page after logout", () => {
      renderProtectedAdmin();

      fireEvent.click(
        screen.getByRole("button", { name: /admin logout/i })
      );

      expect(screen.getByTestId("admin-login")).toBeInTheDocument();
    });

    it("does not display the admin dashboard after logout", () => {
      renderProtectedAdmin();

      fireEvent.click(
        screen.getByRole("button", { name: /admin logout/i })
      );

      expect(
        screen.queryByTestId("admin-dashboard")
      ).not.toBeInTheDocument();
    });

    it("does not display the logout button after logout", () => {
      renderProtectedAdmin();

      fireEvent.click(
        screen.getByRole("button", { name: /admin logout/i })
      );

      expect(
        screen.queryByRole("button", { name: /admin logout/i })
      ).not.toBeInTheDocument();
    });
  });
});
