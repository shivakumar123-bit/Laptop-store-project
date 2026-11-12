
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  act,
  cleanup,
  within,
} from "@testing-library/react";

import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";

import Home from "./Home";
import { useStore } from "../../context/StoreContext";

// Mock product data
vi.mock("../../data/products", () => ({
  default: [
    {
      id: 1,
      name: "ASUS Gaming Laptop",
      featured: true,
      trending: false,
      flashSale: false,
    },
    {
      id: 2,
      name: "HP Pavilion Laptop",
      featured: true,
      trending: true,
      flashSale: false,
    },
    {
      id: 3,
      name: "Dell Inspiron Laptop",
      featured: false,
      trending: true,
      flashSale: true,
    },
    {
      id: 4,
      name: "Lenovo ThinkPad",
      featured: false,
      trending: false,
      flashSale: true,
    },
  ],
}));

// Mock ProductCard
vi.mock("../../components/ProductCard/ProductCard", () => ({
  default: ({ product }) => (
    <article data-testid="product-card">
      <h3>{product.name}</h3>
    </article>
  ),
}));

// Mock StoreContext
vi.mock("../../context/StoreContext", () => ({
  useStore: vi.fn(),
}));

describe("Home Component Tests", () => {
  const mockSetMessage = vi.fn();

  const renderHome = () =>
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

  beforeEach(() => {
    vi.useFakeTimers();

    useStore.mockReturnValue({
      message: "",
      setMessage: mockSetMessage,
    });

    mockSetMessage.mockClear();
  });

  afterEach(() => {
    cleanup();
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  // Test 1
  it("should render Home component successfully", () => {
    renderHome();

    expect(screen.getByRole("main")).toBeInTheDocument();
  });

  // Test 2
  it("should have the home-page class", () => {
    renderHome();

    expect(screen.getByRole("main")).toHaveClass("home-page");
  });

  // Test 3
  it("should display the hero heading", () => {
    renderHome();

    expect(
      screen.getByRole("heading", {
        name: "Find Your Perfect Laptop",
      })
    ).toBeInTheDocument();
  });

  // Test 4
  it("should display the hero description", () => {
    renderHome();

    expect(
      screen.getByText(/Discover powerful laptops for work, study/i)
    ).toBeInTheDocument();
  });

  // Test 5
  it("should display the hero laptop image", () => {
    renderHome();

    expect(
      screen.getByAltText("Laptop displayed on a desk")
    ).toBeInTheDocument();
  });

  // Test 6
  it("should navigate to products using Explore Laptops", () => {
    renderHome();

    expect(
      screen.getByRole("link", { name: /Explore Laptops/i })
    ).toHaveAttribute("href", "/products");
  });

  // Test 7
  it("should navigate to deals using View Deals", () => {
    renderHome();

    expect(
      screen.getByRole("link", { name: /View Deals/i })
    ).toHaveAttribute("href", "/products?sort=deals");
  });

  // Test 8
  it("should display all four laptop categories", () => {
    renderHome();

    expect(screen.getByText("Gaming Laptops")).toBeInTheDocument();
    expect(screen.getByText("Student Laptops")).toBeInTheDocument();
    expect(screen.getByText("Business Laptops")).toBeInTheDocument();
    expect(screen.getByText("MacBook Laptops")).toBeInTheDocument();
  });

  // Test 9
  it("should display four category navigation links", () => {
    renderHome();

    const categoryLinks = screen
      .getAllByRole("link")
      .filter((link) => link.classList.contains("category-card"));

    expect(categoryLinks).toHaveLength(4);
  });

  // Test 10
  it("should navigate to the Gaming category", () => {
    renderHome();

    expect(
      screen.getByRole("link", { name: /Gaming Laptops/i })
    ).toHaveAttribute("href", "/products?category=Gaming");
  });

  // Test 11
  it("should display the Featured Laptops section", () => {
    renderHome();

    expect(
      screen.getByRole("heading", { name: "Featured Laptops" })
    ).toBeInTheDocument();
  });

  // Test 12
  it("should display only featured products", () => {
    renderHome();

    const section = screen
      .getByRole("heading", { name: "Featured Laptops" })
      .closest("section");

    expect(
      within(section).getAllByTestId("product-card")
    ).toHaveLength(2);

    expect(
      within(section).getByText("ASUS Gaming Laptop")
    ).toBeInTheDocument();

    expect(
      within(section).getByText("HP Pavilion Laptop")
    ).toBeInTheDocument();
  });

  // Test 13
  it("should display the Flash Sale section", () => {
    renderHome();

    expect(
      screen.getByRole("heading", { name: "Flash Sale" })
    ).toBeInTheDocument();
  });

  // Test 14
  it("should display flash sale products", () => {
    renderHome();

    const section = screen
      .getByRole("heading", { name: "Flash Sale" })
      .closest("section");

    expect(
      within(section).getAllByTestId("product-card")
    ).toHaveLength(2);
  });

  // Test 15
  it("should display the initial flash sale timer", () => {
    const { container } = renderHome();

    const timerValues = container.querySelectorAll(
      ".flash-timer strong"
    );

    expect(Array.from(timerValues).map((item) => item.textContent)).toEqual([
      "01",
      "00",
      "00",
    ]);
  });

  // Test 16
  it("should decrease the flash sale timer every second", () => {
    const { container } = renderHome();

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    const timerValues = container.querySelectorAll(
      ".flash-timer strong"
    );

    expect(Array.from(timerValues).map((item) => item.textContent)).toEqual([
      "00",
      "59",
      "59",
    ]);
  });

  // Test 17
  it("should display the promotional banner", () => {
    renderHome();

    expect(
      screen.getByRole("heading", {
        name: "Power Your Next Big Idea",
      })
    ).toBeInTheDocument();
  });

  // Test 18
  it("should display the promotional laptop image", () => {
    renderHome();

    expect(
      screen.getByAltText("Laptop promotion")
    ).toBeInTheDocument();
  });

  // Test 19
  it("should display the Trending Products section", () => {
    renderHome();

    expect(
      screen.getByRole("heading", { name: "Trending Products" })
    ).toBeInTheDocument();
  });

  // Test 20
  it("should display only trending products", () => {
    renderHome();

    const section = screen
      .getByRole("heading", { name: "Trending Products" })
      .closest("section");

    expect(
      within(section).getAllByTestId("product-card")
    ).toHaveLength(2);

    expect(
      within(section).getByText("HP Pavilion Laptop")
    ).toBeInTheDocument();

    expect(
      within(section).getByText("Dell Inspiron Laptop")
    ).toBeInTheDocument();
  });

  // Test 21
  it("should display the newsletter section", () => {
    renderHome();

    expect(
      screen.getByRole("heading", {
        name: "Get the Latest Laptop Deals",
      })
    ).toBeInTheDocument();
  });

  // Test 22
  it("should display the newsletter email input", () => {
    renderHome();

    expect(
      screen.getByPlaceholderText("Enter your email address")
    ).toHaveAttribute("type", "email");
  });

  // Test 23
  it("should display the Subscribe button", () => {
    renderHome();

    expect(
      screen.getByRole("button", { name: "Subscribe" })
    ).toBeInTheDocument();
  });

  // Test 24
  it("should subscribe successfully with a valid email", () => {
    renderHome();

    const emailInput = screen.getByPlaceholderText(
      "Enter your email address"
    );

    fireEvent.change(emailInput, {
      target: { value: "test@example.com" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Subscribe" })
    );

    expect(
      screen.getByText("Thanks for subscribing!")
    ).toBeInTheDocument();

    expect(emailInput).toHaveValue("");
  });

  // Test 25
  it("should hide the success message when the email changes", () => {
    renderHome();

    const emailInput = screen.getByPlaceholderText(
      "Enter your email address"
    );

    fireEvent.change(emailInput, {
      target: { value: "test@example.com" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Subscribe" })
    );

    expect(
      screen.getByText("Thanks for subscribing!")
    ).toBeInTheDocument();

    fireEvent.change(emailInput, {
      target: { value: "another@example.com" },
    });

    expect(
      screen.queryByText("Thanks for subscribing!")
    ).not.toBeInTheDocument();
  });

  // Test 26
  it("should display the store message when available", () => {
    useStore.mockReturnValue({
      message: "Product added to cart!",
      setMessage: mockSetMessage,
    });

    renderHome();

    expect(
      screen.getByText(/Product added to cart!/i)
    ).toBeInTheDocument();
  });

  // Test 27
  it("should clear the store message after 2500 milliseconds", () => {
    useStore.mockReturnValue({
      message: "Product added to cart!",
      setMessage: mockSetMessage,
    });

    renderHome();

    act(() => {
      vi.advanceTimersByTime(2500);
    });

    expect(mockSetMessage).toHaveBeenCalledWith("");
  });

  // Test 28
  it("should display all customer benefits", () => {
    const { container } = renderHome();

    const benefitsSection = container.querySelector(
      ".benefits-section"
    );

    expect(benefitsSection).toBeInTheDocument();

    expect(
      within(benefitsSection).getByText("Free Delivery")
    ).toBeInTheDocument();

    expect(
      within(benefitsSection).getByText("Genuine Products")
    ).toBeInTheDocument();

    expect(
      within(benefitsSection).getByText("Easy Returns")
    ).toBeInTheDocument();

    expect(
      within(benefitsSection).getByText("Customer Support")
    ).toBeInTheDocument();
  });

  // Test 29
  it("should display the Shop Now promotional link", () => {
    renderHome();

    expect(
      screen.getByRole("link", { name: /Shop Now/i })
    ).toHaveAttribute("href", "/products");
  });

  // Test 30
  it("should clean up timers when the component unmounts", () => {
    const { unmount } = renderHome();

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
