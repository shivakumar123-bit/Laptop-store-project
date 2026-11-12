
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

// Mock MainLayout and render its nested routes using Outlet
vi.mock("./layouts/MainLayout", async () => {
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

// Mock Home page
vi.mock("./pages/Home/Home", () => ({
  default: () => <h1>Home Page</h1>,
}));

// Mock Products page
vi.mock("./pages/Products/Products", () => ({
  default: () => <h1>Products Page</h1>,
}));

function renderApp(route = "/") {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>
  );
}

describe("App Component Tests", () => {
  afterEach(() => {
    cleanup();
  });

  it("should render App successfully", () => {
    renderApp("/");
    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });

  it("should render the Home page at /", () => {
    renderApp("/");
    expect(
      screen.getByRole("heading", { name: "Home Page" })
    ).toBeInTheDocument();
  });

  it("should render the Products page at /products", () => {
    renderApp("/products");
    expect(
      screen.getByRole("heading", { name: "Products Page" })
    ).toBeInTheDocument();
  });

  it("should render Product Details placeholder", () => {
    renderApp("/products/1");

    expect(
      screen.getByRole("heading", { name: "Product Details" })
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Product details page will be developed in the next task."
      )
    ).toBeInTheDocument();
  });

  it("should render Cart placeholder", () => {
    renderApp("/cart");

    expect(
      screen.getByRole("heading", { name: "Your Cart" })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Cart page will be developed in the next task.")
    ).toBeInTheDocument();
  });

  it("should render Wishlist placeholder", () => {
    renderApp("/wishlist");

    expect(
      screen.getByRole("heading", { name: "Your Wishlist" })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Wishlist page will be developed in the next task.")
    ).toBeInTheDocument();
  });

  it("should render Compare placeholder", () => {
    renderApp("/compare");

    expect(
      screen.getByRole("heading", { name: "Compare Laptops" })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Compare page will be developed in the next task.")
    ).toBeInTheDocument();
  });

  it("should render MainLayout on the Home page", () => {
    renderApp("/");
    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });

  it("should render MainLayout on the Products page", () => {
    renderApp("/products");
    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });

  it("should render MainLayout on the Cart page", () => {
    renderApp("/cart");
    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });

  it("should render MainLayout on the Wishlist page", () => {
    renderApp("/wishlist");
    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });

  it("should render MainLayout on the Compare page", () => {
    renderApp("/compare");
    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });

  it("should display the header", () => {
    renderApp("/");
    expect(screen.getByText("Mock Header")).toBeInTheDocument();
  });

  it("should display the footer", () => {
    renderApp("/");
    expect(screen.getByText("Mock Footer")).toBeInTheDocument();
  });

  it("should redirect unknown routes to Home", () => {
    renderApp("/unknown-route");

    expect(
      screen.getByRole("heading", { name: "Home Page" })
    ).toBeInTheDocument();
  });

  it("should redirect unknown nested routes to Home", () => {
    renderApp("/invalid/page");

    expect(
      screen.getByRole("heading", { name: "Home Page" })
    ).toBeInTheDocument();
  });

  it("should display the product details route for any product ID", () => {
    renderApp("/products/123");

    expect(
      screen.getByRole("heading", { name: "Product Details" })
    ).toBeInTheDocument();
  });

  it("should keep the product details page inside MainLayout", () => {
    renderApp("/products/123");

    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });

  it("should keep the Cart page inside MainLayout", () => {
    renderApp("/cart");

    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });

  it("should keep the Wishlist page inside MainLayout", () => {
    renderApp("/wishlist");

    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });

  it("should keep the Compare page inside MainLayout", () => {
    renderApp("/compare");

    expect(screen.getByTestId("main-layout")).toBeInTheDocument();
  });
});
