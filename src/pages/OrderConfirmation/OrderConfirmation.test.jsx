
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
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import OrderConfirmation from "./OrderConfirmation";

vi.mock("../../context/StoreContext", () => ({
  useStore: vi.fn(),
}));

const mockPrint = vi.fn();

const sampleOrder = {
  id: "ORD-1001",
  orderDate: "2026-11-25T10:30:00.000Z",
  orderStatus: "Confirmed",
  items: [
    {
      id: 1,
      name: "ASUS TUF Gaming F15",
      brand: "ASUS",
      price: 75000,
      quantity: 2,
      image: "https://example.com/asus-tuf.jpg",
    },
    {
      id: 2,
      name: "HP Pavilion 15",
      brand: "HP",
      price: 60000,
      quantity: 1,
      image: "https://example.com/hp-pavilion.jpg",
    },
  ],
  subtotal: 210000,
  discount: 10000,
  deliveryCharge: 500,
  total: 200500,
  customer: {
    fullName: "Shiva Kumar",
    phone: "9876543210",
    email: "shiva@example.com",
  },
  deliveryAddress: {
    address: "123 Main Road",
    city: "Hyderabad",
    state: "Telangana",
    pincode: "500001",
    landmark: "Near City Mall",
  },
  instructions: "Please call before delivery.",
  deliveryOption: "Express Delivery",
  paymentMethod: "Cash on Delivery",
};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "long",
  year: "numeric",
});

function renderConfirmation({
  order = null,
  orders = [],
  initialEntry = "/order-confirmation",
} = {}) {
  useStore.mockReturnValue({ orders });

  const entry =
    order !== null
      ? {
          pathname: "/order-confirmation",
          state: { order },
        }
      : initialEntry;

  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route
          path="/order-confirmation"
          element={<OrderConfirmation />}
        />
        <Route
          path="*"
          element={<div data-testid="navigation-destination" />}
        />
      </Routes>
    </MemoryRouter>
  );
}

function renderWithOrder(order = sampleOrder) {
  return renderConfirmation({
    initialEntry: {
      pathname: "/order-confirmation",
      state: { order },
    },
  });
}

function getAddressParagraph() {
  return screen.getByText((content, element) => {
    return (
      element.tagName === "P" &&
      element.textContent.includes("123 Main Road")
    );
  });
}

describe("OrderConfirmation Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useStore.mockReturnValue({
      orders: [],
    });

    Object.defineProperty(window, "print", {
      configurable: true,
      writable: true,
      value: mockPrint,
    });
  });

  afterEach(() => {
    cleanup();
  });

  // --------------------------------------------------
  // EMPTY ORDER STATE
  // --------------------------------------------------

  describe("Empty Order State", () => {
    it("should render the empty order page when no order exists", () => {
      renderConfirmation();

      expect(
        screen.getByRole("heading", {
          name: "No Recent Order Found",
        })
      ).toBeInTheDocument();
    });

    it("should display the empty order description", () => {
      renderConfirmation();

      expect(
        screen.getByText(
          /Your order confirmation is not available here/i
        )
      ).toBeInTheDocument();
    });

    it("should display the previous orders information", () => {
      renderConfirmation();

      expect(
        screen.getByText(
          /check your previous orders from your account/i
        )
      ).toBeInTheDocument();
    });

    it("should render the receipt icon", () => {
      const { container } = renderConfirmation();

      expect(
        container.querySelector(
          ".confirmation-empty-icon .bi-receipt"
        )
      ).toBeInTheDocument();
    });

    it("should render the empty state container", () => {
      const { container } = renderConfirmation();

      expect(
        container.querySelector(".confirmation-empty")
      ).toBeInTheDocument();
    });

    it("should render the empty state icon container", () => {
      const { container } = renderConfirmation();

      expect(
        container.querySelector(".confirmation-empty-icon")
      ).toBeInTheDocument();
    });

    it("should render the View My Orders link", () => {
      renderConfirmation();

      expect(
        screen.getByRole("link", { name: "View My Orders" })
      ).toHaveAttribute("href", "/orders");
    });

    it("should render the Continue Shopping link", () => {
      renderConfirmation();

      expect(
        screen.getByRole("link", { name: "Continue Shopping" })
      ).toHaveAttribute("href", "/products");
    });

    it("should apply the primary button class", () => {
      const { container } = renderConfirmation();

      expect(
        container.querySelector(
          ".confirmation-empty-actions .confirmation-primary-btn"
        )
      ).toBeInTheDocument();
    });

    it("should apply the secondary button class", () => {
      const { container } = renderConfirmation();

      expect(
        container.querySelector(
          ".confirmation-empty-actions .confirmation-secondary-btn"
        )
      ).toBeInTheDocument();
    });

    it("should render the empty state actions container", () => {
      const { container } = renderConfirmation();

      expect(
        container.querySelector(".confirmation-empty-actions")
      ).toBeInTheDocument();
    });

    it("should not render the successful order heading", () => {
      renderConfirmation();

      expect(
        screen.queryByRole("heading", {
          name: "Thank You for Your Order!",
        })
      ).not.toBeInTheDocument();
    });

    it("should not render the Print Receipt button", () => {
      renderConfirmation();

      expect(
        screen.queryByRole("button", {
          name: /Print Receipt/i,
        })
      ).not.toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // ORDER SOURCE
  // --------------------------------------------------

  describe("Order Source", () => {
    it("should use the order passed through location state", () => {
      renderWithOrder(sampleOrder);

      expect(
        screen.getByRole("heading", {
          name: "Thank You for Your Order!",
        })
      ).toBeInTheDocument();

      expect(screen.getByText("ORD-1001")).toBeInTheDocument();
    });

    it("should use the latest saved order when location state is absent", () => {
      renderConfirmation({
        orders: [sampleOrder],
      });

      expect(screen.getByText("ORD-1001")).toBeInTheDocument();
    });

    it("should prioritize location state over saved orders", () => {
      const savedOrder = {
        ...sampleOrder,
        id: "ORD-SAVED",
      };

      const checkoutOrder = {
        ...sampleOrder,
        id: "ORD-CHECKOUT",
      };

      renderConfirmation({
        orders: [savedOrder],
        initialEntry: {
          pathname: "/order-confirmation",
          state: { order: checkoutOrder },
        },
      });

      expect(screen.getByText("ORD-CHECKOUT")).toBeInTheDocument();
      expect(
        screen.queryByText("ORD-SAVED")
      ).not.toBeInTheDocument();
    });

    it("should show empty state when saved orders are empty", () => {
      renderConfirmation({ orders: [] });

      expect(
        screen.getByRole("heading", {
          name: "No Recent Order Found",
        })
      ).toBeInTheDocument();
    });

    it("should show empty state when orders is not an array", () => {
      useStore.mockReturnValue({ orders: null });

      renderConfirmation();

      expect(
        screen.getByRole("heading", {
          name: "No Recent Order Found",
        })
      ).toBeInTheDocument();
    });

    it("should show empty state when orders is an object", () => {
      useStore.mockReturnValue({ orders: {} });

      renderConfirmation();

      expect(
        screen.getByRole("heading", {
          name: "No Recent Order Found",
        })
      ).toBeInTheDocument();
    });

    it("should use the first saved order", () => {
      const firstOrder = {
        ...sampleOrder,
        id: "ORD-FIRST",
      };

      const secondOrder = {
        ...sampleOrder,
        id: "ORD-SECOND",
      };

      renderConfirmation({
        orders: [firstOrder, secondOrder],
      });

      expect(screen.getByText("ORD-FIRST")).toBeInTheDocument();

      expect(
        screen.queryByText("ORD-SECOND")
      ).not.toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // SUCCESS HEADER
  // --------------------------------------------------

  describe("Successful Order Header", () => {
    it("should render the success heading", () => {
      renderWithOrder();

      expect(
        screen.getByRole("heading", {
          name: "Thank You for Your Order!",
        })
      ).toBeInTheDocument();
    });

    it("should render the success label", () => {
      renderWithOrder();

      expect(
        screen.getByText("ORDER PLACED SUCCESSFULLY")
      ).toBeInTheDocument();
    });

    it("should render the confirmation subtitle", () => {
      renderWithOrder();

      expect(
        screen.getByText(/Your LaptopHub order has been confirmed/i)
      ).toBeInTheDocument();
    });

    it("should render the appreciation message", () => {
      renderWithOrder();

      expect(
        screen.getByText(/We appreciate your purchase/i)
      ).toBeInTheDocument();
    });

    it("should render the success icon", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(
          ".confirmation-success-icon .bi-check-lg"
        )
      ).toBeInTheDocument();
    });

    it("should render the success section", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(".confirmation-success-section")
      ).toBeInTheDocument();
    });

    it("should render the confirmation card", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(".confirmation-card")
      ).toBeInTheDocument();
    });

    it("should render the main confirmation page", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector("main.confirmation-page")
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // ORDER OVERVIEW
  // --------------------------------------------------

  describe("Order Overview", () => {
    it("should display the order ID", () => {
      renderWithOrder();

      expect(screen.getByText("ORD-1001")).toBeInTheDocument();
    });

    it("should display the order date", () => {
      renderWithOrder();

      expect(
        screen.getByText(dateFormatter.format(new Date(sampleOrder.orderDate)))
      ).toBeInTheDocument();
    });

    it("should display the order status", () => {
      renderWithOrder();

      expect(screen.getByText("Confirmed")).toBeInTheDocument();
    });

    it("should use default status when order status is missing", () => {
      renderWithOrder({
        ...sampleOrder,
        orderStatus: undefined,
      });

      expect(screen.getByText("Confirmed")).toBeInTheDocument();
    });

    it("should use Not available when order ID is missing", () => {
      renderWithOrder({
        ...sampleOrder,
        id: undefined,
      });

      expect(
        screen.getAllByText("Not available").length
      ).toBeGreaterThan(0);
    });

    it("should use createdAt when orderDate is missing", () => {
      const order = {
        ...sampleOrder,
        orderDate: undefined,
        createdAt: "2026-11-20T10:00:00.000Z",
      };

      renderWithOrder(order);

      expect(
        screen.getByText(dateFormatter.format(new Date(order.createdAt)))
      ).toBeInTheDocument();
    });

    it("should render the order overview section", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(".confirmation-order-overview")
      ).toBeInTheDocument();
    });

    it("should render three overview items", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelectorAll(".confirmation-overview-item")
      ).toHaveLength(3);
    });

    it("should render the status icon", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(
          ".confirmation-status .bi-check-circle-fill"
        )
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // ORDER ITEMS
  // --------------------------------------------------

  describe("Order Items", () => {
    it("should render the Order Items heading", () => {
      renderWithOrder();

      expect(
        screen.getByRole("heading", { name: "Order Items" })
      ).toBeInTheDocument();
    });

    it("should display the correct product count", () => {
      renderWithOrder();

      expect(
        screen.getByText(/2\s*products?\s*in this order/i)
      ).toBeInTheDocument();
    });

    it("should display singular product count", () => {
      renderWithOrder({
        ...sampleOrder,
        items: [sampleOrder.items[0]],
      });

      expect(
        screen.getByText(/1\s*product\s*in this order/i)
      ).toBeInTheDocument();
    });

    it("should display product names", () => {
      renderWithOrder();

      expect(
        screen.getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();

      expect(
        screen.getByText("HP Pavilion 15")
      ).toBeInTheDocument();
    });

    it("should display product brands", () => {
      renderWithOrder();

      expect(screen.getByText("ASUS")).toBeInTheDocument();
      expect(screen.getByText("HP")).toBeInTheDocument();
    });

    it("should display product quantities", () => {
      renderWithOrder();

      expect(screen.getByText(/Quantity:\s*2/)).toBeInTheDocument();
      expect(screen.getByText(/Quantity:\s*1/)).toBeInTheDocument();
    });

    it("should display product unit prices", () => {
      renderWithOrder();

      expect(
        screen.getByText(/Unit Price:\s*₹75,000/)
      ).toBeInTheDocument();

      expect(
        screen.getByText(/Unit Price:\s*₹60,000/)
      ).toBeInTheDocument();
    });

    it("should display product line totals", () => {
      renderWithOrder();

      expect(
        screen.getByText(currencyFormatter.format(150000))
      ).toBeInTheDocument();

      expect(
        screen.getByText(currencyFormatter.format(60000))
      ).toBeInTheDocument();
    });

    it("should display product images", () => {
      const { container } = renderWithOrder();

      const images = container.querySelectorAll(
        ".confirmation-product-image img"
      );

      expect(images).toHaveLength(2);

      expect(images[0]).toHaveAttribute(
        "src",
        "https://example.com/asus-tuf.jpg"
      );

      expect(images[1]).toHaveAttribute(
        "src",
        "https://example.com/hp-pavilion.jpg"
      );
    });

    it("should use product names as image alt text", () => {
      renderWithOrder();

      expect(
        screen.getByAltText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();

      expect(
        screen.getByAltText("HP Pavilion 15")
      ).toBeInTheDocument();
    });

    it("should use the default image when product image is missing", () => {
      renderWithOrder({
        ...sampleOrder,
        items: [
          {
            id: 3,
            name: "Lenovo Laptop",
            price: 40000,
            quantity: 1,
          },
        ],
      });

      expect(
        screen.getByRole("img", { name: "Lenovo Laptop" })
      ).toHaveAttribute(
        "src",
        "https://placehold.co/150x120?text=Laptop"
      );
    });

    it("should use the default product name when name is missing", () => {
      renderWithOrder({
        ...sampleOrder,
        items: [
          {
            id: 3,
            price: 40000,
            quantity: 1,
          },
        ],
      });

      expect(
        screen.getByRole("img", { name: "Laptop" })
      ).toBeInTheDocument();
    });

    it("should use the default brand when brand is missing", () => {
      renderWithOrder({
        ...sampleOrder,
        items: [
          {
            id: 3,
            name: "Lenovo Laptop",
            price: 40000,
            quantity: 1,
          },
        ],
      });

      expect(
        screen.getByText("LaptopHub Product")
      ).toBeInTheDocument();
    });

    it("should use default quantity of one when quantity is missing", () => {
      renderWithOrder({
        ...sampleOrder,
        items: [
          {
            id: 3,
            name: "Lenovo Laptop",
            price: 40000,
          },
        ],
      });

      expect(
        screen.getByText(/Quantity:\s*1/)
      ).toBeInTheDocument();
    });

    it("should render the empty items message when items is empty", () => {
      renderWithOrder({
        ...sampleOrder,
        items: [],
      });

      expect(
        screen.getByText(
          "No product details are available for this order."
        )
      ).toBeInTheDocument();
    });

    it("should handle a non-array items value", () => {
      renderWithOrder({
        ...sampleOrder,
        items: null,
      });

      expect(
        screen.getByText(
          "No product details are available for this order."
        )
      ).toBeInTheDocument();
    });

    it("should render one product row per order item", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelectorAll(".confirmation-product")
      ).toHaveLength(2);
    });

    it("should render product image containers", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelectorAll(".confirmation-product-image")
      ).toHaveLength(2);
    });

    it("should render product information containers", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelectorAll(".confirmation-product-info")
      ).toHaveLength(2);
    });
  });

  // --------------------------------------------------
  // PAYMENT SUMMARY
  // --------------------------------------------------

  describe("Payment Summary", () => {
    it("should render the Payment Summary heading", () => {
      renderWithOrder();

      expect(
        screen.getByRole("heading", { name: "Payment Summary" })
      ).toBeInTheDocument();
    });

    it("should display the subtotal", () => {
      renderWithOrder();

      expect(
        screen.getByText(currencyFormatter.format(210000))
      ).toBeInTheDocument();
    });

    it("should display the discount", () => {
      renderWithOrder();

      expect(
        screen.getByText(`-${currencyFormatter.format(10000)}`)
      ).toBeInTheDocument();
    });

    it("should display delivery charges", () => {
      renderWithOrder();

      expect(
        screen.getByText(currencyFormatter.format(500))
      ).toBeInTheDocument();
    });

    it("should display FREE for zero delivery charges", () => {
      renderWithOrder({
        ...sampleOrder,
        deliveryCharge: 0,
      });

      expect(screen.getByText("FREE")).toBeInTheDocument();
    });

    it("should display the grand total", () => {
      renderWithOrder();

      expect(
        screen.getByText(currencyFormatter.format(200500))
      ).toBeInTheDocument();
    });

    it("should calculate subtotal from items when subtotal is missing", () => {
      renderWithOrder({
        ...sampleOrder,
        subtotal: undefined,
      });

      expect(
        screen.getByText(currencyFormatter.format(210000))
      ).toBeInTheDocument();
    });

    it("should calculate total when total is missing", () => {
      renderWithOrder({
        ...sampleOrder,
        total: undefined,
      });

      expect(
        screen.getByText(currencyFormatter.format(200500))
      ).toBeInTheDocument();
    });

    it("should use zero discount when discount is missing", () => {
      renderWithOrder({
        ...sampleOrder,
        discount: undefined,
      });

      expect(
        screen.getByText(`-${currencyFormatter.format(0)}`)
      ).toBeInTheDocument();
    });

    it("should use zero delivery charges when deliveryCharge is missing", () => {
      renderWithOrder({
        ...sampleOrder,
        deliveryCharge: undefined,
      });

      expect(screen.getByText("FREE")).toBeInTheDocument();
    });

    it("should handle an order with no items and no subtotal", () => {
      renderWithOrder({
        ...sampleOrder,
        items: [],
        subtotal: undefined,
        discount: 0,
        deliveryCharge: 0,
        total: undefined,
      });

      expect(
        screen.getAllByText(currencyFormatter.format(0)).length
      ).toBeGreaterThan(0);
    });

    it("should apply the discount styling class", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(".confirmation-discount")
      ).toBeInTheDocument();
    });

    it("should apply the grand total styling class", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(".confirmation-grand-total")
      ).toBeInTheDocument();
    });

    it("should render the price breakdown container", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(".confirmation-price-breakdown")
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // CUSTOMER INFORMATION
  // --------------------------------------------------

  describe("Customer Information", () => {
    it("should display the customer name", () => {
      renderWithOrder();

      expect(
        screen.getByText("Shiva Kumar")
      ).toBeInTheDocument();
    });

    it("should display the customer phone number", () => {
      renderWithOrder();

      expect(
        screen.getByText("9876543210")
      ).toBeInTheDocument();
    });

    it("should display the customer email address", () => {
      renderWithOrder();

      expect(
        screen.getByText("shiva@example.com")
      ).toBeInTheDocument();
    });

    it("should use default customer name when missing", () => {
      renderWithOrder({
        ...sampleOrder,
        customer: {
          phone: "9876543210",
          email: "shiva@example.com",
        },
      });

      const customerRows = document.querySelectorAll(
        ".confirmation-info-row"
      );

      expect(customerRows[0]).toHaveTextContent("Not provided");
    });

    it("should use default phone number when missing", () => {
      renderWithOrder({
        ...sampleOrder,
        customer: {
          fullName: "Shiva Kumar",
          email: "shiva@example.com",
        },
      });

      const customerRows = document.querySelectorAll(
        ".confirmation-info-row"
      );

      expect(customerRows[1]).toHaveTextContent("Not provided");
    });

    it("should use default email address when missing", () => {
      renderWithOrder({
        ...sampleOrder,
        customer: {
          fullName: "Shiva Kumar",
          phone: "9876543210",
        },
      });

      const customerRows = document.querySelectorAll(
        ".confirmation-info-row"
      );

      expect(customerRows[2]).toHaveTextContent("Not provided");
    });

    it("should handle missing customer information", () => {
      renderWithOrder({
        ...sampleOrder,
        customer: undefined,
      });

      const customerRows = document.querySelectorAll(
        ".confirmation-info-row"
      );

      expect(customerRows).toHaveLength(3);

      customerRows.forEach((row) => {
        expect(row).toHaveTextContent("Not provided");
      });
    });

    it("should render the customer information card", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(".confirmation-info-card")
      ).toBeInTheDocument();
    });

    it("should render three customer information rows", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelectorAll(".confirmation-info-row")
      ).toHaveLength(3);
    });
  });

  // --------------------------------------------------
  // DELIVERY ADDRESS
  // --------------------------------------------------

  describe("Delivery Address", () => {
    it("should display the delivery address", () => {
      renderWithOrder();

      expect(getAddressParagraph()).toBeInTheDocument();
    });

    it("should display the city and state", () => {
      renderWithOrder();

      expect(
        screen.getByText((content, element) => {
          return (
            element.tagName === "P" &&
            element.textContent.includes("Hyderabad, Telangana")
          );
        })
      ).toBeInTheDocument();
    });

    it("should display the pincode", () => {
      renderWithOrder();

      expect(
        screen.getByText((content, element) => {
          return (
            element.tagName === "P" &&
            element.textContent.includes("500001")
          );
        })
      ).toBeInTheDocument();
    });

    it("should display the landmark", () => {
      renderWithOrder();

      expect(
        screen.getByText("Near City Mall")
      ).toBeInTheDocument();
    });

    it("should display the delivery instructions", () => {
      renderWithOrder();

      expect(
        screen.getByText("Please call before delivery.")
      ).toBeInTheDocument();
    });

    it("should use a default address when address is missing", () => {
      renderWithOrder({
        ...sampleOrder,
        deliveryAddress: {},
      });

      expect(
        screen.getByText("Address not available")
      ).toBeInTheDocument();
    });

    it("should handle missing delivery address object", () => {
      renderWithOrder({
        ...sampleOrder,
        deliveryAddress: undefined,
      });

      expect(
        screen.getByText("Address not available")
      ).toBeInTheDocument();
    });

    it("should not render landmark when landmark is missing", () => {
      renderWithOrder({
        ...sampleOrder,
        deliveryAddress: {
          address: "123 Main Road",
          city: "Hyderabad",
          state: "Telangana",
          pincode: "500001",
        },
      });

      expect(
        screen.queryByText(/Landmark:/i)
      ).not.toBeInTheDocument();
    });

    it("should not render delivery instructions when instructions are missing", () => {
      renderWithOrder({
        ...sampleOrder,
        instructions: "",
      });

      expect(
        screen.queryByText("Delivery Instructions")
      ).not.toBeInTheDocument();
    });

    it("should render the address block", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(".confirmation-address-block")
      ).toBeInTheDocument();
    });

    it("should render the delivery information heading", () => {
      renderWithOrder();

      expect(
        screen.getByRole("heading", {
          name: "Delivery Information",
        })
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // DELIVERY AND PAYMENT DETAILS
  // --------------------------------------------------

  describe("Delivery and Payment Details", () => {
    it("should display the delivery option", () => {
      renderWithOrder();

      expect(
        screen.getByText("Express Delivery")
      ).toBeInTheDocument();
    });

    it("should display the payment method", () => {
      renderWithOrder();

      expect(
        screen.getByText("Cash on Delivery")
      ).toBeInTheDocument();
    });

    it("should use default delivery option when missing", () => {
      renderWithOrder({
        ...sampleOrder,
        deliveryOption: undefined,
      });

      expect(
        screen.getByText("Standard Delivery")
      ).toBeInTheDocument();
    });

    it("should use default payment method when missing", () => {
      renderWithOrder({
        ...sampleOrder,
        paymentMethod: undefined,
      });

      expect(
        screen.getByText("Not specified")
      ).toBeInTheDocument();
    });

    it("should render the delivery icon", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(
          ".confirmation-extra-icon .bi-truck"
        )
      ).toBeInTheDocument();
    });

    it("should render the payment icon", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(
          ".confirmation-extra-icon .bi-credit-card"
        )
      ).toBeInTheDocument();
    });

    it("should render two extra information cards", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelectorAll(".confirmation-extra-card")
      ).toHaveLength(2);
    });

    it("should render the extra information grid", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(".confirmation-extra-grid")
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // CONFIRMATION MESSAGE
  // --------------------------------------------------

  describe("Confirmation Message", () => {
    it("should display the frontend demonstration message", () => {
      renderWithOrder();

      expect(
        screen.getByText(/This is a frontend demonstration/i)
      ).toBeInTheDocument();
    });

    it("should explain that no real payment was processed", () => {
      renderWithOrder();

      expect(
        screen.getByText(
          /No real payment or delivery booking has been processed/i
        )
      ).toBeInTheDocument();
    });

    it("should explain that order details are saved in the browser", () => {
      renderWithOrder();

      expect(
        screen.getByText(
          /Your order details are saved in this browser/i
        )
      ).toBeInTheDocument();
    });

    it("should render the information icon", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(
          ".confirmation-message .bi-info-circle"
        )
      ).toBeInTheDocument();
    });

    it("should render the confirmation message container", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(".confirmation-message")
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // ACTION BUTTONS
  // --------------------------------------------------

  describe("Action Buttons", () => {
    it("should render the Print Receipt button", () => {
      renderWithOrder();

      expect(
        screen.getByRole("button", {
          name: /Print Receipt/i,
        })
      ).toBeInTheDocument();
    });

    it("should call window.print when Print Receipt is clicked", () => {
      renderWithOrder();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Print Receipt/i,
        })
      );

      expect(mockPrint).toHaveBeenCalledTimes(1);
    });

    it("should render the printer icon", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(
          ".confirmation-print-btn .bi-printer"
        )
      ).toBeInTheDocument();
    });

    it("should render the View My Orders link", () => {
      renderWithOrder();

      expect(
        screen.getByRole("link", {
          name: /View My Orders/i,
        })
      ).toHaveAttribute("href", "/orders");
    });

    it("should render the Continue Shopping link", () => {
      renderWithOrder();

      expect(
        screen.getByRole("link", {
          name: /Continue Shopping/i,
        })
      ).toHaveAttribute("href", "/products");
    });

    it("should render the orders icon", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(
          ".confirmation-primary-btn .bi-box-seam"
        )
      ).toBeInTheDocument();
    });

    it("should render the no-print class on the actions section", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector(
          ".confirmation-actions.no-print"
        )
      ).toBeInTheDocument();
    });

    it("should render three action controls", () => {
      const { container } = renderWithOrder();

      const actions = container.querySelector(
        ".confirmation-actions"
      );

      expect(
        actions.querySelectorAll("button, a")
      ).toHaveLength(3);
    });
  });

  // --------------------------------------------------
  // DATE FORMATTING
  // --------------------------------------------------

  describe("Date Formatting", () => {
    it("should display Not available when order date is missing", () => {
      renderWithOrder({
        ...sampleOrder,
        orderDate: undefined,
        createdAt: undefined,
      });

      expect(
        screen.getByText("Not available")
      ).toBeInTheDocument();
    });

    it("should display Not available for an invalid date", () => {
      renderWithOrder({
        ...sampleOrder,
        orderDate: "invalid-date",
      });

      expect(
        screen.getByText("Not available")
      ).toBeInTheDocument();
    });

    it("should format a valid date using Indian date format", () => {
      const dateValue = "2026-01-15T12:00:00.000Z";

      renderWithOrder({
        ...sampleOrder,
        orderDate: dateValue,
      });

      expect(
        screen.getByText(
          dateFormatter.format(new Date(dateValue))
        )
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // PRICE FORMATTING
  // --------------------------------------------------

  describe("Price Formatting", () => {
    it("should format prices using Indian Rupees", () => {
      renderWithOrder();

      expect(
        screen.getByText(/Unit Price:\s*₹75,000/)
      ).toBeInTheDocument();
    });

    it("should format zero values correctly", () => {
      renderWithOrder({
        ...sampleOrder,
        items: [
          {
            id: 1,
            name: "Test Laptop",
            price: 0,
            quantity: 1,
          },
        ],
        subtotal: 0,
        discount: 0,
        deliveryCharge: 0,
        total: 0,
      });

      expect(
        screen.getAllByText(currencyFormatter.format(0)).length
      ).toBeGreaterThan(0);
    });

    it("should handle invalid numeric product prices as zero", () => {
      renderWithOrder({
        ...sampleOrder,
        items: [
          {
            id: 1,
            name: "Test Laptop",
            price: "invalid",
            quantity: 1,
          },
        ],
      });

      expect(
        screen.getByText(/Unit Price:\s*₹0/)
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // CSS STRUCTURE
  // --------------------------------------------------

  describe("CSS Classes and Structure", () => {
    it("should apply the confirmation page class", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector("main.confirmation-page")
      ).toHaveClass("confirmation-page");
    });

    it("should apply the Bootstrap container class", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelector("main.confirmation-page")
      ).toHaveClass("container");
    });

    it("should render all three main confirmation sections", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelectorAll(".confirmation-section")
      ).toHaveLength(3);
    });

    it("should render section heading icons", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelectorAll(".confirmation-section-icon")
      ).toHaveLength(3);
    });

    it("should render section heading containers", () => {
      const { container } = renderWithOrder();

      expect(
        container.querySelectorAll(".confirmation-section-heading")
      ).toHaveLength(3);
    });
  });

  // --------------------------------------------------
  // SEMANTIC HTML AND ACCESSIBILITY
  // --------------------------------------------------

  describe("Accessibility", () => {
    it("should use a main landmark", () => {
      renderWithOrder();

      expect(screen.getByRole("main")).toBeInTheDocument();
    });

    it("should use a primary heading for the success message", () => {
      renderWithOrder();

      expect(
        screen.getByRole("heading", {
          level: 1,
          name: "Thank You for Your Order!",
        })
      ).toBeInTheDocument();
    });

    it("should use level two headings for confirmation sections", () => {
      renderWithOrder();

      expect(
        screen.getByRole("heading", {
          level: 2,
          name: "Order Items",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          level: 2,
          name: "Payment Summary",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          level: 2,
          name: "Delivery Information",
        })
      ).toBeInTheDocument();
    });

    it("should provide meaningful alt text for product images", () => {
      renderWithOrder();

      expect(
        screen.getByAltText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();

      expect(
        screen.getByAltText("HP Pavilion 15")
      ).toBeInTheDocument();
    });

    it("should render navigation controls as links", () => {
      renderWithOrder();

      expect(
        screen.getByRole("link", {
          name: /View My Orders/i,
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("link", {
          name: /Continue Shopping/i,
        })
      ).toBeInTheDocument();
    });

    it("should render Print Receipt as a button", () => {
      renderWithOrder();

      expect(
        screen.getByRole("button", {
          name: /Print Receipt/i,
        })
      ).toHaveAttribute("type", "button");
    });
  });
});
