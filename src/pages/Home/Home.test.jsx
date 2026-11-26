
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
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
    <article data-testid="product-card">
      <h3>{product.name}</h3>
      <span>{product.category}</span>
    </article>
  ),
}));

const MOCK_PRODUCTS = [
  {
    id: 1,
    name: "ASUS TUF Gaming F15",
    category: "Gaming",
    featured: true,
    trending: true,
    flashSale: true,
    price: 74999,
  },
  {
    id: 2,
    name: "HP Pavilion 15",
    category: "Student",
    featured: true,
    trending: false,
    flashSale: false,
    price: 59999,
  },
  {
    id: 3,
    name: "Dell Inspiron 15",
    category: "Business",
    featured: false,
    trending: true,
    flashSale: false,
    price: 65999,
  },
  {
    id: 4,
    name: "Apple MacBook Air",
    category: "MacBook",
    featured: false,
    trending: false,
    flashSale: true,
    price: 99999,
  },
  {
    id: 5,
    name: "Lenovo IdeaPad Slim",
    category: "Student",
    featured: false,
    trending: false,
    flashSale: false,
    price: 48999,
  },
];

const mockSetMessage = vi.fn();

function renderHome() {
  return render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  );
}

function getProductCards() {
  return screen.getAllByTestId("product-card");
}

beforeEach(() => {
  vi.clearAllMocks();

  useProducts.mockReturnValue(MOCK_PRODUCTS);

  useStore.mockReturnValue({
    message: "",
    setMessage: mockSetMessage,
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Home", () => {
  describe("Page rendering", () => {
    it("renders the Home page", () => {
      renderHome();

      expect(
        document.querySelector(".home-page")
      ).toBeInTheDocument();
    });

    it("renders the hero section", () => {
      renderHome();

      expect(
        document.querySelector(".hero-section")
      ).toBeInTheDocument();
    });

    it("renders the hero eyebrow text", () => {
      renderHome();

      expect(
        screen.getByText(/technology that moves you/i)
      ).toBeInTheDocument();
    });

    it("renders the main hero heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: /find your perfect laptop/i,
        })
      ).toBeInTheDocument();
    });

    it("renders the hero description", () => {
      renderHome();

      expect(
        screen.getByText(
          /discover powerful laptops for work, study, creativity and gaming/i
        )
      ).toBeInTheDocument();
    });

    it("renders the Explore Laptops button", () => {
      renderHome();

      expect(
        screen.getByRole("link", {
          name: /explore laptops/i,
        })
      ).toBeInTheDocument();
    });

    it("renders the View Deals button", () => {
      renderHome();

      expect(
        screen.getByRole("link", {
          name: /view deals/i,
        })
      ).toBeInTheDocument();
    });

    it("renders the hero statistics", () => {
      renderHome();

      const heroStats = document.querySelector(".hero-stats");

      expect(heroStats).toBeInTheDocument();

      expect(
        within(heroStats).getByText("500+")
      ).toBeInTheDocument();

      expect(
        within(heroStats).getByText("20+")
      ).toBeInTheDocument();

      expect(
        within(heroStats).getByText("24/7")
      ).toBeInTheDocument();

      expect(
        within(heroStats).getByText("Laptop Models")
      ).toBeInTheDocument();

      expect(
        within(heroStats).getByText("Top Brands")
      ).toBeInTheDocument();

      expect(
        within(heroStats).getByText("Customer Support")
      ).toBeInTheDocument();
    });

    it("renders the hero laptop image", () => {
      renderHome();

      const image = screen.getByAltText(
        "Laptop displayed on a desk"
      );

      expect(image).toBeInTheDocument();

      expect(image).toHaveAttribute(
        "src",
        expect.stringContaining("unsplash.com")
      );
    });

    it("renders the floating hero information card", () => {
      renderHome();

      expect(
        screen.getByText("Latest Technology")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Explore top laptop brands")
      ).toBeInTheDocument();
    });

    it("renders the promotional banner image", () => {
      renderHome();

      const image = screen.getByAltText("Laptop promotion");

      expect(image).toBeInTheDocument();
      expect(image).toHaveAttribute("loading", "lazy");
    });
  });

  describe("Benefits section", () => {
    it("renders the benefits section", () => {
      renderHome();

      expect(
        document.querySelector(".benefits-section")
      ).toBeInTheDocument();
    });

    it("renders Free Delivery benefit", () => {
      renderHome();

      expect(
        screen.getByText("Free Delivery")
      ).toBeInTheDocument();

      expect(
        screen.getByText("On selected orders")
      ).toBeInTheDocument();
    });

    it("renders Genuine Products benefit", () => {
      renderHome();

      expect(
        screen.getByText("Genuine Products")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Trusted brands")
      ).toBeInTheDocument();
    });

    it("renders Easy Returns benefit", () => {
      renderHome();

      expect(
        screen.getByText("Easy Returns")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Simple return process")
      ).toBeInTheDocument();
    });

    it("renders Customer Support benefit", () => {
      renderHome();

      expect(
        screen.getAllByText("Customer Support").length
      ).toBeGreaterThan(0);

      expect(
        screen.getByText("We're here to help")
      ).toBeInTheDocument();
    });
  });

  describe("Categories section", () => {
    it("renders the categories section", () => {
      renderHome();

      expect(
        document.querySelector(".categories-section")
      ).toBeInTheDocument();
    });

    it("renders the category eyebrow text", () => {
      renderHome();

      expect(
        screen.getByText("SHOP BY CATEGORY")
      ).toBeInTheDocument();
    });

    it("renders the categories heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Find Laptops by Your Needs",
        })
      ).toBeInTheDocument();
    });

    it("renders the category description", () => {
      renderHome();

      expect(
        screen.getByText(
          "Choose a category that matches your lifestyle."
        )
      ).toBeInTheDocument();
    });

    it("renders all four laptop categories", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Gaming Laptops",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          name: "Student Laptops",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          name: "Business Laptops",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          name: "MacBook Laptops",
        })
      ).toBeInTheDocument();
    });

    it("renders the Gaming category description", () => {
      renderHome();

      expect(
        screen.getByText("Powerful gaming performance")
      ).toBeInTheDocument();
    });

    it("renders the Student category description", () => {
      renderHome();

      expect(
        screen.getByText("For learning and everyday use")
      ).toBeInTheDocument();
    });

    it("renders the Business category description", () => {
      renderHome();

      expect(
        screen.getByText("Productivity and performance")
      ).toBeInTheDocument();
    });

    it("renders the MacBook category description", () => {
      renderHome();

      expect(
        screen.getByText("Explore Apple laptops")
      ).toBeInTheDocument();
    });

    it("links Gaming category to the correct products filter", () => {
      renderHome();

      expect(
        screen.getByRole("link", {
          name: /gaming laptops/i,
        })
      ).toHaveAttribute(
        "href",
        "/products?category=Gaming"
      );
    });

    it("links Student category to the correct products filter", () => {
      renderHome();

      expect(
        screen.getByRole("link", {
          name: /student laptops/i,
        })
      ).toHaveAttribute(
        "href",
        "/products?category=Student"
      );
    });

    it("links Business category to the correct products filter", () => {
      renderHome();

      expect(
        screen.getByRole("link", {
          name: /business laptops/i,
        })
      ).toHaveAttribute(
        "href",
        "/products?category=Business"
      );
    });

    it("links MacBook category to the correct products filter", () => {
      renderHome();

      expect(
        screen.getByRole("link", {
          name: /macbook laptops/i,
        })
      ).toHaveAttribute(
        "href",
        "/products?category=MacBook"
      );
    });

    it("renders the View All categories link", () => {
      renderHome();

      const links = screen.getAllByRole("link", {
        name: /view all/i,
      });

      expect(links[0]).toHaveAttribute("href", "/products");
    });
  });

  describe("Featured products section", () => {
    it("renders the featured products section", () => {
      renderHome();

      expect(
        document.querySelector(".featured-section")
      ).toBeInTheDocument();
    });

    it("renders the featured section eyebrow", () => {
      renderHome();

      expect(
        screen.getByText("HANDPICKED FOR YOU")
      ).toBeInTheDocument();
    });

    it("renders the Featured Laptops heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Featured Laptops",
        })
      ).toBeInTheDocument();
    });

    it("renders the featured products description", () => {
      renderHome();

      expect(
        screen.getByText(
          /popular choices selected for quality and performance/i
        )
      ).toBeInTheDocument();
    });

    it("renders only featured products", () => {
      renderHome();

      const featuredSection = document.querySelector(
        ".featured-section"
      );

      const cards = within(featuredSection).getAllByTestId(
        "product-card"
      );

      expect(cards).toHaveLength(2);

      expect(
        within(featuredSection).getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();

      expect(
        within(featuredSection).getByText("HP Pavilion 15")
      ).toBeInTheDocument();

      expect(
        within(featuredSection).queryByText("Dell Inspiron 15")
      ).not.toBeInTheDocument();
    });

    it("renders the featured products View All link", () => {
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

    it("renders an empty featured product grid when no products are featured", () => {
      useProducts.mockReturnValue(
        MOCK_PRODUCTS.map((product) => ({
          ...product,
          featured: false,
        }))
      );

      renderHome();

      const featuredSection = document.querySelector(
        ".featured-section"
      );

      expect(
        within(featuredSection).queryByTestId("product-card")
      ).not.toBeInTheDocument();
    });
  });

  describe("Flash sale section", () => {
    it("renders the flash sale section", () => {
      renderHome();

      expect(
        document.querySelector(".flash-section")
      ).toBeInTheDocument();
    });

    it("renders the limited time offers label", () => {
      renderHome();

      expect(
        screen.getByText("LIMITED TIME OFFERS")
      ).toBeInTheDocument();
    });

    it("renders the Flash Sale heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Flash Sale",
        })
      ).toBeInTheDocument();
    });

    it("renders the flash sale description", () => {
      renderHome();

      expect(
        screen.getByText(
          /grab selected laptop deals before the timer runs out/i
        )
      ).toBeInTheDocument();
    });

    it("renders the sale countdown label", () => {
      renderHome();

      expect(
        screen.getByText("Sale ends in")
      ).toBeInTheDocument();
    });

    it("starts the countdown at one hour", () => {
      renderHome();

      const timer = document.querySelector(".flash-timer");

      expect(timer).toHaveTextContent("01:00:00");
    });

    it("renders the countdown time labels", () => {
      renderHome();

      expect(
        screen.getByText("Hours : Minutes : Seconds")
      ).toBeInTheDocument();
    });

    it("renders only flash sale products", () => {
      renderHome();

      const flashSection = document.querySelector(
        ".flash-section"
      );

      const cards = within(flashSection).getAllByTestId(
        "product-card"
      );

      expect(cards).toHaveLength(2);

      expect(
        within(flashSection).getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();

      expect(
        within(flashSection).getByText("Apple MacBook Air")
      ).toBeInTheDocument();

      expect(
        within(flashSection).queryByText("HP Pavilion 15")
      ).not.toBeInTheDocument();
    });

    it("renders the Explore All Deals link", () => {
      renderHome();

      expect(
        screen.getByRole("link", {
          name: /explore all deals/i,
        })
      ).toHaveAttribute("href", "/products?sort=deals");
    });

    it("updates the countdown after one second", () => {
      vi.useFakeTimers();

      renderHome();

      const timer = document.querySelector(".flash-timer");

      expect(timer).toHaveTextContent("01:00:00");

      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(timer).toHaveTextContent("00:59:59");
    });

    it("continues updating the countdown over multiple seconds", () => {
      vi.useFakeTimers();

      renderHome();

      const timer = document.querySelector(".flash-timer");

      act(() => {
        vi.advanceTimersByTime(5000);
      });

      expect(timer).toHaveTextContent("00:59:55");
    });

    it("resets the countdown after reaching zero", () => {
      vi.useFakeTimers();

      renderHome();

      const timer = document.querySelector(".flash-timer");

      // The countdown reaches zero after one hour.
      act(() => {
        vi.advanceTimersByTime(3600000);
      });

      expect(timer).toHaveTextContent("00:00:00");

      // The following interval resets the countdown.
      act(() => {
        vi.advanceTimersByTime(1000);
      });

      expect(timer).toHaveTextContent("01:00:00");
    });

    it("clears the countdown interval when the component unmounts", () => {
      vi.useFakeTimers();

      const clearIntervalSpy = vi.spyOn(
        globalThis,
        "clearInterval"
      );

      const { unmount } = renderHome();

      unmount();

      expect(clearIntervalSpy).toHaveBeenCalled();

      clearIntervalSpy.mockRestore();
    });
  });

  describe("Promotional banner", () => {
    it("renders the promotional section", () => {
      renderHome();

      expect(
        document.querySelector(".promo-section")
      ).toBeInTheDocument();
    });

    it("renders the promotional eyebrow text", () => {
      renderHome();

      expect(
        screen.getByText("UPGRADE YOUR SETUP")
      ).toBeInTheDocument();
    });

    it("renders the promotional heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Power Your Next Big Idea",
        })
      ).toBeInTheDocument();
    });

    it("renders the promotional description", () => {
      renderHome();

      expect(
        screen.getByText(
          "Find the performance you need with LaptopHub."
        )
      ).toBeInTheDocument();
    });

    it("renders the Shop Now link", () => {
      renderHome();

      expect(
        screen.getByRole("link", {
          name: /shop now/i,
        })
      ).toHaveAttribute("href", "/products");
    });
  });

  describe("Trending products section", () => {
    it("renders the trending products section", () => {
      renderHome();

      expect(
        document.querySelector(".trending-section")
      ).toBeInTheDocument();
    });

    it("renders the trending section eyebrow", () => {
      renderHome();

      expect(
        screen.getByText("CUSTOMER FAVOURITES")
      ).toBeInTheDocument();
    });

    it("renders the Trending Products heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Trending Products",
        })
      ).toBeInTheDocument();
    });

    it("renders the trending products description", () => {
      renderHome();

      expect(
        screen.getByText(
          /discover laptops customers are exploring right now/i
        )
      ).toBeInTheDocument();
    });

    it("renders only trending products", () => {
      renderHome();

      const trendingSection = document.querySelector(
        ".trending-section"
      );

      const cards = within(trendingSection).getAllByTestId(
        "product-card"
      );

      expect(cards).toHaveLength(2);

      expect(
        within(trendingSection).getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();

      expect(
        within(trendingSection).getByText("Dell Inspiron 15")
      ).toBeInTheDocument();

      expect(
        within(trendingSection).queryByText("HP Pavilion 15")
      ).not.toBeInTheDocument();
    });

    it("renders the trending products View All link", () => {
      renderHome();

      const trendingSection = document.querySelector(
        ".trending-section"
      );

      expect(
        within(trendingSection).getByRole("link", {
          name: /view all/i,
        })
      ).toHaveAttribute("href", "/products");
    });

    it("renders an empty trending grid when no products are trending", () => {
      useProducts.mockReturnValue(
        MOCK_PRODUCTS.map((product) => ({
          ...product,
          trending: false,
        }))
      );

      renderHome();

      const trendingSection = document.querySelector(
        ".trending-section"
      );

      expect(
        within(trendingSection).queryByTestId("product-card")
      ).not.toBeInTheDocument();
    });
  });

  describe("Newsletter section", () => {
    it("renders the newsletter section", () => {
      renderHome();

      expect(
        document.querySelector(".newsletter-section")
      ).toBeInTheDocument();
    });

    it("renders the newsletter eyebrow text", () => {
      renderHome();

      expect(
        screen.getByText("STAY UPDATED")
      ).toBeInTheDocument();
    });

    it("renders the newsletter heading", () => {
      renderHome();

      expect(
        screen.getByRole("heading", {
          name: "Get the Latest Laptop Deals",
        })
      ).toBeInTheDocument();
    });

    it("renders the newsletter description", () => {
      renderHome();

      expect(
        screen.getByText(
          /subscribe for product updates, offers and technology news/i
        )
      ).toBeInTheDocument();
    });

    it("renders the newsletter email input", () => {
      renderHome();

      expect(
        screen.getByPlaceholderText("Enter your email address")
      ).toBeInTheDocument();
    });

    it("renders the Subscribe button", () => {
      renderHome();

      expect(
        screen.getByRole("button", {
          name: "Subscribe",
        })
      ).toBeInTheDocument();
    });

    it("starts with an empty newsletter email field", () => {
      renderHome();

      expect(
        screen.getByPlaceholderText("Enter your email address")
      ).toHaveValue("");
    });

    it("updates the email input when the user types", () => {
      renderHome();

      const emailInput = screen.getByPlaceholderText(
        "Enter your email address"
      );

      fireEvent.change(emailInput, {
        target: {
          value: "shiva@example.com",
        },
      });

      expect(emailInput).toHaveValue("shiva@example.com");
    });

    it("marks the newsletter email field as required", () => {
      renderHome();

      expect(
        screen.getByPlaceholderText("Enter your email address")
      ).toBeRequired();
    });

    it("marks the newsletter email field as an email input", () => {
      renderHome();

      expect(
        screen.getByPlaceholderText("Enter your email address")
      ).toHaveAttribute("type", "email");
    });

    it("shows a success message after subscribing", () => {
      renderHome();

      fireEvent.change(
        screen.getByPlaceholderText("Enter your email address"),
        {
          target: {
            value: "shiva@example.com",
          },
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

    it("clears the email field after subscribing", () => {
      renderHome();

      const emailInput = screen.getByPlaceholderText(
        "Enter your email address"
      );

      fireEvent.change(emailInput, {
        target: {
          value: "shiva@example.com",
        },
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Subscribe",
        })
      );

      expect(emailInput).toHaveValue("");
    });

    it("does not show the success message before subscribing", () => {
      renderHome();

      expect(
        screen.queryByText("Thanks for subscribing!")
      ).not.toBeInTheDocument();
    });

    it("hides the success message when the user changes the email again", () => {
      renderHome();

      const emailInput = screen.getByPlaceholderText(
        "Enter your email address"
      );

      fireEvent.change(emailInput, {
        target: {
          value: "shiva@example.com",
        },
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Subscribe",
        })
      );

      expect(
        screen.getByText("Thanks for subscribing!")
      ).toBeInTheDocument();

      fireEvent.change(emailInput, {
        target: {
          value: "another@example.com",
        },
      });

      expect(
        screen.queryByText("Thanks for subscribing!")
      ).not.toBeInTheDocument();

      expect(emailInput).toHaveValue("another@example.com");
    });

    it("does not subscribe when the email contains only whitespace", () => {
      renderHome();

      const emailInput = screen.getByPlaceholderText(
        "Enter your email address"
      );

      fireEvent.change(emailInput, {
        target: {
          value: "   ",
        },
      });

      fireEvent.submit(emailInput.closest("form"));

      expect(
        screen.queryByText("Thanks for subscribing!")
      ).not.toBeInTheDocument();
    });

    it("prevents the default newsletter form submission", () => {
      renderHome();

      const form = screen.getByRole("button", {
        name: "Subscribe",
      }).closest("form");

      const event = new Event("submit", {
        bubbles: true,
        cancelable: true,
      });

      fireEvent.change(
        screen.getByPlaceholderText("Enter your email address"),
        {
          target: {
            value: "shiva@example.com",
          },
        }
      );

      act(() => {
        form.dispatchEvent(event);
      });

      expect(event.defaultPrevented).toBe(true);
    });
  });

  describe("Cart and wishlist notification", () => {
    it("does not render a toast when there is no store message", () => {
      renderHome();

      expect(
        document.querySelector(".home-toast")
      ).not.toBeInTheDocument();
    });

    it("renders the toast when a store message exists", () => {
      useStore.mockReturnValue({
        message: "Laptop added to cart!",
        setMessage: mockSetMessage,
      });

      renderHome();

      expect(
        screen.getByText("Laptop added to cart!")
      ).toBeInTheDocument();
    });

    it("renders the toast container", () => {
      useStore.mockReturnValue({
        message: "Laptop added to wishlist!",
        setMessage: mockSetMessage,
      });

      renderHome();

      expect(
        document.querySelector(".home-toast")
      ).toBeInTheDocument();
    });

    it("renders the notification success icon", () => {
      useStore.mockReturnValue({
        message: "Laptop added to cart!",
        setMessage: mockSetMessage,
      });

      renderHome();

      expect(
        document.querySelector(
          ".home-toast .bi-check-circle-fill"
        )
      ).toBeInTheDocument();
    });

    it("clears the notification after 2500 milliseconds", () => {
      vi.useFakeTimers();

      useStore.mockReturnValue({
        message: "Laptop added to cart!",
        setMessage: mockSetMessage,
      });

      renderHome();

      expect(
        screen.getByText("Laptop added to cart!")
      ).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(2500);
      });

      expect(mockSetMessage).toHaveBeenCalledWith("");
    });

    it("does not clear the notification before 2500 milliseconds", () => {
      vi.useFakeTimers();

      useStore.mockReturnValue({
        message: "Laptop added to cart!",
        setMessage: mockSetMessage,
      });

      renderHome();

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(mockSetMessage).not.toHaveBeenCalledWith("");
    });

    it("does not create a notification timer when there is no message", () => {
      vi.useFakeTimers();

      renderHome();

      expect(vi.getTimerCount()).toBe(1);
    });

    it("cleans up the notification timer when the component unmounts", () => {
      vi.useFakeTimers();

      useStore.mockReturnValue({
        message: "Laptop added to cart!",
        setMessage: mockSetMessage,
      });

      const { unmount } = renderHome();

      unmount();

      act(() => {
        vi.advanceTimersByTime(3000);
      });

      expect(mockSetMessage).not.toHaveBeenCalled();
    });
  });

  describe("Product hook integration", () => {
    it("calls useProducts when the Home page renders", () => {
      renderHome();

      expect(useProducts).toHaveBeenCalled();
    });

    it("calls useStore when the Home page renders", () => {
      renderHome();

      expect(useStore).toHaveBeenCalled();
    });

    it("renders no product cards when the product list is empty", () => {
      useProducts.mockReturnValue([]);

      renderHome();

      expect(
        screen.queryByTestId("product-card")
      ).not.toBeInTheDocument();
    });

    it("renders products in the correct featured section", () => {
      renderHome();

      const featuredSection = document.querySelector(
        ".featured-section"
      );

      expect(
        within(featuredSection).getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();
    });

    it("renders products in the correct flash sale section", () => {
      renderHome();

      const flashSection = document.querySelector(
        ".flash-section"
      );

      expect(
        within(flashSection).getByText("Apple MacBook Air")
      ).toBeInTheDocument();
    });

    it("renders products in the correct trending section", () => {
      renderHome();

      const trendingSection = document.querySelector(
        ".trending-section"
      );

      expect(
        within(trendingSection).getByText("Dell Inspiron 15")
      ).toBeInTheDocument();
    });
  });

  describe("Navigation links", () => {
    it("navigates to the products page from Explore Laptops", () => {
      renderHome();

      expect(
        screen.getByRole("link", {
          name: /explore laptops/i,
        })
      ).toHaveAttribute("href", "/products");
    });

    it("navigates to the deals page from View Deals", () => {
      renderHome();

      expect(
        screen.getByRole("link", {
          name: /view deals/i,
        })
      ).toHaveAttribute("href", "/products?sort=deals");
    });

    it("navigates to the products page from Shop Now", () => {
      renderHome();

      expect(
        screen.getByRole("link", {
          name: /shop now/i,
        })
      ).toHaveAttribute("href", "/products");
    });

    it("uses the correct URL for the Explore All Deals link", () => {
      renderHome();

      expect(
        screen.getByRole("link", {
          name: /explore all deals/i,
        })
      ).toHaveAttribute("href", "/products?sort=deals");
    });
  });
});
