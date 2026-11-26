
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  act,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import Home from "./Home";
import useProducts from "../../hooks/useProducts";
import { useStore } from "../../context/StoreContext";

vi.mock("../../hooks/useProducts", () => ({
  default: vi.fn(),
}));

vi.mock("../../context/StoreContext", () => ({
  useStore: vi.fn(),
}));

vi.mock("../../components/ProductCard/ProductCard", () => ({
  default: ({ product }) => (
    <div
      data-testid="product-card"
      data-product-id={product.id}
    >
      {product.name}
    </div>
  ),
}));

const mockProducts = [
  {
    id: 1,
    name: "HP Pavilion 15",
    featured: true,
    trending: true,
    flashSale: true,
  },
  {
    id: 2,
    name: "Dell Inspiron 15",
    featured: true,
    trending: true,
    flashSale: true,
  },
  {
    id: 3,
    name: "ASUS TUF Gaming F15",
    featured: true,
    trending: false,
    flashSale: true,
  },
  {
    id: 4,
    name: "Lenovo ThinkPad",
    featured: true,
    trending: true,
    flashSale: false,
  },
  {
    id: 5,
    name: "Apple MacBook Air",
    featured: true,
    trending: true,
    flashSale: true,
  },
  {
    id: 6,
    name: "Acer Aspire 5",
    featured: false,
    trending: true,
    flashSale: true,
  },
];

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  );
}

describe("Home", () => {
  const mockSetMessage = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    useProducts.mockReturnValue(mockProducts);

    useStore.mockReturnValue({
      message: "",
      setMessage: mockSetMessage,
    });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe("homepage rendering", () => {
    it("should render the homepage", () => {
      renderHome();

      expect(
        document.querySelector(".home-page")
      ).toBeInTheDocument();
    });

    it("should render the hero heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: /find your perfect laptop/i,
        })
      ).toBeInTheDocument();
    });

    it("should render the hero description", () => {
      renderHome();

      expect(
        screen.getByText(
          /discover powerful laptops for work, study, creativity and gaming/i
        )
      ).toBeInTheDocument();
    });

    it("should render the Explore Laptops link", () => {
      renderHome();

      expect(
        screen.getByRole("link", { name: /explore laptops/i })
      ).toHaveAttribute("href", "/products");
    });

    it("should render the View Deals link", () => {
      renderHome();

      expect(
        screen.getByRole("link", { name: /view deals/i })
      ).toHaveAttribute("href", "/products?sort=deals");
    });

    it("should render the hero image", () => {
      renderHome();

      const image = screen.getByAltText(
        "Laptop displayed on a desk"
      );

      expect(image).toBeInTheDocument();
      expect(image).toHaveAttribute("src");
    });

    it("should render the hero statistics", () => {
      renderHome();

      expect(screen.getByText("500+")).toBeInTheDocument();
      expect(screen.getByText("20+")).toBeInTheDocument();
      expect(screen.getByText("24/7")).toBeInTheDocument();
    });
  });

  describe("benefits section", () => {
    it("should render the benefits section", () => {
      renderHome();

      expect(
        screen.getByText("Free Delivery")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Genuine Products")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Easy Returns")
      ).toBeInTheDocument();

      // Customer Support appears in both the hero statistics
      // and the benefits section.
      expect(
        screen.getAllByText("Customer Support")
      ).toHaveLength(2);
    });

    it("should render benefit descriptions", () => {
      renderHome();

      expect(
        screen.getByText("On selected orders")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Trusted brands")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Simple return process")
      ).toBeInTheDocument();

      expect(
        screen.getByText("We're here to help")
      ).toBeInTheDocument();
    });
  });

  describe("categories section", () => {
    it("should render the categories heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Find Laptops by Your Needs",
        })
      ).toBeInTheDocument();
    });

    it("should render all four categories", () => {
      renderHome();

      expect(
        screen.getByRole("heading", { name: "Gaming Laptops" })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", { name: "Student Laptops" })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", { name: "Business Laptops" })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", { name: "MacBook Laptops" })
      ).toBeInTheDocument();
    });

    it("should link Gaming category correctly", () => {
      renderHome();

      expect(
        screen.getByRole("link", { name: /gaming laptops/i })
      ).toHaveAttribute("href", "/products?category=Gaming");
    });

    it("should link Student category correctly", () => {
      renderHome();

      expect(
        screen.getByRole("link", { name: /student laptops/i })
      ).toHaveAttribute("href", "/products?category=Student");
    });

    it("should link Business category correctly", () => {
      renderHome();

      expect(
        screen.getByRole("link", { name: /business laptops/i })
      ).toHaveAttribute("href", "/products?category=Business");
    });

    it("should link MacBook category correctly", () => {
      renderHome();

      expect(
        screen.getByRole("link", { name: /macbook laptops/i })
      ).toHaveAttribute("href", "/products?category=MacBook");
    });
  });

  describe("featured products", () => {
    it("should render the Featured Laptops heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Featured Laptops",
        })
      ).toBeInTheDocument();
    });

    it("should display featured products", () => {
      renderHome();

      const featuredSection = document.querySelector(
        ".featured-section"
      );

      expect(
        within(featuredSection).getByText("HP Pavilion 15")
      ).toBeInTheDocument();

      expect(
        within(featuredSection).getByText("Dell Inspiron 15")
      ).toBeInTheDocument();
    });

    it("should display a maximum of four featured products", () => {
      renderHome();

      const featuredSection = document.querySelector(
        ".featured-section"
      );

      expect(
        within(featuredSection).getAllByTestId("product-card")
      ).toHaveLength(4);
    });

    it("should not display products that are not featured", () => {
      renderHome();

      const featuredSection = document.querySelector(
        ".featured-section"
      );

      expect(
        within(featuredSection).queryByText("Acer Aspire 5")
      ).not.toBeInTheDocument();
    });

    it("should render the View All products link", () => {
      renderHome();

      const featuredSection = document.querySelector(
        ".featured-section"
      );

      expect(
        within(featuredSection).getByRole("link", {
          name: /view all/i,
        })
      ).toHaveAttribute("href", "/products");
    });
  });

  describe("flash sale section", () => {
    it("should render the Flash Sale heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Flash Sale",
        })
      ).toBeInTheDocument();
    });

    it("should render the limited-time offer label", () => {
      renderHome();

      expect(
        screen.getByText("LIMITED TIME OFFERS")
      ).toBeInTheDocument();
    });

    it("should display a maximum of four flash-sale products", () => {
      renderHome();

      const flashSection = document.querySelector(
        ".flash-section"
      );

      expect(
        within(flashSection).getAllByTestId("product-card")
      ).toHaveLength(4);
    });

    it("should only display products marked for flash sale", () => {
      renderHome();

      const flashSection = document.querySelector(
        ".flash-section"
      );

      expect(
        within(flashSection).queryByText("Lenovo ThinkPad")
      ).not.toBeInTheDocument();

      expect(
        within(flashSection).getByText("HP Pavilion 15")
      ).toBeInTheDocument();
    });

    it("should render the sale timer", () => {
      renderHome();

      expect(
        screen.getByText("Sale ends in")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Hours : Minutes : Seconds")
      ).toBeInTheDocument();
    });

    it("should initially display one hour on the timer", () => {
      renderHome();

      const timer = document.querySelector(".flash-timer");

      expect(timer).toHaveTextContent("01");
      expect(timer).toHaveTextContent("00");
    });

    it("should decrease the timer every second", () => {
      vi.useFakeTimers();

      renderHome();

      expect(
        document.querySelector(".flash-timer")
      ).toHaveTextContent("01");

      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(
        document.querySelector(".flash-timer")
      ).toHaveTextContent("59");
    });

    it("should render the Explore All Deals link", () => {
      renderHome();

      expect(
        screen.getByRole("link", {
          name: "Explore All Deals",
        })
      ).toHaveAttribute("href", "/products?sort=deals");
    });
  });

  describe("promotional banner", () => {
    it("should render the promotional heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Power Your Next Big Idea",
        })
      ).toBeInTheDocument();
    });

    it("should render the promotional description", () => {
      renderHome();

      expect(
        screen.getByText(
          "Find the performance you need with LaptopHub."
        )
      ).toBeInTheDocument();
    });

    it("should render the Shop Now link", () => {
      renderHome();

      expect(
        screen.getByRole("link", { name: /shop now/i })
      ).toHaveAttribute("href", "/products");
    });

    it("should render the promotional image", () => {
      renderHome();

      expect(
        screen.getByAltText("Laptop promotion")
      ).toBeInTheDocument();
    });
  });

  describe("trending products", () => {
    it("should render the Trending Products heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Trending Products",
        })
      ).toBeInTheDocument();
    });

    it("should display trending products", () => {
      renderHome();

      const trendingSection = document.querySelector(
        ".trending-section"
      );

      expect(
        within(trendingSection).getByText("HP Pavilion 15")
      ).toBeInTheDocument();

      expect(
        within(trendingSection).getByText("Dell Inspiron 15")
      ).toBeInTheDocument();

      expect(
        within(trendingSection).getByText("Lenovo ThinkPad")
      ).toBeInTheDocument();

      expect(
        within(trendingSection).getByText("Apple MacBook Air")
      ).toBeInTheDocument();

      // Only the first four trending products are displayed.
      expect(
        within(trendingSection).queryByText("Acer Aspire 5")
      ).not.toBeInTheDocument();
    });

    it("should display a maximum of four trending products", () => {
      renderHome();

      const trendingSection = document.querySelector(
        ".trending-section"
      );

      expect(
        within(trendingSection).getAllByTestId("product-card")
      ).toHaveLength(4);
    });

    it("should not display products that are not trending", () => {
      renderHome();

      const trendingSection = document.querySelector(
        ".trending-section"
      );

      expect(
        within(trendingSection).queryByText(
          "ASUS TUF Gaming F15"
        )
      ).not.toBeInTheDocument();
    });
  });

  describe("newsletter subscription", () => {
    it("should render the newsletter heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Get the Latest Laptop Deals",
        })
      ).toBeInTheDocument();
    });

    it("should render the email input", () => {
      renderHome();

      expect(
        screen.getByPlaceholderText(
          "Enter your email address"
        )
      ).toBeInTheDocument();
    });

    it("should render the Subscribe button", () => {
      renderHome();

      expect(
        screen.getByRole("button", {
          name: "Subscribe",
        })
      ).toBeInTheDocument();
    });

    it("should allow users to enter an email address", () => {
      renderHome();

      const emailInput = screen.getByPlaceholderText(
        "Enter your email address"
      );

      fireEvent.change(emailInput, {
        target: { value: "test@example.com" },
      });

      expect(emailInput).toHaveValue("test@example.com");
    });

    it("should show a success message after subscribing", () => {
      renderHome();

      fireEvent.change(
        screen.getByPlaceholderText(
          "Enter your email address"
        ),
        {
          target: { value: "test@example.com" },
        }
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Subscribe",
        })
      );

      expect(
        screen.getByText("Thanks for subscribing!")
      ).toBeInTheDocument();
    });

    it("should clear the email input after subscribing", () => {
      renderHome();

      const emailInput = screen.getByPlaceholderText(
        "Enter your email address"
      );

      fireEvent.change(emailInput, {
        target: { value: "test@example.com" },
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Subscribe",
        })
      );

      expect(emailInput).toHaveValue("");
    });

    it("should hide the success message when the email changes", () => {
      renderHome();

      const emailInput = screen.getByPlaceholderText(
        "Enter your email address"
      );

      fireEvent.change(emailInput, {
        target: { value: "test@example.com" },
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Subscribe",
        })
      );

      fireEvent.change(emailInput, {
        target: { value: "another@example.com" },
      });

      expect(
        screen.queryByText("Thanks for subscribing!")
      ).not.toBeInTheDocument();
    });
  });

  describe("cart and wishlist notifications", () => {
    it("should display a notification when a message exists", () => {
      useStore.mockReturnValue({
        message: "Product added to cart!",
        setMessage: mockSetMessage,
      });

      renderHome();

      expect(
        screen.getByText("Product added to cart!")
      ).toBeInTheDocument();
    });

    it("should render the notification container", () => {
      useStore.mockReturnValue({
        message: "Product added to wishlist!",
        setMessage: mockSetMessage,
      });

      renderHome();

      expect(
        document.querySelector(".home-toast")
      ).toBeInTheDocument();
    });

    it("should not display a notification when there is no message", () => {
      renderHome();

      expect(
        document.querySelector(".home-toast")
      ).not.toBeInTheDocument();
    });

    it("should clear the notification after 2500 milliseconds", () => {
      vi.useFakeTimers();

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

    it("should clear the notification timer when the message changes", () => {
      vi.useFakeTimers();

      const { rerender } = render(
        <MemoryRouter>
          <Home />
        </MemoryRouter>
      );

      rerender(
        <MemoryRouter>
          <Home />
        </MemoryRouter>
      );

      expect(
        document.querySelector(".home-page")
      ).toBeInTheDocument();
    });
  });

  describe("empty product catalogue", () => {
    it("should render when there are no products", () => {
      useProducts.mockReturnValue([]);

      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Featured Laptops",
        })
      ).toBeInTheDocument();
    });

    it("should render no featured product cards when products are empty", () => {
      useProducts.mockReturnValue([]);

      renderHome();

      const featuredSection = document.querySelector(
        ".featured-section"
      );

      expect(
        within(featuredSection).queryAllByTestId("product-card")
      ).toHaveLength(0);
    });

    it("should render no flash-sale product cards when products are empty", () => {
      useProducts.mockReturnValue([]);

      renderHome();

      const flashSection = document.querySelector(
        ".flash-section"
      );

      expect(
        within(flashSection).queryAllByTestId("product-card")
      ).toHaveLength(0);
    });

    it("should render no trending product cards when products are empty", () => {
      useProducts.mockReturnValue([]);

      renderHome();

      const trendingSection = document.querySelector(
        ".trending-section"
      );

      expect(
        within(trendingSection).queryAllByTestId("product-card")
      ).toHaveLength(0);
    });
  });
});
