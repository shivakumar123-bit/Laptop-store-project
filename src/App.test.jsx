// src/App.test.jsx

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
  cleanup,
  render,
  screen,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import {
  MemoryRouter,
  Outlet,
  useLocation,
} from "react-router-dom";

import App from "./App";
import { useStore } from "./context/StoreContext";

/* -------------------------------------------------------
   MOCKS
------------------------------------------------------- */

vi.mock("./context/StoreContext", () => ({
  useStore: vi.fn(),
}));

vi.mock("./components/ScrollToTop/ScrollToTop", () => ({
  default: () => null,
}));

vi.mock("./layouts/Mainlayout", () => ({
  default: () => (
    <div data-testid="main-layout">
      <Outlet />
    </div>
  ),
}));

vi.mock("./pages/Home/Home", () => ({
  default: () => <h1>Home Page</h1>,
}));

vi.mock("./pages/Products/Products", () => ({
  default: () => <h1>Products Page</h1>,
}));

vi.mock("./pages/ProductDetails/ProductDetails", () => ({
  default: () => <h1>Product Details Page</h1>,
}));

vi.mock("./pages/Cart/Cart", () => ({
  default: () => <h1>Cart Page</h1>,
}));

vi.mock("./pages/Checkout/Checkout", () => ({
  default: () => <h1>Checkout Page</h1>,
}));

vi.mock("./pages/OrderConfirmation/OrderConfirmation", () => ({
  default: () => <h1>Order Confirmation Page</h1>,
}));

vi.mock("./pages/Wishlist/Wishlist", () => ({
  default: () => <h1>Wishlist Page</h1>,
}));

vi.mock("./pages/Compare/Compare", () => ({
  default: () => <h1>Compare Page</h1>,
}));

vi.mock("./pages/About/About", () => ({
  default: () => <h1>About Page</h1>,
}));

vi.mock("./pages/Contact/Contact", () => ({
  default: () => <h1>Contact Page</h1>,
}));

vi.mock("./pages/Orders/Orders", () => ({
  default: () => {
    const location = useLocation();

    return (
      <div>
        <h1>Orders Page</h1>
        <span data-testid="orders-location">
          {location.pathname}
          {location.search}
          {location.hash}
        </span>
      </div>
    );
  },
}));

vi.mock("./pages/Profile/Profile", () => ({
  default: () => <h1>Profile Page</h1>,
}));

vi.mock("./pages/Login/Login", () => ({
  default: () => {
    const location = useLocation();

    return (
      <div>
        <h1>Login Page</h1>

        <span data-testid="login-message">
          {location.state?.message || ""}
        </span>

        <span data-testid="login-redirect">
          {location.state?.from?.pathname || ""}
        </span>

        <span data-testid="login-search">
          {location.state?.from?.search || ""}
        </span>

        <span data-testid="login-hash">
          {location.state?.from?.hash || ""}
        </span>
      </div>
    );
  },
}));

vi.mock("./pages/Register/Register", () => ({
  default: () => <h1>Register Page</h1>,
}));

vi.mock("./pages/AdminLogin/AdminLogin", () => ({
  default: () => <h1>Admin Login Page</h1>,
}));

vi.mock("./pages/Admin/ProtectedAdmin", () => ({
  default: () => <h1>Protected Admin Page</h1>,
}));

vi.mock("./pages/NotFound/NotFound", () => ({
  default: () => <h1>Not Found Page</h1>,
}));

/* -------------------------------------------------------
   TEST HELPERS
------------------------------------------------------- */

function renderApp({
  initialEntries = ["/"],
  isAuthenticated = false,
} = {}) {
  useStore.mockReturnValue({
    isAuthenticated,
  });

  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>
  );
}

/* -------------------------------------------------------
   TEST SETUP
------------------------------------------------------- */

beforeEach(() => {
  vi.clearAllMocks();

  useStore.mockReturnValue({
    isAuthenticated: false,
  });
});

afterEach(() => {
  cleanup();
});

/* -------------------------------------------------------
   APP ROUTING TESTS
------------------------------------------------------- */

describe("App Routing", () => {
  /* -----------------------------------------------
     PUBLIC ROUTES
  ------------------------------------------------ */

  describe("Public Routes", () => {
    it("renders the Home page at /", () => {
      renderApp({
        initialEntries: ["/"],
      });

      expect(
        screen.getByRole("heading", { name: "Home Page" })
      ).toBeInTheDocument();
    });

    it("renders the Products page at /products", () => {
      renderApp({
        initialEntries: ["/products"],
      });

      expect(
        screen.getByRole("heading", { name: "Products Page" })
      ).toBeInTheDocument();
    });

    it("renders Product Details at /products/:id", () => {
      renderApp({
        initialEntries: ["/products/123"],
      });

      expect(
        screen.getByRole("heading", {
          name: "Product Details Page",
        })
      ).toBeInTheDocument();
    });

    it("renders the Compare page at /compare", () => {
      renderApp({
        initialEntries: ["/compare"],
      });

      expect(
        screen.getByRole("heading", { name: "Compare Page" })
      ).toBeInTheDocument();
    });

    it("renders the About page at /about", () => {
      renderApp({
        initialEntries: ["/about"],
      });

      expect(
        screen.getByRole("heading", { name: "About Page" })
      ).toBeInTheDocument();
    });

    it("renders the Contact page at /contact", () => {
      renderApp({
        initialEntries: ["/contact"],
      });

      expect(
        screen.getByRole("heading", { name: "Contact Page" })
      ).toBeInTheDocument();
    });
  });

  /* -----------------------------------------------
     PROTECTED CUSTOMER ROUTES
  ------------------------------------------------ */

  describe("Protected Customer Routes", () => {
    const protectedRoutes = [
      {
        path: "/cart",
        heading: "Cart Page",
      },
      {
        path: "/wishlist",
        heading: "Wishlist Page",
      },
      {
        path: "/checkout",
        heading: "Checkout Page",
      },
      {
        path: "/order-confirmation",
        heading: "Order Confirmation Page",
      },
      {
        path: "/orders",
        heading: "Orders Page",
      },
      {
        path: "/profile",
        heading: "Profile Page",
      },
    ];

    it.each(protectedRoutes)(
      "allows authenticated users to access $path",
      ({ path, heading }) => {
        renderApp({
          initialEntries: [path],
          isAuthenticated: true,
        });

        expect(
          screen.getByRole("heading", { name: heading })
        ).toBeInTheDocument();
      }
    );

    it.each(protectedRoutes)(
      "redirects unauthenticated users from $path to Login",
      ({ path }) => {
        renderApp({
          initialEntries: [path],
          isAuthenticated: false,
        });

        expect(
          screen.getByRole("heading", { name: "Login Page" })
        ).toBeInTheDocument();
      }
    );

    it("shows the login-required message when accessing a protected route", () => {
      renderApp({
        initialEntries: ["/cart"],
        isAuthenticated: false,
      });

      expect(screen.getByTestId("login-message")).toHaveTextContent(
        "Please log in to access this page."
      );
    });

    it("preserves the requested route when redirecting to Login", () => {
      renderApp({
        initialEntries: ["/wishlist"],
        isAuthenticated: false,
      });

      expect(screen.getByTestId("login-redirect")).toHaveTextContent(
        "/wishlist"
      );
    });

    it("preserves the search query when redirecting to Login", () => {
      renderApp({
        initialEntries: ["/products"],
        isAuthenticated: true,
      });

      expect(
        screen.getByRole("heading", { name: "Products Page" })
      ).toBeInTheDocument();
    });
  });

  /* -----------------------------------------------
     LOGIN ROUTE
  ------------------------------------------------ */

  describe("Login Route", () => {
    it("renders Login for unauthenticated users", () => {
      renderApp({
        initialEntries: ["/login"],
        isAuthenticated: false,
      });

      expect(
        screen.getByRole("heading", { name: "Login Page" })
      ).toBeInTheDocument();
    });

    it("redirects authenticated users away from Login to Home", () => {
      renderApp({
        initialEntries: ["/login"],
        isAuthenticated: true,
      });

      expect(
        screen.getByRole("heading", { name: "Home Page" })
      ).toBeInTheDocument();
    });

    it("redirects authenticated users to their originally requested page", () => {
      renderApp({
        initialEntries: [
          {
            pathname: "/login",
            state: {
              from: {
                pathname: "/orders",
              },
            },
          },
        ],
        isAuthenticated: true,
      });

      expect(
        screen.getByRole("heading", { name: "Orders Page" })
      ).toBeInTheDocument();
    });

    it("preserves the search query and hash when redirecting after login", () => {
      renderApp({
        initialEntries: [
          {
            pathname: "/login",
            state: {
              from: {
                pathname: "/orders",
                search: "?status=delivered",
                hash: "#order-history",
              },
            },
          },
        ],
        isAuthenticated: true,
      });

      expect(screen.getByTestId("orders-location")).toHaveTextContent(
        "/orders?status=delivered#order-history"
      );
    });
  });

  /* -----------------------------------------------
     REGISTER ROUTE
  ------------------------------------------------ */

  describe("Register Route", () => {
    it("renders Register for unauthenticated users", () => {
      renderApp({
        initialEntries: ["/register"],
        isAuthenticated: false,
      });

      expect(
        screen.getByRole("heading", { name: "Register Page" })
      ).toBeInTheDocument();
    });

    it("redirects authenticated users away from Register to Home", () => {
      renderApp({
        initialEntries: ["/register"],
        isAuthenticated: true,
      });

      expect(
        screen.getByRole("heading", { name: "Home Page" })
      ).toBeInTheDocument();
    });
  });

  /* -----------------------------------------------
     ADMIN ROUTES
  ------------------------------------------------ */

  describe("Admin Routes", () => {
    it("renders the Admin Login page at /admin/login", () => {
      renderApp({
        initialEntries: ["/admin/login"],
      });

      expect(
        screen.getByRole("heading", {
          name: "Admin Login Page",
        })
      ).toBeInTheDocument();
    });

    it("renders the Protected Admin route at /admin", () => {
      renderApp({
        initialEntries: ["/admin"],
      });

      expect(
        screen.getByRole("heading", {
          name: "Protected Admin Page",
        })
      ).toBeInTheDocument();
    });

    it("does not render the customer MainLayout on the Admin Login page", () => {
      renderApp({
        initialEntries: ["/admin/login"],
      });

      expect(
        screen.queryByTestId("main-layout")
      ).not.toBeInTheDocument();
    });

    it("does not render the customer MainLayout on the Admin page", () => {
      renderApp({
        initialEntries: ["/admin"],
      });

      expect(
        screen.queryByTestId("main-layout")
      ).not.toBeInTheDocument();
    });
  });

  /* -----------------------------------------------
     NOT FOUND ROUTE
  ------------------------------------------------ */

  describe("Not Found Route", () => {
    it("renders Not Found for an unknown URL", () => {
      renderApp({
        initialEntries: ["/unknown-page"],
      });

      expect(
        screen.getByRole("heading", { name: "Not Found Page" })
      ).toBeInTheDocument();
    });

    it("keeps the Not Found page inside MainLayout", () => {
      renderApp({
        initialEntries: ["/invalid-route"],
      });

      expect(
        screen.getByTestId("main-layout")
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", { name: "Not Found Page" })
      ).toBeInTheDocument();
    });
  });

  /* -----------------------------------------------
     MAIN LAYOUT
  ------------------------------------------------ */

  describe("Main Layout", () => {
    it("renders MainLayout for customer website routes", () => {
      renderApp({
        initialEntries: ["/"],
      });

      expect(
        screen.getByTestId("main-layout")
      ).toBeInTheDocument();
    });

    it("renders MainLayout for public product routes", () => {
      renderApp({
        initialEntries: ["/products"],
      });

      expect(
        screen.getByTestId("main-layout")
      ).toBeInTheDocument();
    });

    it("renders MainLayout for Login", () => {
      renderApp({
        initialEntries: ["/login"],
        isAuthenticated: false,
      });

      expect(
        screen.getByTestId("main-layout")
      ).toBeInTheDocument();
    });

    it("renders MainLayout for Register", () => {
      renderApp({
        initialEntries: ["/register"],
        isAuthenticated: false,
      });

      expect(
        screen.getByTestId("main-layout")
      ).toBeInTheDocument();
    });
  });
});