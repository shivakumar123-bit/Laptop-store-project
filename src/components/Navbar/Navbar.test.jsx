
import React from "react";
import {
  render,
  screen,
  fireEvent,
  act,
} from "@testing-library/react";
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import Navbar from "./Navbar";

const {
  mockUseStore,
  mockUseProducts,
} = vi.hoisted(() => ({
  mockUseStore: vi.fn(),
  mockUseProducts: vi.fn(),
}));

vi.mock("../../context/StoreContext", () => ({
  useStore: () => mockUseStore(),
}));

vi.mock("../../hooks/useProducts", () => ({
  default: () => mockUseProducts(),
}));

const mockProducts = [
  {
    id: 1,
    name: "ASUS TUF Gaming F15",
    brand: "ASUS",
    category: "Gaming",
    description: "Powerful gaming laptop",
    image: "/asus.jpg",
    specs: {
      processor: "Intel Core i7",
      ram: "16GB",
    },
    features: ["RGB Keyboard", "144Hz Display"],
  },
  {
    id: 2,
    name: "HP Pavilion 15",
    brand: "HP",
    category: "Student",
    description: "Laptop for students",
    image: "/hp.jpg",
    specs: {
      processor: "Intel Core i5",
      ram: "8GB",
    },
    features: ["Lightweight"],
  },
  {
    id: 3,
    name: "MacBook Air M3",
    brand: "Apple",
    category: "MacBook",
    description: "Laptop for productivity",
    image: "/macbook.jpg",
    specs: {
      processor: "Apple M3",
      ram: "16GB",
    },
    features: ["Retina Display"],
  },
];

function LocationDisplay() {
  const location = useLocation();

  return (
    <div data-testid="current-location">
      {location.pathname}
      {location.search}
    </div>
  );
}

function renderNavbar({
  route = "/",
  products = mockProducts,
  store = {},
} = {}) {
  mockUseProducts.mockReturnValue(products);

  mockUseStore.mockReturnValue({
    cartCount: 0,
    wishlist: [],
    user: null,
    isAuthenticated: false,
    logout: vi.fn(),
    ...store,
  });

  return render(
    <MemoryRouter initialEntries={[route]}>
      <Navbar />
      <LocationDisplay />
    </MemoryRouter>
  );
}

describe("Navbar Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    mockUseProducts.mockReturnValue(mockProducts);

    mockUseStore.mockReturnValue({
      cartCount: 0,
      wishlist: [],
      user: null,
      isAuthenticated: false,
      logout: vi.fn(),
    });
  });

  // 1. Render Navbar
  it("should render the Navbar component", () => {
    renderNavbar();

    expect(
      document.querySelector(".site-header")
    ).toBeInTheDocument();
  });

  // 2. Render brand logo
  it("should display the LaptopHub brand logo", () => {
    renderNavbar();

    expect(
      screen.getByRole("link", { name: /LaptopHub/i })
    ).toHaveAttribute("href", "/");
  });

  // 3. Render brand icon
  it("should render the laptop brand icon", () => {
    const { container } = renderNavbar();

    expect(
      container.querySelector(".brand-icon .bi-laptop")
    ).toBeInTheDocument();
  });

  // 4. Render search input
  it("should render the laptop search input", () => {
    renderNavbar();

    expect(
      screen.getByRole("searchbox", { name: "Search laptops" })
    ).toBeInTheDocument();
  });

  // 5. Render search button
  it("should render the Search button", () => {
    renderNavbar();

    expect(
      screen.getByRole("button", { name: "Search" })
    ).toBeInTheDocument();
  });

  // 6. Render wishlist link
  it("should render the wishlist link", () => {
    renderNavbar();

    expect(
      screen.getByRole("link", { name: /wishlist/i })
    ).toHaveAttribute("href", "/wishlist");
  });

  // 7. Render cart link
  it("should render the cart link", () => {
    renderNavbar();

    expect(
      screen.getByRole("link", { name: /cart/i })
    ).toHaveAttribute("href", "/cart");
  });

  // 8. Render login link when unauthenticated
  it("should display Login when the user is not authenticated", () => {
    renderNavbar();

    expect(
      screen.getByRole("link", { name: /login/i })
    ).toHaveAttribute("href", "/login");
  });

  // 9. Hide profile menu when unauthenticated
  it("should not display the profile menu when unauthenticated", () => {
    renderNavbar();

    expect(
      screen.queryByRole("button", { name: "Open profile menu" })
    ).not.toBeInTheDocument();
  });

  // 10. Render navigation links
  it("should render all main navigation links", () => {
    renderNavbar();

    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Compare" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Orders" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "About" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Contact" })).toBeInTheDocument();
  });

  // 11. Navigate using brand logo
  it("should navigate to Home when the brand logo is clicked", () => {
    renderNavbar({ route: "/products" });

    fireEvent.click(
      screen.getByRole("link", { name: /LaptopHub/i })
    );

    expect(screen.getByTestId("current-location")).toHaveTextContent("/");
  });

  // 12. Navigate to Compare
  it("should navigate to the Compare page", () => {
    renderNavbar();

    fireEvent.click(screen.getByRole("link", { name: "Compare" }));

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/compare"
    );
  });

  // 13. Navigate to Orders
  it("should navigate to the Orders page", () => {
    renderNavbar();

    fireEvent.click(screen.getByRole("link", { name: "Orders" }));

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/orders"
    );
  });

  // 14. Navigate to About
  it("should navigate to the About page", () => {
    renderNavbar();

    fireEvent.click(screen.getByRole("link", { name: "About" }));

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/about"
    );
  });

  // 15. Navigate to Contact
  it("should navigate to the Contact page", () => {
    renderNavbar();

    fireEvent.click(screen.getByRole("link", { name: "Contact" }));

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/contact"
    );
  });

  // 16. Display cart count
  it("should display the cart count when it is greater than zero", () => {
    renderNavbar({
      store: { cartCount: 5 },
    });

    expect(screen.getByText("5")).toBeInTheDocument();
  });

  // 17. Hide cart count when zero
  it("should not display the cart count when it is zero", () => {
    const { container } = renderNavbar();

    expect(container.querySelector(".nav-count")).not.toBeInTheDocument();
  });

  // 18. Display wishlist count
  it("should display the wishlist count when wishlist contains products", () => {
    renderNavbar({
      store: {
        wishlist: [{ id: 1 }, { id: 2 }],
      },
    });

    expect(screen.getByText("2")).toBeInTheDocument();
  });

  // 19. Hide wishlist count when empty
  it("should not display the wishlist count when wishlist is empty", () => {
    const { container } = renderNavbar();

    expect(container.querySelector(".nav-count")).not.toBeInTheDocument();
  });

  // 20. Update search input
  it("should update the search input when the user types", () => {
    renderNavbar();

    const searchInput = screen.getByRole("searchbox", {
      name: "Search laptops",
    });

    fireEvent.change(searchInput, {
      target: { value: "ASUS" },
    });

    expect(searchInput).toHaveValue("ASUS");
  });

  // 21. Open suggestions on focus
  it("should open the search suggestions when the input receives focus", () => {
    renderNavbar();

    fireEvent.focus(
      screen.getByRole("searchbox", { name: "Search laptops" })
    );

    expect(
      document.querySelector(".navbar-search-dropdown")
    ).toBeInTheDocument();
  });

  // 22. Update aria-expanded on focus
  it("should set aria-expanded to true when suggestions open", () => {
    renderNavbar();

    const searchInput = screen.getByRole("searchbox", {
      name: "Search laptops",
    });

    fireEvent.focus(searchInput);

    expect(searchInput).toHaveAttribute("aria-expanded", "true");
  });

  // 23. Display matching product suggestions
  it("should display products matching the search keyword", () => {
    renderNavbar();

    const searchInput = screen.getByRole("searchbox", {
      name: "Search laptops",
    });

    fireEvent.change(searchInput, {
      target: { value: "ASUS" },
    });

    expect(screen.getByText("Matching laptops")).toBeInTheDocument();
    expect(screen.getByText("ASUS TUF Gaming F15")).toBeInTheDocument();
  });

  // 24. Search products by brand
  it("should find products by brand name", () => {
    renderNavbar();

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search laptops" }),
      { target: { value: "Apple" } }
    );

    expect(screen.getByText("MacBook Air M3")).toBeInTheDocument();
  });

  // 25. Search products by category
  it("should find products by category", () => {
    renderNavbar();

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search laptops" }),
      { target: { value: "Student" } }
    );

    expect(screen.getByText("HP Pavilion 15")).toBeInTheDocument();
  });

  // 26. Search products by description
  it("should find products by description", () => {
    renderNavbar();

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search laptops" }),
      { target: { value: "productivity" } }
    );

    expect(screen.getByText("MacBook Air M3")).toBeInTheDocument();
  });

  // 27. Search products by specifications
  it("should find products by specifications", () => {
    renderNavbar();

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search laptops" }),
      { target: { value: "Intel Core i7" } }
    );

    expect(screen.getByText("ASUS TUF Gaming F15")).toBeInTheDocument();
  });

  // 28. Search products by features
  it("should find products by features", () => {
    renderNavbar();

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search laptops" }),
      { target: { value: "RGB Keyboard" } }
    );

    expect(screen.getByText("ASUS TUF Gaming F15")).toBeInTheDocument();
  });

  // 29. Search should be case insensitive
  it("should perform case-insensitive product searches", () => {
    renderNavbar();

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search laptops" }),
      { target: { value: "asus" } }
    );

    expect(screen.getByText("ASUS TUF Gaming F15")).toBeInTheDocument();
  });

  // 30. Limit suggestions to six products
  it("should display no more than six product suggestions", () => {
    const manyProducts = Array.from({ length: 10 }, (_, index) => ({
      id: index + 1,
      name: `Laptop ${index + 1}`,
      brand: "TestBrand",
      category: "Gaming",
      description: "Gaming laptop",
      specs: {},
      features: [],
    }));

    renderNavbar({ products: manyProducts });

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search laptops" }),
      { target: { value: "Laptop" } }
    );

    expect(
      document.querySelectorAll(".search-suggestion")
    ).toHaveLength(6);
  });

  // 31. Display no results message
  it("should display a message when no products match", () => {
    renderNavbar();

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search laptops" }),
      { target: { value: "NonexistentLaptop" } }
    );

    expect(
      screen.getByText("No matching laptops found.")
    ).toBeInTheDocument();
  });

  // 32. Display matching product count
  it("should display the number of matching products", () => {
    renderNavbar();

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search laptops" }),
      { target: { value: "laptop" } }
    );

    expect(screen.getByText("3 found")).toBeInTheDocument();
  });

  // 33. Clear search input
  it("should clear the search input when the clear button is clicked", () => {
    renderNavbar();

    const searchInput = screen.getByRole("searchbox", {
      name: "Search laptops",
    });

    fireEvent.change(searchInput, {
      target: { value: "ASUS" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Clear search" })
    );

    expect(searchInput).toHaveValue("");
  });

  // 34. Close suggestions with Escape
  it("should close suggestions when Escape is pressed", () => {
    renderNavbar();

    const searchInput = screen.getByRole("searchbox", {
      name: "Search laptops",
    });

    fireEvent.focus(searchInput);

    expect(
      document.querySelector(".navbar-search-dropdown")
    ).toBeInTheDocument();

    fireEvent.keyDown(searchInput, { key: "Escape" });

    expect(
      document.querySelector(".navbar-search-dropdown")
    ).not.toBeInTheDocument();
  });

  // 35. Submit search
  it("should navigate to product search results when Search is submitted", () => {
    renderNavbar();

    const searchInput = screen.getByRole("searchbox", {
      name: "Search laptops",
    });

    fireEvent.change(searchInput, {
      target: { value: "ASUS Gaming" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/products?search=ASUS%20Gaming"
    );
  });

  // 36. Save recent search
  it("should save a submitted search in localStorage", () => {
    renderNavbar();

    const searchInput = screen.getByRole("searchbox", {
      name: "Search laptops",
    });

    fireEvent.change(searchInput, {
      target: { value: "ASUS" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(
      JSON.parse(localStorage.getItem("laptophub_recent_searches"))
    ).toContain("ASUS");
  });

  // 37. Ignore empty search
  it("should not navigate when the search input is empty", () => {
    renderNavbar();

    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(screen.getByTestId("current-location")).toHaveTextContent("/");
  });

  // 38. Select a product suggestion
  it("should navigate to product details when a suggestion is selected", () => {
    renderNavbar();

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search laptops" }),
      { target: { value: "ASUS" } }
    );

    fireEvent.click(
      screen.getByRole("button", { name: /ASUS TUF Gaming F15/i })
    );

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/products/1"
    );
  });

  // 39. Save selected product as a recent search
  it("should save the selected product name in recent searches", () => {
    renderNavbar();

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search laptops" }),
      { target: { value: "ASUS" } }
    );

    fireEvent.click(
      screen.getByRole("button", { name: /ASUS TUF Gaming F15/i })
    );

    expect(
      JSON.parse(localStorage.getItem("laptophub_recent_searches"))
    ).toContain("ASUS TUF Gaming F15");
  });

  // 40. Display recent searches
  it("should display saved recent searches when the search input is focused", () => {
    localStorage.setItem(
      "laptophub_recent_searches",
      JSON.stringify(["ASUS", "HP Pavilion"])
    );

    renderNavbar();

    fireEvent.focus(
      screen.getByRole("searchbox", { name: "Search laptops" })
    );

    expect(screen.getByText("Recent searches")).toBeInTheDocument();
    expect(screen.getByText("ASUS")).toBeInTheDocument();
    expect(screen.getByText("HP Pavilion")).toBeInTheDocument();
  });

  // 41. Clear recent searches
  it("should clear recent searches from localStorage", () => {
    localStorage.setItem(
      "laptophub_recent_searches",
      JSON.stringify(["ASUS", "HP Pavilion"])
    );

    renderNavbar();

    fireEvent.focus(
      screen.getByRole("searchbox", { name: "Search laptops" })
    );

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));

    expect(
      localStorage.getItem("laptophub_recent_searches")
    ).toBeNull();

    expect(screen.queryByText("ASUS")).not.toBeInTheDocument();
  });

  // 42. Limit recent searches to five
  it("should keep a maximum of five recent searches", () => {
    renderNavbar();

    const searchInput = screen.getByRole("searchbox", {
      name: "Search laptops",
    });

    for (let index = 1; index <= 6; index += 1) {
      fireEvent.change(searchInput, {
        target: { value: `Search ${index}` },
      });

      fireEvent.click(screen.getByRole("button", { name: "Search" }));
    }

    const saved = JSON.parse(
      localStorage.getItem("laptophub_recent_searches")
    );

    expect(saved).toHaveLength(5);
    expect(saved[0]).toBe("Search 6");
  });

  // 43. Open category dropdown
  it("should open the category dropdown when Laptops is clicked", () => {
    renderNavbar();

    fireEvent.click(
      screen.getByRole("button", { name: /Laptops/i })
    );

    expect(
      document.querySelector(".category-dropdown")
    ).toBeInTheDocument();
  });

  // 44. Display all categories
  it("should display all laptop categories", () => {
    renderNavbar();

    fireEvent.click(
      screen.getByRole("button", { name: /Laptops/i })
    );

    expect(screen.getByText("Gaming Laptops")).toBeInTheDocument();
    expect(screen.getByText("Student Laptops")).toBeInTheDocument();
    expect(screen.getByText("Business Laptops")).toBeInTheDocument();
    expect(screen.getByText("MacBook Laptops")).toBeInTheDocument();
    expect(screen.getByText("View All Laptops")).toBeInTheDocument();
  });

  // 45. Navigate to Gaming category
  it("should navigate to the Gaming category", () => {
    renderNavbar();

    fireEvent.click(
      screen.getByRole("button", { name: /Laptops/i })
    );

    fireEvent.click(screen.getByText("Gaming Laptops"));

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/products?category=Gaming"
    );
  });

  // 46. Navigate to Student category
  it("should navigate to the Student category", () => {
    renderNavbar();

    fireEvent.click(
      screen.getByRole("button", { name: /Laptops/i })
    );

    fireEvent.click(screen.getByText("Student Laptops"));

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/products?category=Student"
    );
  });

  // 47. Navigate to Business category
  it("should navigate to the Business category", () => {
    renderNavbar();

    fireEvent.click(
      screen.getByRole("button", { name: /Laptops/i })
    );

    fireEvent.click(screen.getByText("Business Laptops"));

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/products?category=Business"
    );
  });

  // 48. Navigate to MacBook category
  it("should navigate to the MacBook category", () => {
    renderNavbar();

    fireEvent.click(
      screen.getByRole("button", { name: /Laptops/i })
    );

    fireEvent.click(screen.getByText("MacBook Laptops"));

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/products?category=MacBook"
    );
  });

  // 49. Navigate to all laptops
  it("should navigate to all laptops when View All Laptops is clicked", () => {
    renderNavbar();

    fireEvent.click(
      screen.getByRole("button", { name: /Laptops/i })
    );

    fireEvent.click(screen.getByText("View All Laptops"));

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/products?category=All"
    );
  });

  // 50. Open mobile menu
  it("should open the mobile menu when the toggle button is clicked", () => {
    renderNavbar();

    const toggleButton = screen.getByRole("button", {
      name: "Toggle navigation",
    });

    fireEvent.click(toggleButton);

    expect(
      document.querySelector(".navbar-links")
    ).toHaveClass("show-menu");

    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
  });

  // 51. Close mobile menu
  it("should close the mobile menu when the toggle button is clicked again", () => {
    renderNavbar();

    const toggleButton = screen.getByRole("button", {
      name: "Toggle navigation",
    });

    fireEvent.click(toggleButton);
    fireEvent.click(toggleButton);

    expect(
      document.querySelector(".navbar-links")
    ).not.toHaveClass("show-menu");

    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
  });

  // 52. Close mobile menu after navigation
  it("should close the mobile menu after clicking a navigation link", () => {
    renderNavbar();

    fireEvent.click(
      screen.getByRole("button", { name: "Toggle navigation" })
    );

    fireEvent.click(screen.getByRole("link", { name: "About" }));

    expect(
      document.querySelector(".navbar-links")
    ).not.toHaveClass("show-menu");
  });

  // 53. Render profile menu for authenticated user
  it("should display the profile menu when authenticated", () => {
    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          name: "Shiva",
          email: "shiva@example.com",
        },
      },
    });

    expect(
      screen.getByRole("button", { name: "Open profile menu" })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /login/i })
    ).not.toBeInTheDocument();
  });

  // 54. Open profile dropdown
  it("should open the profile dropdown when the profile button is clicked", () => {
    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          name: "Shiva",
          email: "shiva@example.com",
        },
      },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Open profile menu" })
    );

    expect(
      document.querySelector(".profile-dropdown")
    ).toBeInTheDocument();
  });

  // 55. Update profile expanded state
  it("should update aria-expanded when the profile dropdown opens", () => {
    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          name: "Shiva",
          email: "shiva@example.com",
        },
      },
    });

    const profileButton = screen.getByRole("button", {
      name: "Open profile menu",
    });

    expect(profileButton).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(profileButton);

    expect(profileButton).toHaveAttribute("aria-expanded", "true");
  });

  // 56. Display user information
  it("should display the authenticated user's name and email", () => {
    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          name: "Shiva",
          email: "shiva@example.com",
        },
      },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Open profile menu" })
    );

    expect(screen.getByText("Shiva")).toBeInTheDocument();
    expect(screen.getByText("shiva@example.com")).toBeInTheDocument();
  });

  // 57. Display default user name
  it("should display the default user name when the name is missing", () => {
    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          email: "user@example.com",
        },
      },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Open profile menu" })
    );

    expect(screen.getByText("LaptopHub User")).toBeInTheDocument();
  });

  // 58. Display profile initials
  it("should display the user's initial when no avatar is saved", () => {
    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          name: "Shiva",
          email: "shiva@example.com",
        },
      },
    });

    expect(screen.getByText("S")).toBeInTheDocument();
  });

  // 59. Display default initial when the user name is missing
  it("should display U when the user name is missing", () => {
    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          email: "user@example.com",
        },
      },
    });

    expect(screen.getByText("U")).toBeInTheDocument();
  });

  // 60. Load saved profile avatar
  it("should display the saved profile avatar", () => {
    localStorage.setItem(
      "laptophub_profile_shiva@example.com",
      JSON.stringify({
        avatar: "https://example.com/avatar.jpg",
      })
    );

    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          name: "Shiva",
          email: "shiva@example.com",
        },
      },
    });

    const avatar = screen.getByAltText("Profile");

    expect(avatar).toHaveAttribute(
      "src",
      "https://example.com/avatar.jpg"
    );

    expect(avatar).toHaveClass("profile-avatar-image");
  });

  // 61. Display My Profile link
  it("should display the My Profile link in the dropdown", () => {
    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          name: "Shiva",
          email: "shiva@example.com",
        },
      },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Open profile menu" })
    );

    expect(
      screen.getByRole("link", { name: /My Profile/i })
    ).toHaveAttribute("href", "/profile");
  });

  // 62. Display My Orders link
  it("should display the My Orders link in the dropdown", () => {
    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          name: "Shiva",
          email: "shiva@example.com",
        },
      },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Open profile menu" })
    );

    expect(
      screen.getByRole("link", { name: /My Orders/i })
    ).toHaveAttribute("href", "/orders");
  });

  // 63. Close profile dropdown after navigation
  it("should close the profile dropdown after clicking My Profile", () => {
    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          name: "Shiva",
          email: "shiva@example.com",
        },
      },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Open profile menu" })
    );

    fireEvent.click(
      screen.getByRole("link", { name: /My Profile/i })
    );

    expect(screen.getByTestId("current-location")).toHaveTextContent(
      "/profile"
    );

    expect(
      document.querySelector(".profile-dropdown")
    ).not.toBeInTheDocument();
  });

  // 64. Call logout
  it("should call logout when Logout is clicked", () => {
    const logout = vi.fn();

    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          name: "Shiva",
          email: "shiva@example.com",
        },
        logout,
      },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Open profile menu" })
    );

    fireEvent.click(screen.getByRole("button", { name: /Logout/i }));

    expect(logout).toHaveBeenCalledTimes(1);
  });

  // 65. Navigate Home after logout
  it("should navigate to Home after logout", () => {
    renderNavbar({
      route: "/profile",
      store: {
        isAuthenticated: true,
        user: {
          name: "Shiva",
          email: "shiva@example.com",
        },
      },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Open profile menu" })
    );

    fireEvent.click(screen.getByRole("button", { name: /Logout/i }));

    expect(screen.getByTestId("current-location")).toHaveTextContent("/");
  });

  // 66. Close profile dropdown after logout
  it("should close the profile dropdown after logout", () => {
    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          name: "Shiva",
          email: "shiva@example.com",
        },
      },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Open profile menu" })
    );

    fireEvent.click(screen.getByRole("button", { name: /Logout/i }));

    expect(
      document.querySelector(".profile-dropdown")
    ).not.toBeInTheDocument();
  });

  // 67. Load avatar after profile-updated event
  it("should update the avatar when the profile-updated event is dispatched", async () => {
    renderNavbar({
      store: {
        isAuthenticated: true,
        user: {
          name: "Shiva",
          email: "shiva@example.com",
        },
      },
    });

    localStorage.setItem(
      "laptophub_profile_shiva@example.com",
      JSON.stringify({
        avatar: "https://example.com/new-avatar.jpg",
      })
    );

    await act(async () => {
      window.dispatchEvent(new Event("laptophub:profile-updated"));
    });

    expect(screen.getByAltText("Profile")).toHaveAttribute(
      "src",
      "https://example.com/new-avatar.jpg"
    );
  });

  // 68. Handle invalid recent search data
  it("should handle invalid recent search JSON without crashing", () => {
    localStorage.setItem(
      "laptophub_recent_searches",
      "invalid-json"
    );

    expect(() => renderNavbar()).not.toThrow();
  });

  // 69. Handle non-array recent search data
  it("should ignore recent search data that is not an array", () => {
    localStorage.setItem(
      "laptophub_recent_searches",
      JSON.stringify({ search: "ASUS" })
    );

    renderNavbar();

    fireEvent.focus(
      screen.getByRole("searchbox", { name: "Search laptops" })
    );

    expect(
      screen.queryByText("Recent searches")
    ).not.toBeInTheDocument();
  });

  // 70. Close category dropdown after selecting a category
  it("should close the category dropdown after selecting a category", () => {
    renderNavbar();

    fireEvent.click(
      screen.getByRole("button", { name: /Laptops/i })
    );

    fireEvent.click(screen.getByText("Gaming Laptops"));

    expect(
      document.querySelector(".category-dropdown")
    ).not.toBeInTheDocument();
  });
});
