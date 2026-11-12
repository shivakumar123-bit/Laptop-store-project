
import {
  describe,
  it,
  expect,
  vi,
  afterEach,
} from "vitest";

import {
  render,
  screen,
  cleanup,
} from "@testing-library/react";

import "@testing-library/jest-dom";
import AppRoutes from "./AppRoutes";

// Mock MainLayout and render nested routes using Outlet
vi.mock("../layouts/MainLayout", async () => {
  const { Outlet } = await vi.importActual("react-router-dom");

  return {
    default: function MockMainLayout() {
      return (
        <div data-testid="main-layout">
          <header>Mock Header</header>

          <main>
            <Outlet />
          </main>

          <footer>Mock Footer</footer>
        </div>
      );
    },
  };
});

// Mock page components
vi.mock("../pages/Home/Home", () => ({
  default: () => <h1>Home Page</h1>,
}));

vi.mock("../pages/Products/Products", () => ({
  default: () => <h1>Products Page</h1>,
}));

vi.mock("../pages/ProductDetails/ProductDetails", () => ({
  default: () => <h1>Product Details Page</h1>,
}));

vi.mock("../pages/Cart/Cart", () => ({
  default: () => <h1>Cart Page</h1>,
}));

vi.mock("../pages/Wishlist/Wishlist", () => ({
  default: () => <h1>Wishlist Page</h1>,
}));

vi.mock("../pages/Compare/Compare", () => ({
  default: () => <h1>Compare Page</h1>,
}));

vi.mock("../pages/Orders/Orders", () => ({
  default: () => <h1>Orders Page</h1>,
}));

vi.mock("../pages/Checkout/Checkout", () => ({
  default: () => <h1>Checkout Page</h1>,
}));

vi.mock("../pages/Login/Login", () => ({
  default: () => <h1>Login Page</h1>,
}));

vi.mock("../pages/Register/Register", () => ({
  default: () => <h1>Register Page</h1>,
}));

vi.mock("../pages/Profile/Profile", () => ({
  default: () => <h1>Profile Page</h1>,
}));

vi.mock("../pages/About/About", () => ({
  default: () => <h1>About Page</h1>,
}));

vi.mock("../pages/Contact/Contact", () => ({
  default: () => <h1>Contact Page</h1>,
}));

// Render AppRoutes at a specific URL
function renderAppRoutes(route = "/") {
  window.history.replaceState({}, "", route);
  return render(<AppRoutes />);
}

describe("AppRoutes Tests", () => {
  afterEach(() => {
    cleanup();
    window.history.replaceState({}, "", "/");
  });

  // Main rendering test
  it("should render AppRoutes successfully", () => {
    renderAppRoutes("/");
    expect(screen.getByText("Home Page")).toBeInTheDocument();
  });

  // Individual route tests
  it("should render Home route", () => {
    renderAppRoutes("/");
    expect(screen.getByText("Home Page")).toBeInTheDocument();
  });

  it("should render Products route", () => {
    renderAppRoutes("/products");
    expect(screen.getByText("Products Page")).toBeInTheDocument();
  });

  it("should render ProductDetails route", () => {
    renderAppRoutes("/products/1");
    expect(screen.getByText("Product Details Page")).toBeInTheDocument();
  });

  it("should render Cart route", () => {
    renderAppRoutes("/cart");
    expect(screen.getByText("Cart Page")).toBeInTheDocument();
  });

  it("should render Wishlist route", () => {
    renderAppRoutes("/wishlist");
    expect(screen.getByText("Wishlist Page")).toBeInTheDocument();
  });

  it("should render Compare route", () => {
    renderAppRoutes("/compare");
    expect(screen.getByText("Compare Page")).toBeInTheDocument();
  });

  it("should render Orders route", () => {
    renderAppRoutes("/orders");
    expect(screen.getByText("Orders Page")).toBeInTheDocument();
  });

  it("should render Checkout route", () => {
    renderAppRoutes("/checkout");
    expect(screen.getByText("Checkout Page")).toBeInTheDocument();
  });

  it("should render Profile route", () => {
    renderAppRoutes("/profile");
    expect(screen.getByText("Profile Page")).toBeInTheDocument();
  });

  it("should render About route", () => {
    renderAppRoutes("/about");
    expect(screen.getByText("About Page")).toBeInTheDocument();
  });

  it("should render Contact route", () => {
    renderAppRoutes("/contact");
    expect(screen.getByText("Contact Page")).toBeInTheDocument();
  });

  // Authentication routes
  it("should render Login route", () => {
    renderAppRoutes("/login");
    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("should render Register route", () => {
    renderAppRoutes("/register");
    expect(screen.getByText("Register Page")).toBeInTheDocument();
  });

  // MainLayout tests
  it("should render MainLayout for Home route", () => {
    renderAppRoutes("/");
    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });

  it("should render MainLayout for Products route", () => {
    renderAppRoutes("/products");
    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });

  it("should render MainLayout for Cart route", () => {
    renderAppRoutes("/cart");
    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });

  it("should render MainLayout for Wishlist route", () => {
    renderAppRoutes("/wishlist");
    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });

  it("should not render MainLayout for Login route", () => {
    renderAppRoutes("/login");
    expect(screen.queryByTestId("main-layout")).not.toBeInTheDocument();
  });

  it("should not render MainLayout for Register route", () => {
    renderAppRoutes("/register");
    expect(screen.queryByTestId("main-layout")).not.toBeInTheDocument();
  });

  // Header and footer tests
  it("should render MainLayout header", () => {
    renderAppRoutes("/");
    expect(screen.getByText("Mock Header")).toBeInTheDocument();
  });

  it("should render MainLayout footer", () => {
    renderAppRoutes("/");
    expect(screen.getByText("Mock Footer")).toBeInTheDocument();
  });
});
