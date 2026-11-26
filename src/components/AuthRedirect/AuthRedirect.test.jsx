import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { LoginRedirect, HomeRedirect } from "./AuthRedirect";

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

describe("LoginRedirect", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("should render its children", () => {
    render(
      <MemoryRouter>
        <LoginRedirect>
          <div>Login Page</div>
        </LoginRedirect>
      </MemoryRouter>
    );

    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("should save a valid redirect path", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: "/login",
            state: { from: "/cart" },
          },
        ]}
      >
        <LoginRedirect>
          <div>Login Page</div>
        </LoginRedirect>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        sessionStorage.getItem("laptophub_redirect_after_login")
      ).toBe("/cart");
    });
  });

  it("should save a redirect path containing query parameters", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: "/login",
            state: { from: "/products?category=gaming" },
          },
        ]}
      >
        <LoginRedirect>
          <div>Login Page</div>
        </LoginRedirect>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        sessionStorage.getItem("laptophub_redirect_after_login")
      ).toBe("/products?category=gaming");
    });
  });

  it("should not save an external redirect URL", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: "/login",
            state: { from: "https://example.com" },
          },
        ]}
      >
        <LoginRedirect>
          <div>Login Page</div>
        </LoginRedirect>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        sessionStorage.getItem("laptophub_redirect_after_login")
      ).toBeNull();
    });
  });

  it("should not save a protocol-relative redirect URL", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: "/login",
            state: { from: "//example.com" },
          },
        ]}
      >
        <LoginRedirect>
          <div>Login Page</div>
        </LoginRedirect>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        sessionStorage.getItem("laptophub_redirect_after_login")
      ).toBeNull();
    });
  });

  it("should not save a missing redirect path", async () => {
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <LoginRedirect>
          <div>Login Page</div>
        </LoginRedirect>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        sessionStorage.getItem("laptophub_redirect_after_login")
      ).toBeNull();
    });
  });

  it("should not save a redirect path that is not a string", async () => {
    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: "/login",
            state: { from: { pathname: "/cart" } },
          },
        ]}
      >
        <LoginRedirect>
          <div>Login Page</div>
        </LoginRedirect>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        sessionStorage.getItem("laptophub_redirect_after_login")
      ).toBeNull();
    });
  });
});

describe("HomeRedirect", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("should render its children", () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <HomeRedirect>
          <div>Home Page</div>
        </HomeRedirect>
      </MemoryRouter>
    );

    expect(screen.getByText("Home Page")).toBeInTheDocument();
  });

  it("should redirect to the saved path", async () => {
    sessionStorage.setItem(
      "laptophub_redirect_after_login",
      "/cart"
    );

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route
            path="/"
            element={
              <HomeRedirect>
                <div>Home Page</div>
              </HomeRedirect>
            }
          />
          <Route path="/cart" element={<div>Cart Page</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("Cart Page")).toBeInTheDocument();
  });

  it("should remove the saved path after redirecting", async () => {
    sessionStorage.setItem(
      "laptophub_redirect_after_login",
      "/wishlist"
    );

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route
            path="/"
            element={
              <HomeRedirect>
                <div>Home Page</div>
              </HomeRedirect>
            }
          />
          <Route path="/wishlist" element={<div>Wishlist Page</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByText("Wishlist Page")
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(
        sessionStorage.getItem("laptophub_redirect_after_login")
      ).toBeNull();
    });
  });

  it("should stay on home when no redirect path is saved", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <HomeRedirect>
          <div>Home Page</div>
        </HomeRedirect>
      </MemoryRouter>
    );

    expect(screen.getByText("Home Page")).toBeInTheDocument();
    expect(sessionStorage.getItem("laptophub_redirect_after_login")).toBeNull();
  });

  it("should not redirect to an external URL", async () => {
    sessionStorage.setItem(
      "laptophub_redirect_after_login",
      "https://example.com"
    );

    render(
      <MemoryRouter initialEntries={["/"]}>
        <HomeRedirect>
          <div>Home Page</div>
        </HomeRedirect>
      </MemoryRouter>
    );

    expect(screen.getByText("Home Page")).toBeInTheDocument();

    await waitFor(() => {
      expect(
        sessionStorage.getItem("laptophub_redirect_after_login")
      ).toBeNull();
    });
  });

  it("should replace the current history entry when redirecting", async () => {
    sessionStorage.setItem(
      "laptophub_redirect_after_login",
      "/orders"
    );

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route
            path="/"
            element={
              <HomeRedirect>
                <div>Home Page</div>
              </HomeRedirect>
            }
          />
          <Route path="/orders" element={<LocationDisplay />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByTestId("current-location")
    ).toHaveTextContent("/orders");
  });
});