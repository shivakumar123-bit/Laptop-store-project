
import React from "react";
import {
  render,
  screen,
  fireEvent,
  act,
  cleanup,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from "vitest";
import { MemoryRouter } from "react-router-dom";

import Orders from "./Orders";
import StoreContext from "../../context/StoreContext";

const TEST_USER = {
  fullName: "Shiva Kumar",
  email: "shiva@example.com",
  phone: "9876543210",
};

const sampleOrder = {
  id: "ORD-1001",
  customer: {
    fullName: "Shiva Kumar",
    email: "shiva@example.com",
    phone: "9876543210",
  },
  items: [
    {
      id: 1,
      name: "ASUS TUF Gaming F15",
      price: 74999,
      quantity: 1,
      image: "https://example.com/asus.jpg",
    },
    {
      id: 2,
      name: "HP Pavilion 15",
      price: 59999,
      quantity: 2,
      image: "https://example.com/hp.jpg",
    },
  ],
  orderStatus: "Confirmed",
  paymentMethod: "UPI",
  deliveryAddress: {
    address: "12 Main Road",
    landmark: "Near Bus Stop",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500001",
  },
  deliveryOption: "Express",
  instructions: "Call before delivery",
  subtotal: 194997,
  discount: 5000,
  deliveryCharge: 100,
  total: 190097,
  createdAt: "2026-11-20T10:00:00.000Z",
};

const secondOrder = {
  ...sampleOrder,
  id: "ORD-1002",
  orderStatus: "Shipped",
  createdAt: "2026-11-22T10:00:00.000Z",
  items: [
    {
      id: 3,
      name: "Lenovo IdeaPad Slim 5",
      price: 65000,
      quantity: 1,
      image: "https://example.com/lenovo.jpg",
    },
  ],
};

const thirdOrder = {
  ...sampleOrder,
  id: "ORD-1003",
  orderStatus: "Delivered",
  createdAt: "2026-11-18T10:00:00.000Z",
  items: [
    {
      id: 4,
      name: "Dell Inspiron 15",
      price: 55000,
      quantity: 1,
    },
  ],
};

const processingOrder = {
  ...sampleOrder,
  id: "ORD-1004",
  orderStatus: "Processing",
  items: [
    {
      id: 5,
      name: "Acer Aspire 7",
      price: 62000,
      quantity: 1,
    },
  ],
};

const cancelledOrder = {
  ...sampleOrder,
  id: "ORD-1005",
  orderStatus: "Cancelled",
};

const otherUserOrder = {
  ...sampleOrder,
  id: "ORD-OTHER",
  customer: {
    fullName: "Another User",
    email: "another@example.com",
  },
};

const allOrders = [
  sampleOrder,
  secondOrder,
  thirdOrder,
  processingOrder,
  cancelledOrder,
  otherUserOrder,
];

function renderOrders({
  user = TEST_USER,
  orders = [sampleOrder],
  addToCart = vi.fn(),
  initialEntries = ["/orders"],
} = {}) {
  return {
    addToCart,
    ...render(
      <StoreContext.Provider
        value={{
          user,
          orders,
          addToCart,
        }}
      >
        <MemoryRouter initialEntries={initialEntries}>
          <Orders />
        </MemoryRouter>
      </StoreContext.Provider>
    ),
  };
}

function getOrderCards() {
  return document.querySelectorAll(".order-card");
}

function getOrderCard(orderId) {
  const cards = Array.from(getOrderCards());

  return cards.find((card) =>
    card.textContent.includes(orderId)
  );
}

describe("Orders Component", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    localStorage.clear();
  });

  // ==================================================
  // AUTHENTICATION
  // ==================================================

  describe("Authentication", () => {
    it("renders the Orders page for a logged-in user", () => {
      renderOrders();

      expect(
        screen.getByRole("heading", { name: "My Orders" })
      ).toBeInTheDocument();
    });

    it("shows login message when no user is logged in", () => {
      renderOrders({ user: null });

      expect(
        screen.getByText("Please log in to view your order history.")
      ).toBeInTheDocument();
    });

    it("shows login button when user is not logged in", () => {
      renderOrders({ user: null });

      expect(
        screen.getByRole("link", {
          name: "Login to Your Account",
        })
      ).toHaveAttribute("href", "/login");
    });

    it("does not show order cards when user is logged out", () => {
      renderOrders({ user: null });

      expect(getOrderCards()).toHaveLength(0);
    });

    it("loads user from localStorage when context user is missing", () => {
      localStorage.setItem(
        "laptophub_user",
        JSON.stringify(TEST_USER)
      );

      render(
        <StoreContext.Provider
          value={{
            user: null,
            orders: [sampleOrder],
            addToCart: vi.fn(),
          }}
        >
          <MemoryRouter>
            <Orders />
          </MemoryRouter>
        </StoreContext.Provider>
      );

      expect(
        screen.getByRole("heading", { name: "My Orders" })
      ).toBeInTheDocument();
    });

    it("shows login state when localStorage has no user", () => {
      renderOrders({ user: null });

      expect(
        screen.getByText("Please log in to view your order history.")
      ).toBeInTheDocument();
    });
  });

  // ==================================================
  // ORDER LOADING
  // ==================================================

  describe("Order Loading", () => {
    it("displays the order ID", () => {
      renderOrders();

      expect(screen.getByText("ORD-1001")).toBeInTheDocument();
    });

    it("displays the product name", () => {
      renderOrders();

      expect(
        screen.getByRole("heading", {
          name: "ASUS TUF Gaming F15",
        })
      ).toBeInTheDocument();
    });

    it("displays multiple products in an order", () => {
      renderOrders();

      expect(
        screen.getByRole("heading", {
          name: "HP Pavilion 15",
        })
      ).toBeInTheDocument();
    });

    it("displays the payment method", () => {
      renderOrders();

      expect(screen.getByText("UPI")).toBeInTheDocument();
    });

    it("displays the delivery city", () => {
      renderOrders();

      expect(
        screen.getByText("Hyderabad, Telangana")
      ).toBeInTheDocument();
    });

    it("displays the order status", () => {
      renderOrders();

      expect(
        document.querySelector(".order-status")
      ).toHaveTextContent("Confirmed");
    });

    it("displays the order date", () => {
      renderOrders();

      expect(
        getOrderCard("ORD-1001")
      ).toHaveTextContent("ORDER DATE");
    });

    it("displays the order total", () => {
      renderOrders();

      expect(
        getOrderCard("ORD-1001")
      ).toHaveTextContent("₹1,90,097");
    });

    it("displays the product quantity", () => {
      renderOrders();

      expect(
        screen.getByText("Quantity: 2")
      ).toBeInTheDocument();
    });

    it("uses a fallback product name when name is missing", () => {
      const order = {
        ...sampleOrder,
        items: [
          {
            id: 10,
            price: 10000,
            quantity: 1,
          },
        ],
      };

      renderOrders({ orders: [order] });

      expect(
        screen.getByRole("heading", { name: "Laptop" })
      ).toBeInTheDocument();
    });

    it("uses a fallback image when product image is missing", () => {
      const order = {
        ...sampleOrder,
        items: [
          {
            id: 11,
            name: "Test Laptop",
            price: 10000,
            quantity: 1,
          },
        ],
      };

      renderOrders({ orders: [order] });

      expect(
        screen.getByRole("img", {
          name: "Test Laptop",
        })
      ).toHaveAttribute(
        "src",
        "https://placehold.co/140x110?text=Laptop"
      );
    });

    it("displays multiple orders", () => {
      renderOrders({ orders: allOrders });

      expect(getOrderCards()).toHaveLength(5);
    });

    it("does not display another user's order", () => {
      renderOrders({ orders: allOrders });

      expect(
        screen.queryByText("ORD-OTHER")
      ).not.toBeInTheDocument();
    });

    it("filters orders using the logged-in user's email", () => {
      renderOrders({ orders: allOrders });

      expect(getOrderCard("ORD-1001")).toBeTruthy();
      expect(getOrderCard("ORD-1002")).toBeTruthy();
      expect(getOrderCard("ORD-OTHER")).toBeUndefined();
    });
  });

  // ==================================================
  // ORDER SUMMARY
  // ==================================================

  describe("Order Summary", () => {
    it("displays total order count", () => {
      renderOrders({ orders: allOrders });

      expect(
        document.querySelector(
          ".orders-summary-total strong"
        )
      ).toHaveTextContent("5");
    });

    it("displays confirmed order count", () => {
      renderOrders({ orders: allOrders });

      expect(
        document.querySelector(".orders-summary-grid")
      ).toHaveTextContent("Confirmed");
    });

    it("displays shipped order count", () => {
      renderOrders({ orders: allOrders });

      expect(
        document.querySelector(".orders-summary-grid")
      ).toHaveTextContent("Shipped");
    });

    it("displays delivered order count", () => {
      renderOrders({ orders: allOrders });

      expect(
        document.querySelector(".orders-summary-grid")
      ).toHaveTextContent("Delivered");
    });

    it("displays zero counts when there are no orders", () => {
      renderOrders({ orders: [] });

      expect(
        document.querySelector(
          ".orders-summary-total strong"
        )
      ).toHaveTextContent("0");
    });
  });

  // ==================================================
  // EMPTY STATES
  // ==================================================

  describe("Empty States", () => {
    it("shows No Orders Yet when user has no orders", () => {
      renderOrders({ orders: [] });

      expect(
        screen.getByRole("heading", {
          name: "No Orders Yet",
        })
      ).toBeInTheDocument();
    });

    it("shows Explore Laptops button when there are no orders", () => {
      renderOrders({ orders: [] });

      expect(
        screen.getByRole("link", {
          name: "Explore Laptops",
        })
      ).toHaveAttribute("href", "/products");
    });

    it("does not display the search toolbar when there are no orders", () => {
      renderOrders({ orders: [] });

      expect(
        screen.queryByRole("searchbox", {
          name: "Search orders",
        })
      ).not.toBeInTheDocument();
    });

    it("shows No Matching Orders when search has no results", () => {
      renderOrders();

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search orders",
        }),
        {
          target: { value: "Unknown Laptop" },
        }
      );

      expect(
        screen.getByRole("heading", {
          name: "No Matching Orders",
        })
      ).toBeInTheDocument();
    });

    it("shows clear filters button when no orders match", () => {
      renderOrders();

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search orders",
        }),
        {
          target: { value: "Nothing matches" },
        }
      );

      expect(
        screen.getByRole("button", {
          name: "Clear Search and Filters",
        })
      ).toBeInTheDocument();
    });

    it("clears search and filters", () => {
      renderOrders();

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search orders",
        }),
        {
          target: { value: "Unknown Laptop" },
        }
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Clear Search and Filters",
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Your Purchases",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("searchbox", {
          name: "Search orders",
        })
      ).toHaveValue("");
    });
  });

  // ==================================================
  // ORDER SEARCH
  // ==================================================

  describe("Order Search", () => {
    it("searches orders using order ID", () => {
      renderOrders({ orders: allOrders });

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search orders",
        }),
        {
          target: { value: "ORD-1002" },
        }
      );

      expect(getOrderCards()).toHaveLength(1);
      expect(screen.getByText("ORD-1002")).toBeInTheDocument();
    });

    it("searches orders using product name", () => {
      renderOrders({ orders: allOrders });

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search orders",
        }),
        {
          target: { value: "Lenovo" },
        }
      );

      expect(getOrderCards()).toHaveLength(1);

      expect(
        screen.getByRole("heading", {
          name: "Lenovo IdeaPad Slim 5",
        })
      ).toBeInTheDocument();
    });

    it("search is case insensitive", () => {
      // Only one order is used here because another order
      // in allOrders also contains the ASUS product.
      renderOrders({ orders: [sampleOrder] });

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search orders",
        }),
        {
          target: { value: "asus" },
        }
      );

      expect(getOrderCards()).toHaveLength(1);
    });

    it("search ignores leading and trailing spaces", () => {
      renderOrders({ orders: allOrders });

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search orders",
        }),
        {
          target: { value: "  Lenovo  " },
        }
      );

      expect(getOrderCards()).toHaveLength(1);
    });

    it("shows all orders when search is cleared", () => {
      renderOrders({ orders: allOrders });

      const search = screen.getByRole("searchbox", {
        name: "Search orders",
      });

      fireEvent.change(search, {
        target: { value: "Lenovo" },
      });

      expect(getOrderCards()).toHaveLength(1);

      fireEvent.click(
        screen.getByRole("button", {
          name: "Clear search",
        })
      );

      expect(getOrderCards()).toHaveLength(5);
    });

    it("hides the clear-search button when search is empty", () => {
      renderOrders();

      expect(
        screen.queryByRole("button", {
          name: "Clear search",
        })
      ).not.toBeInTheDocument();
    });
  });

  // ==================================================
  // ORDER FILTERS
  // ==================================================

  describe("Order Filters", () => {
    it("displays all filter buttons", () => {
      renderOrders({ orders: allOrders });

      [
        "All",
        "Confirmed",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled",
      ].forEach((filter) => {
        expect(
          screen.getByRole("button", {
            name: new RegExp(`^${filter}`, "i"),
          })
        ).toBeInTheDocument();
      });
    });

    it("shows all orders by default", () => {
      renderOrders({ orders: allOrders });

      expect(getOrderCards()).toHaveLength(5);
    });

    it("filters confirmed orders", () => {
      renderOrders({ orders: allOrders });

      fireEvent.click(
        screen.getByRole("button", {
          name: /^Confirmed/i,
        })
      );

      expect(getOrderCards()).toHaveLength(1);
      expect(getOrderCard("ORD-1001")).toBeTruthy();
    });

    it("filters processing orders", () => {
      renderOrders({ orders: allOrders });

      fireEvent.click(
        screen.getByRole("button", {
          name: /^Processing/i,
        })
      );

      expect(getOrderCards()).toHaveLength(1);
      expect(getOrderCard("ORD-1004")).toBeTruthy();
    });

    it("filters shipped orders", () => {
      renderOrders({ orders: allOrders });

      fireEvent.click(
        screen.getByRole("button", {
          name: /^Shipped/i,
        })
      );

      expect(getOrderCards()).toHaveLength(1);
      expect(getOrderCard("ORD-1002")).toBeTruthy();
    });

    it("filters delivered orders", () => {
      renderOrders({ orders: allOrders });

      fireEvent.click(
        screen.getByRole("button", {
          name: /^Delivered/i,
        })
      );

      expect(getOrderCards()).toHaveLength(1);
      expect(getOrderCard("ORD-1003")).toBeTruthy();
    });

    it("filters cancelled orders", () => {
      renderOrders({ orders: allOrders });

      fireEvent.click(
        screen.getByRole("button", {
          name: /^Cancelled/i,
        })
      );

      expect(getOrderCards()).toHaveLength(1);
      expect(getOrderCard("ORD-1005")).toBeTruthy();
    });

    it("returns to all orders after selecting All", () => {
      renderOrders({ orders: allOrders });

      fireEvent.click(
        screen.getByRole("button", {
          name: /^Shipped/i,
        })
      );

      expect(getOrderCards()).toHaveLength(1);

      fireEvent.click(
        screen.getByRole("button", {
          name: /^All/i,
        })
      );

      expect(getOrderCards()).toHaveLength(5);
    });

    it("combines search and status filtering", () => {
      renderOrders({ orders: allOrders });

      fireEvent.click(
        screen.getByRole("button", {
          name: /^Shipped/i,
        })
      );

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search orders",
        }),
        {
          target: { value: "Lenovo" },
        }
      );

      expect(getOrderCards()).toHaveLength(1);
      expect(getOrderCard("ORD-1002")).toBeTruthy();
    });
  });

  // ==================================================
  // ORDER SORTING
  // ==================================================

  describe("Order Sorting", () => {
    it("uses newest first by default", () => {
      renderOrders({ orders: allOrders });

      const ids = Array.from(getOrderCards()).map((card) =>
        card.textContent.match(/ORD-\d+/)?.[0]
      );

      expect(ids[0]).toBe("ORD-1002");
    });

    it("sorts orders oldest first", () => {
      renderOrders({ orders: allOrders });

      fireEvent.change(
        screen.getByLabelText("Sort by"),
        {
          target: { value: "oldest" },
        }
      );

      const ids = Array.from(getOrderCards()).map((card) =>
        card.textContent.match(/ORD-\d+/)?.[0]
      );

      expect(ids[0]).toBe("ORD-1003");
    });

    it("can switch back to newest first", () => {
      renderOrders({ orders: allOrders });

      const sortSelect = screen.getByLabelText("Sort by");

      fireEvent.change(sortSelect, {
        target: { value: "oldest" },
      });

      fireEvent.change(sortSelect, {
        target: { value: "newest" },
      });

      const ids = Array.from(getOrderCards()).map((card) =>
        card.textContent.match(/ORD-\d+/)?.[0]
      );

      expect(ids[0]).toBe("ORD-1002");
    });
  });

  // ==================================================
  // ORDER DETAILS
  // ==================================================

  describe("Order Details", () => {
    it("shows View Details button", () => {
      renderOrders();

      expect(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      ).toBeInTheDocument();
    });

    it("opens order details", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Order Details",
        })
      ).toBeInTheDocument();
    });

    it("changes View Details to Hide Details", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(
        screen.getByRole("button", {
          name: /Hide Details/i,
        })
      ).toBeInTheDocument();
    });

    it("sets expanded state when details are opened", () => {
      renderOrders();

      const button = screen.getByRole("button", {
        name: /View Details/i,
      });

      fireEvent.click(button);

      expect(button).toHaveAttribute("aria-expanded", "true");
    });

    it("closes order details", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: /Hide Details/i,
        })
      );

      expect(
        screen.queryByRole("heading", {
          name: "Order Details",
        })
      ).not.toBeInTheDocument();
    });

    it("displays customer information", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(screen.getByText("Shiva Kumar")).toBeInTheDocument();
      expect(screen.getByText("shiva@example.com")).toBeInTheDocument();
      expect(screen.getByText("9876543210")).toBeInTheDocument();
    });

    it("displays delivery address information", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(
        screen.getByText(
          "12 Main Road, Near Bus Stop, Hyderabad, Telangana, 500001"
        )
      ).toBeInTheDocument();
    });

    it("displays delivery instructions", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(
        screen.getByText("Call before delivery")
      ).toBeInTheDocument();
    });

    it("displays delivery option", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(screen.getByText("Express")).toBeInTheDocument();
    });

    it("displays payment information", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(
        screen.getByText("Method:", { exact: false })
      ).toBeInTheDocument();
    });

    it("displays purchased items", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Purchased Items",
        })
      ).toBeInTheDocument();

      expect(
        screen.getAllByText("ASUS TUF Gaming F15").length
      ).toBeGreaterThan(0);

      expect(
        screen.getAllByText("HP Pavilion 15").length
      ).toBeGreaterThan(0);
    });

    it("displays subtotal, discount and delivery charge", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      const panel = document.querySelector(
        ".order-details-panel"
      );

      expect(panel).toHaveTextContent("Subtotal");
      expect(panel).toHaveTextContent("Discount");
      expect(panel).toHaveTextContent("Delivery Charge");
      expect(panel).toHaveTextContent("Order Total");
    });

    it("displays Free when delivery charge is zero", () => {
      const order = {
        ...sampleOrder,
        deliveryCharge: 0,
      };

      renderOrders({ orders: [order] });

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(
        document.querySelector(".order-detail-totals")
      ).toHaveTextContent("Free");
    });

    it("uses fallback customer information when missing", () => {
      // Keep the email so the component recognizes this as
      // the logged-in user's order. Only name and phone are missing.
      const order = {
        ...sampleOrder,
        customer: {
          email: TEST_USER.email,
        },
      };

      renderOrders({ orders: [order] });

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      const customerBox = Array.from(
        document.querySelectorAll(".order-detail-box")
      ).find((box) =>
        box.textContent.includes("Customer Information")
      );

      expect(customerBox).toBeInTheDocument();
      expect(customerBox).toHaveTextContent("Not provided");
    });

    it("uses fallback delivery information when missing", () => {
      const order = {
        ...sampleOrder,
        deliveryAddress: {},
      };

      renderOrders({ orders: [order] });

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(
        screen.getByText("Address not available")
      ).toBeInTheDocument();
    });

    it("closes details when the same order button is clicked again", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Order Details",
        })
      ).toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Hide Details/i,
        })
      );

      expect(
        screen.queryByRole("heading", {
          name: "Order Details",
        })
      ).not.toBeInTheDocument();
    });
  });

  // ==================================================
  // ORDER TRACKING
  // ==================================================

  describe("Order Tracking", () => {
    it("shows Track Order button", () => {
      renderOrders();

      expect(
        screen.getByRole("button", {
          name: /Track Order/i,
        })
      ).toBeInTheDocument();
    });

    it("opens tracking panel", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Track Order/i,
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Order Tracking",
        })
      ).toBeInTheDocument();
    });

    it("changes button text when tracking is opened", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Track Order/i,
        })
      );

      expect(
        screen.getByRole("button", {
          name: /Hide Tracking/i,
        })
      ).toBeInTheDocument();
    });

    it("sets expanded state when tracking is opened", () => {
      renderOrders();

      const button = screen.getByRole("button", {
        name: /Track Order/i,
      });

      fireEvent.click(button);

      expect(button).toHaveAttribute("aria-expanded", "true");
    });

    it("displays all tracking steps", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Track Order/i,
        })
      );

      const trackingPanel = document.querySelector(
        ".tracking-timeline"
      );

      expect(trackingPanel).toBeInTheDocument();
      expect(trackingPanel).toHaveTextContent("Order Confirmed");
      expect(trackingPanel).toHaveTextContent("Processing");
      expect(trackingPanel).toHaveTextContent("Shipped");
      expect(trackingPanel).toHaveTextContent("Delivered");
    });

    it("displays current status label", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Track Order/i,
        })
      );

      expect(
        screen.getByText("CURRENT STATUS")
      ).toBeInTheDocument();
    });

    it("displays current order status in tracking panel", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Track Order/i,
        })
      );

      expect(
        document.querySelector(".tracking-status")
      ).toHaveTextContent("Confirmed");
    });

    it("displays order placed date", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Track Order/i,
        })
      );

      expect(
        screen.getByText(/Order placed:/i)
      ).toBeInTheDocument();
    });

    it("displays administrator tracking information", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Track Order/i,
        })
      );

      expect(
        screen.getByText(
          /Tracking status is updated by the LaptopHub administrator/i
        )
      ).toBeInTheDocument();
    });

    it("displays cancellation message for cancelled orders", () => {
      renderOrders({ orders: [cancelledOrder] });

      fireEvent.click(
        screen.getByRole("button", {
          name: /Track Order/i,
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Order Cancelled",
        })
      ).toBeInTheDocument();
    });

    it("does not display normal timeline for cancelled orders", () => {
      renderOrders({ orders: [cancelledOrder] });

      fireEvent.click(
        screen.getByRole("button", {
          name: /Track Order/i,
        })
      );

      expect(
        document.querySelector(".tracking-timeline")
      ).not.toBeInTheDocument();
    });

    it("closes tracking panel", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Track Order/i,
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: /Hide Tracking/i,
        })
      );

      expect(
        screen.queryByRole("heading", {
          name: "Order Tracking",
        })
      ).not.toBeInTheDocument();
    });

    it("can open tracking for a different order", () => {
      renderOrders({
        orders: [sampleOrder, secondOrder],
      });

      const buttons = screen.getAllByRole("button", {
        name: /Track Order/i,
      });

      fireEvent.click(buttons[0]);

      expect(
        screen.getByRole("heading", {
          name: "Order Tracking",
        })
      ).toBeInTheDocument();
    });
  });

  // ==================================================
  // BUY AGAIN
  // ==================================================

  describe("Buy Again", () => {
    it("displays Buy Again button", () => {
      renderOrders();

      expect(
        screen.getByRole("button", {
          name: /Buy Again/i,
        })
      ).toBeInTheDocument();
    });

    it("adds purchased products to cart", () => {
      const addToCart = vi.fn();

      renderOrders({ addToCart });

      fireEvent.click(
        screen.getByRole("button", {
          name: /Buy Again/i,
        })
      );

      expect(addToCart).toHaveBeenCalledTimes(2);
    });

    it("passes product and quantity to addToCart", () => {
      const addToCart = vi.fn();

      renderOrders({ addToCart });

      fireEvent.click(
        screen.getByRole("button", {
          name: /Buy Again/i,
        })
      );

      expect(addToCart).toHaveBeenCalledWith(
        sampleOrder.items[0],
        1
      );

      expect(addToCart).toHaveBeenCalledWith(
        sampleOrder.items[1],
        2
      );
    });

    it("shows Adding while reordering", () => {
      vi.useFakeTimers();

      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Buy Again/i,
        })
      );

      expect(
        screen.getByRole("button", {
          name: /Adding/i,
        })
      ).toBeInTheDocument();
    });

    it("disables Buy Again while reordering", () => {
      vi.useFakeTimers();

      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Buy Again/i,
        })
      );

      expect(
        screen.getByRole("button", {
          name: /Adding/i,
        })
      ).toBeDisabled();
    });

    it("does not call addToCart when the order has no items", () => {
      const addToCart = vi.fn();

      const order = {
        ...sampleOrder,
        items: [],
      };

      renderOrders({
        orders: [order],
        addToCart,
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: /Buy Again/i,
        })
      );

      expect(addToCart).not.toHaveBeenCalled();
    });

    it("does not fail when addToCart is unavailable", () => {
      render(
        <StoreContext.Provider
          value={{
            user: TEST_USER,
            orders: [sampleOrder],
          }}
        >
          <MemoryRouter>
            <Orders />
          </MemoryRouter>
        </StoreContext.Provider>
      );

      expect(() => {
        fireEvent.click(
          screen.getByRole("button", {
            name: /Buy Again/i,
          })
        );
      }).not.toThrow();
    });
  });

  // ==================================================
  // RECEIPT PRINTING
  // ==================================================

  describe("Receipt Printing", () => {
    it("displays Print Receipt button inside order details", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(
        screen.getByRole("button", {
          name: /Print Receipt/i,
        })
      ).toBeInTheDocument();
    });

    it("renders receipt after clicking Print Receipt", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: /Print Receipt/i,
        })
      );

      expect(
        document.querySelector(".order-receipt-print")
      ).toBeInTheDocument();
    });

    it("displays LaptopHub on the receipt", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: /Print Receipt/i,
        })
      );

      expect(
        document.querySelector(".order-receipt-print")
      ).toHaveTextContent("LaptopHub");
    });

    it("displays receipt order ID", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: /Print Receipt/i,
        })
      );

      expect(
        document.querySelector(".order-receipt-print")
      ).toHaveTextContent("ORD-1001");
    });

    it("displays receipt customer information", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: /Print Receipt/i,
        })
      );

      const receipt = document.querySelector(
        ".order-receipt-print"
      );

      expect(receipt).toHaveTextContent("Shiva Kumar");
      expect(receipt).toHaveTextContent("shiva@example.com");
    });

    it("displays receipt products", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: /Print Receipt/i,
        })
      );

      const receipt = document.querySelector(
        ".order-receipt-print"
      );

      expect(receipt).toHaveTextContent("ASUS TUF Gaming F15");
      expect(receipt).toHaveTextContent("HP Pavilion 15");
    });

    it("displays receipt totals", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: /Print Receipt/i,
        })
      );

      const receipt = document.querySelector(
        ".order-receipt-print"
      );

      expect(receipt).toHaveTextContent("Subtotal");
      expect(receipt).toHaveTextContent("Discount");
      expect(receipt).toHaveTextContent("Delivery Charge");
      expect(receipt).toHaveTextContent("Total Paid / Payable");
    });

    it("calls window.print after receipt is rendered", () => {
      vi.useFakeTimers();

      const printSpy = vi
        .spyOn(window, "print")
        .mockImplementation(() => {});

      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: /Print Receipt/i,
        })
      );

      act(() => {
        vi.advanceTimersByTime(300);
      });

      expect(printSpy).toHaveBeenCalledTimes(1);
    });

    it("clears receipt after afterprint event", () => {
      renderOrders();

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: /Print Receipt/i,
        })
      );

      expect(
        document.querySelector(".order-receipt-print")
      ).toBeInTheDocument();

      // Wrap the browser event in act because the event
      // handler updates React state.
      act(() => {
        window.dispatchEvent(new Event("afterprint"));
      });

      expect(
        document.querySelector(".order-receipt-print")
      ).not.toBeInTheDocument();
    });
  });

  // ==================================================
  // PRICE AND DATE HANDLING
  // ==================================================

  describe("Price and Date Handling", () => {
    it("formats prices using Indian currency", () => {
      renderOrders();

      expect(
        getOrderCard("ORD-1001")
      ).toHaveTextContent("₹1,90,097");
    });

    it("uses subtotal calculated from items when subtotal is missing", () => {
      const order = {
        ...sampleOrder,
        subtotal: undefined,
        items: [
          {
            id: 20,
            name: "Test Laptop",
            price: 20000,
            quantity: 2,
          },
        ],
      };

      renderOrders({ orders: [order] });

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(
        document.querySelector(".order-detail-totals")
      ).toHaveTextContent("₹40,000");
    });

    it("calculates total when total is missing", () => {
      const order = {
        ...sampleOrder,
        subtotal: 50000,
        discount: 5000,
        deliveryCharge: 100,
        total: undefined,
      };

      renderOrders({ orders: [order] });

      expect(
        getOrderCard("ORD-1001")
      ).toHaveTextContent("₹45,100");
    });

    it("uses zero discount when discount is missing", () => {
      const order = {
        ...sampleOrder,
        discount: undefined,
      };

      renderOrders({ orders: [order] });

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(
        document.querySelector(".order-detail-totals")
      ).toHaveTextContent("- ₹0");
    });

    it("uses zero delivery charge when delivery charge is missing", () => {
      const order = {
        ...sampleOrder,
        deliveryCharge: undefined,
      };

      renderOrders({ orders: [order] });

      fireEvent.click(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      );

      expect(
        document.querySelector(".order-detail-totals")
      ).toHaveTextContent("Free");
    });

    it("uses a fallback when the order status is missing", () => {
      const order = {
        ...sampleOrder,
        orderStatus: "",
      };

      renderOrders({ orders: [order] });

      expect(
        document.querySelector(".order-status")
      ).toHaveTextContent("Confirmed");
    });

    it("uses a fallback when the order date is missing", () => {
      const order = {
        ...sampleOrder,
        createdAt: undefined,
        orderDate: undefined,
      };

      renderOrders({ orders: [order] });

      expect(
        getOrderCard("ORD-1001")
      ).toHaveTextContent("Date unavailable");
    });

    it("handles invalid order dates", () => {
      const order = {
        ...sampleOrder,
        createdAt: "invalid-date",
      };

      renderOrders({ orders: [order] });

      expect(
        getOrderCard("ORD-1001")
      ).toHaveTextContent("Date unavailable");
    });

    it("uses orderDate when createdAt is missing", () => {
      const order = {
        ...sampleOrder,
        createdAt: undefined,
        orderDate: "2026-11-20T10:00:00.000Z",
      };

      renderOrders({ orders: [order] });

      expect(
        getOrderCard("ORD-1001")
      ).not.toHaveTextContent("Date unavailable");
    });

    it("uses fallback order ID when ID is missing", () => {
      // An empty string still exercises the fallback display
      // while keeping the React list key explicitly defined.
      const order = {
        ...sampleOrder,
        id: "",
      };

      renderOrders({ orders: [order] });

      expect(
        screen.getByText("Unavailable")
      ).toBeInTheDocument();
    });

    it("uses fallback payment method when missing", () => {
      const order = {
        ...sampleOrder,
        paymentMethod: undefined,
      };

      renderOrders({ orders: [order] });

      expect(
        screen.getByText("Not specified")
      ).toBeInTheDocument();
    });

    it("uses fallback delivery city when address is missing", () => {
      const order = {
        ...sampleOrder,
        deliveryAddress: undefined,
      };

      renderOrders({ orders: [order] });

      expect(
        screen.getByText("Not specified")
      ).toBeInTheDocument();
    });
  });

  // ==================================================
  // NAVIGATION
  // ==================================================

  describe("Navigation", () => {
    it("displays Continue Shopping link", () => {
      renderOrders();

      expect(
        screen.getByRole("link", {
          name: /Continue Shopping/i,
        })
      ).toHaveAttribute("href", "/products");
    });

    it("displays Explore Laptops link in empty state", () => {
      renderOrders({ orders: [] });

      expect(
        screen.getByRole("link", {
          name: "Explore Laptops",
        })
      ).toHaveAttribute("href", "/products");
    });

    it("does not display Continue Shopping on login screen", () => {
      renderOrders({ user: null });

      expect(
        screen.queryByRole("link", {
          name: /Continue Shopping/i,
        })
      ).not.toBeInTheDocument();
    });
  });

  // ==================================================
  // ACCESSIBILITY AND STRUCTURE
  // ==================================================

  describe("Accessibility and Structure", () => {
    it("renders the main Orders page landmark", () => {
      renderOrders();

      expect(
        screen.getByRole("main")
      ).toBeInTheDocument();
    });

    it("renders order cards as articles", () => {
      renderOrders();

      expect(
        document.querySelector(".order-card")
      ).toBeInTheDocument();
    });

    it("provides an accessible search label", () => {
      renderOrders();

      expect(
        screen.getByRole("searchbox", {
          name: "Search orders",
        })
      ).toBeInTheDocument();
    });

    it("provides a label for the sort dropdown", () => {
      renderOrders();

      expect(
        screen.getByLabelText("Sort by")
      ).toBeInTheDocument();
    });

    it("uses button elements for order actions", () => {
      renderOrders();

      expect(
        screen.getByRole("button", {
          name: /View Details/i,
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", {
          name: /Track Order/i,
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", {
          name: /Buy Again/i,
        })
      ).toBeInTheDocument();
    });

    it("renders order product images with alternative text", () => {
      renderOrders();

      expect(
        screen.getByRole("img", {
          name: "ASUS TUF Gaming F15",
        })
      ).toBeInTheDocument();
    });

    it("renders the Your Purchases heading", () => {
      renderOrders();

      expect(
        screen.getByRole("heading", {
          name: "Your Purchases",
        })
      ).toBeInTheDocument();
    });

    it("displays the number of visible orders", () => {
      renderOrders({ orders: allOrders });

      expect(
        screen.getByText("Showing 5 of 5 orders")
      ).toBeInTheDocument();
    });
  });
});
