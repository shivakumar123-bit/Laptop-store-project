import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedAdmin from "./ProtectedAdmin";

vi.mock("./Admin", () => ({
  default: ({ onLogout }) => (
    <div data-testid="admin-dashboard">
      Admin Dashboard
      <button type="button" aria-label="Admin Logout" title="Logout from admin" onClick={onLogout}>
        <i className="bi bi-box-arrow-right" />
        Logout
      </button>
    </div>
  ),
}));

const AUTH_KEY = "laptophub_admin_authenticated";

const renderProtectedAdmin = (initialEntries = ["/admin"]) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/admin" element={<ProtectedAdmin />} />
        <Route path="/admin/login" element={<div data-testid="admin-login">Admin Login Page</div>} />
      </Routes>
    </MemoryRouter>
  );

describe("ProtectedAdmin", () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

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
  });

  it("does not allow access when authentication value is invalid", () => {
    sessionStorage.setItem(AUTH_KEY, "yes");
    renderProtectedAdmin();
    expect(screen.getByTestId("admin-login")).toBeInTheDocument();
  });

  it("does not render the logout button when unauthenticated", () => {
    renderProtectedAdmin();
    expect(screen.queryByRole("button", { name: /admin logout/i })).not.toBeInTheDocument();
  });

  it("renders the admin logout button in the authenticated dashboard", () => {
    sessionStorage.setItem(AUTH_KEY, "true");
    renderProtectedAdmin();
    expect(screen.getByRole("button", { name: /admin logout/i })).toBeInTheDocument();
  });

  it("renders the logout icon", () => {
    sessionStorage.setItem(AUTH_KEY, "true");
    renderProtectedAdmin();
    expect(screen.getByRole("button", { name: /admin logout/i }).querySelector(".bi-box-arrow-right")).toBeInTheDocument();
  });

  it("sets the logout button title", () => {
    sessionStorage.setItem(AUTH_KEY, "true");
    renderProtectedAdmin();
    expect(screen.getByTitle("Logout from admin")).toBeInTheDocument();
  });

  it("renders the logout button with button type", () => {
    sessionStorage.setItem(AUTH_KEY, "true");
    renderProtectedAdmin();
    expect(screen.getByRole("button", { name: /admin logout/i })).toHaveAttribute("type", "button");
  });

  it("removes admin authentication from session storage on logout", () => {
    sessionStorage.setItem(AUTH_KEY, "true");
    renderProtectedAdmin();
    fireEvent.click(screen.getByRole("button", { name: /admin logout/i }));
    expect(sessionStorage.getItem(AUTH_KEY)).toBeNull();
  });

  it("redirects to the admin login page after logout", () => {
    sessionStorage.setItem(AUTH_KEY, "true");
    renderProtectedAdmin();
    fireEvent.click(screen.getByRole("button", { name: /admin logout/i }));
    expect(screen.getByTestId("admin-login")).toBeInTheDocument();
  });

  it("does not display the dashboard after logout", () => {
    sessionStorage.setItem(AUTH_KEY, "true");
    renderProtectedAdmin();
    fireEvent.click(screen.getByRole("button", { name: /admin logout/i }));
    expect(screen.queryByTestId("admin-dashboard")).not.toBeInTheDocument();
  });

  it("does not display the logout button after logout", () => {
    sessionStorage.setItem(AUTH_KEY, "true");
    renderProtectedAdmin();
    fireEvent.click(screen.getByRole("button", { name: /admin logout/i }));
    expect(screen.queryByRole("button", { name: /admin logout/i })).not.toBeInTheDocument();
  });
});

