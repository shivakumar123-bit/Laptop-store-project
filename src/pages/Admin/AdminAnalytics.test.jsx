
import { describe, it, expect, beforeEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  within,
  cleanup,
} from "@testing-library/react";

import AdminAnalytics from "./AdminAnalytics";

const getDateDaysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(12, 0, 0, 0);
  return date.toISOString();
};

const createOrder = (overrides = {}) => ({
  id: "ORDER-001",
  status: "Confirmed",
  createdAt: getDateDaysAgo(2),
  total: 100000,
  items: [
    {
      id: 1,
      name: "ASUS TUF Gaming F15",
      category: "Gaming",
      price: 75000,
      quantity: 1,
    },
    {
      id: 2,
      name: "HP Pavilion 15",
      category: "Student",
      price: 25000,
      quantity: 1,
    },
  ],
  ...overrides,
});

const renderAnalytics = (props = {}) => {
  return render(
    <AdminAnalytics
      orders={props.orders ?? []}
      products={props.products ?? []}
    />
  );
};

// Search only inside the KPI grid to avoid duplicate labels
// appearing in the Store overview panel.
const getKpiCard = (label) => {
  const kpiGrid = document.querySelector(".aa-kpi-grid");

  const labelElement = within(kpiGrid).getByText(label);
  const card = labelElement.closest(".aa-kpi-card");

  expect(card).not.toBeNull();

  return card;
};

describe("AdminAnalytics", () => {
  beforeEach(() => {
    cleanup();
  });

  // --------------------------------------------------
  // BASIC RENDERING
  // --------------------------------------------------

  describe("Basic rendering", () => {
    it("should render the analytics section", () => {
      const { container } = renderAnalytics();

      expect(
        container.querySelector(".admin-analytics")
      ).toBeInTheDocument();
    });

    it("should display the Sales Analytics heading", () => {
      renderAnalytics();

      expect(
        screen.getByRole("heading", { name: "Sales Analytics" })
      ).toBeInTheDocument();
    });

    it("should display the analytics description", () => {
      renderAnalytics();

      expect(
        screen.getByText(
          "Understand store performance using the orders saved in LaptopHub."
        )
      ).toBeInTheDocument();
    });

    it("should display the reporting period selector", () => {
      renderAnalytics();

      expect(
        screen.getByLabelText("Reporting period")
      ).toBeInTheDocument();
    });

    it("should use the last 30 days as the default period", () => {
      renderAnalytics();

      expect(
        screen.getByLabelText("Reporting period")
      ).toHaveValue("30");
    });

    it("should display all reporting period options", () => {
      renderAnalytics();

      const select = screen.getByLabelText("Reporting period");

      expect(
        within(select).getByRole("option", {
          name: "Last 7 days",
        })
      ).toBeInTheDocument();

      expect(
        within(select).getByRole("option", {
          name: "Last 30 days",
        })
      ).toBeInTheDocument();

      expect(
        within(select).getByRole("option", {
          name: "Last 90 days",
        })
      ).toBeInTheDocument();

      expect(
        within(select).getByRole("option", {
          name: "All recorded orders",
        })
      ).toBeInTheDocument();
    });

    it("should render all four KPI cards", () => {
      renderAnalytics();

      expect(getKpiCard("Revenue")).toBeInTheDocument();
      expect(getKpiCard("Orders")).toBeInTheDocument();
      expect(
        getKpiCard("Average order value")
      ).toBeInTheDocument();
      expect(getKpiCard("Units sold")).toBeInTheDocument();
    });

    it("should render all analytics panels", () => {
      renderAnalytics();

      expect(
        screen.getByRole("heading", { name: "Revenue trend" })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          name: "Top-selling products",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          name: "Sales by category",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          name: "Store overview",
        })
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // EMPTY DATA
  // --------------------------------------------------

  describe("Empty data handling", () => {
    it("should display zero revenue when there are no orders", () => {
      renderAnalytics();

      const revenueCard = getKpiCard("Revenue");

      expect(
        within(revenueCard).getByText("₹0")
      ).toBeInTheDocument();
    });

    it("should display zero orders when the order list is empty", () => {
      renderAnalytics();

      const ordersCard = getKpiCard("Orders");

      expect(
        within(ordersCard).getByText("0")
      ).toBeInTheDocument();
    });

    it("should display zero units sold when there are no orders", () => {
      renderAnalytics();

      const unitsCard = getKpiCard("Units sold");

      expect(
        within(unitsCard).getByText("0")
      ).toBeInTheDocument();
    });

    it("should display the empty revenue chart message", () => {
      renderAnalytics();

      expect(
        screen.getByText(
          "No completed order data is available for this period."
        )
      ).toBeInTheDocument();
    });

    it("should display the empty top products message", () => {
      renderAnalytics();

      expect(
        screen.getByText(
          "Product sales will appear after orders are placed."
        )
      ).toBeInTheDocument();
    });

    it("should display the empty category message", () => {
      renderAnalytics();

      expect(
        screen.getByText(
          "Category insights need category data in order items."
        )
      ).toBeInTheDocument();
    });

    it("should display zero products in the catalogue", () => {
      renderAnalytics();

      const row = screen
        .getByText("Products in catalogue")
        .closest(".aa-summary-row");

      expect(
        within(row).getByText("0")
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // REVENUE CALCULATIONS
  // --------------------------------------------------

  describe("Revenue calculations", () => {
    it("should calculate revenue from order totals", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          total: 100000,
        }),
        createOrder({
          id: "ORDER-002",
          total: 50000,
        }),
      ];

      renderAnalytics({ orders });

      const revenueCard = getKpiCard("Revenue");

      expect(
        within(revenueCard).getByText("₹1,50,000")
      ).toBeInTheDocument();
    });

    it("should calculate revenue from items when order total is missing", () => {
      const orders = [
        createOrder({
          total: undefined,
          items: [
            {
              name: "Test Laptop",
              price: 50000,
              quantity: 2,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      const revenueCard = getKpiCard("Revenue");

      expect(
        within(revenueCard).getByText("₹1,00,000")
      ).toBeInTheDocument();
    });

    it("should calculate the average order value", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          total: 100000,
        }),
        createOrder({
          id: "ORDER-002",
          total: 50000,
        }),
      ];

      renderAnalytics({ orders });

      const averageCard = getKpiCard("Average order value");

      expect(
        within(averageCard).getByText("₹75,000")
      ).toBeInTheDocument();
    });

    it("should exclude cancelled orders from revenue", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          total: 100000,
          status: "Confirmed",
        }),
        createOrder({
          id: "ORDER-002",
          total: 50000,
          status: "Cancelled",
        }),
      ];

      renderAnalytics({ orders });

      const revenueCard = getKpiCard("Revenue");

      expect(
        within(revenueCard).getByText("₹1,00,000")
      ).toBeInTheDocument();
    });

    it("should exclude cancelled orders from the order count", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          status: "Confirmed",
        }),
        createOrder({
          id: "ORDER-002",
          status: "Cancelled",
        }),
      ];

      renderAnalytics({ orders });

      const ordersCard = getKpiCard("Orders");

      expect(
        within(ordersCard).getByText("1")
      ).toBeInTheDocument();
    });

    it("should support orderStatus when checking cancelled orders", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          orderStatus: "Cancelled",
          status: "Confirmed",
        }),
      ];

      renderAnalytics({ orders });

      const ordersCard = getKpiCard("Orders");

      expect(
        within(ordersCard).getByText("0")
      ).toBeInTheDocument();
    });

    it("should count cancelled orders across all periods", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          status: "Cancelled",
        }),
        createOrder({
          id: "ORDER-002",
          status: "Confirmed",
        }),
        createOrder({
          id: "ORDER-003",
          status: "Cancelled",
          createdAt: getDateDaysAgo(60),
        }),
      ];

      renderAnalytics({ orders });

      const row = screen
        .getByText("Cancelled orders (all time)")
        .closest(".aa-summary-row");

      expect(
        within(row).getByText("2")
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // UNITS SOLD
  // --------------------------------------------------

  describe("Units sold calculations", () => {
    it("should calculate total units sold", () => {
      const orders = [
        createOrder({
          items: [
            {
              name: "Laptop A",
              price: 50000,
              quantity: 2,
            },
            {
              name: "Laptop B",
              price: 60000,
              quantity: 3,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      const unitsCard = getKpiCard("Units sold");

      expect(
        within(unitsCard).getByText("5")
      ).toBeInTheDocument();
    });

    it("should default item quantity to one when quantity is missing", () => {
      const orders = [
        createOrder({
          items: [
            {
              name: "Laptop A",
              price: 50000,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      const unitsCard = getKpiCard("Units sold");

      expect(
        within(unitsCard).getByText("1")
      ).toBeInTheDocument();
    });

    it("should not count cancelled order items as units sold", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          status: "Confirmed",
          items: [
            {
              name: "Laptop A",
              quantity: 2,
              price: 50000,
            },
          ],
        }),
        createOrder({
          id: "ORDER-002",
          status: "Cancelled",
          items: [
            {
              name: "Laptop B",
              quantity: 5,
              price: 50000,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      const unitsCard = getKpiCard("Units sold");

      expect(
        within(unitsCard).getByText("2")
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // REPORTING PERIOD FILTER
  // --------------------------------------------------

  describe("Reporting period filter", () => {
    it("should filter orders to the last seven days", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          total: 50000,
          createdAt: getDateDaysAgo(2),
        }),
        createOrder({
          id: "ORDER-002",
          total: 75000,
          createdAt: getDateDaysAgo(10),
        }),
      ];

      renderAnalytics({ orders });

      fireEvent.change(
        screen.getByLabelText("Reporting period"),
        { target: { value: "7" } }
      );

      const revenueCard = getKpiCard("Revenue");
      const ordersCard = getKpiCard("Orders");

      expect(
        within(revenueCard).getByText("₹50,000")
      ).toBeInTheDocument();

      expect(
        within(ordersCard).getByText("1")
      ).toBeInTheDocument();
    });

    it("should filter orders to the last thirty days by default", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          total: 50000,
          createdAt: getDateDaysAgo(5),
        }),
        createOrder({
          id: "ORDER-002",
          total: 75000,
          createdAt: getDateDaysAgo(45),
        }),
      ];

      renderAnalytics({ orders });

      const revenueCard = getKpiCard("Revenue");

      expect(
        within(revenueCard).getByText("₹50,000")
      ).toBeInTheDocument();
    });

    it("should include older orders in the last ninety days", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          total: 50000,
          createdAt: getDateDaysAgo(60),
        }),
      ];

      renderAnalytics({ orders });

      fireEvent.change(
        screen.getByLabelText("Reporting period"),
        { target: { value: "90" } }
      );

      const revenueCard = getKpiCard("Revenue");

      expect(
        within(revenueCard).getByText("₹50,000")
      ).toBeInTheDocument();
    });

    it("should include all recorded orders when All recorded orders is selected", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          total: 50000,
          createdAt: getDateDaysAgo(5),
        }),
        createOrder({
          id: "ORDER-002",
          total: 75000,
          createdAt: getDateDaysAgo(150),
        }),
      ];

      renderAnalytics({ orders });

      fireEvent.change(
        screen.getByLabelText("Reporting period"),
        { target: { value: "all" } }
      );

      const revenueCard = getKpiCard("Revenue");

      expect(
        within(revenueCard).getByText("₹1,25,000")
      ).toBeInTheDocument();
    });

    it("should exclude orders with invalid dates from date-based periods", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          total: 50000,
          createdAt: "invalid-date",
        }),
      ];

      renderAnalytics({ orders });

      const revenueCard = getKpiCard("Revenue");

      expect(
        within(revenueCard).getByText("₹0")
      ).toBeInTheDocument();
    });

    it("should use the date field when createdAt is missing", () => {
      const orders = [
        createOrder({
          createdAt: undefined,
          date: getDateDaysAgo(2),
          total: 50000,
        }),
      ];

      renderAnalytics({ orders });

      const revenueCard = getKpiCard("Revenue");

      expect(
        within(revenueCard).getByText("₹50,000")
      ).toBeInTheDocument();
    });

    it("should use orderDate when createdAt and date are missing", () => {
      const orders = [
        createOrder({
          createdAt: undefined,
          date: undefined,
          orderDate: getDateDaysAgo(2),
          total: 50000,
        }),
      ];

      renderAnalytics({ orders });

      const revenueCard = getKpiCard("Revenue");

      expect(
        within(revenueCard).getByText("₹50,000")
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // REVENUE CHART
  // --------------------------------------------------

  describe("Revenue trend chart", () => {
    it("should display the revenue chart when orders exist", () => {
      renderAnalytics({
        orders: [createOrder()],
      });

      expect(
        screen.getByRole("img", {
          name: "Daily revenue bar chart",
        })
      ).toBeInTheDocument();
    });

    it("should render daily chart columns", () => {
      const { container } = renderAnalytics({
        orders: [createOrder()],
      });

      expect(
        container.querySelectorAll(".aa-chart-column").length
      ).toBe(30);
    });

    it("should render chart bars", () => {
      const { container } = renderAnalytics({
        orders: [createOrder()],
      });

      expect(
        container.querySelector(".aa-chart-bar")
      ).toBeInTheDocument();
    });

    it("should display a best sales day insight when revenue exists", () => {
      renderAnalytics({
        orders: [createOrder()],
      });

      expect(
        screen.getByText(/Best sales day in this chart:/)
      ).toBeInTheDocument();
    });

    it("should not display the best sales day insight when revenue is zero", () => {
      renderAnalytics({
        orders: [
          createOrder({
            total: 0,
            items: [],
          }),
        ],
      });

      expect(
        screen.queryByText(/Best sales day in this chart:/)
      ).not.toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // TOP-SELLING PRODUCTS
  // --------------------------------------------------

  describe("Top-selling products", () => {
    it("should display products from order items", () => {
      const orders = [
        createOrder({
          items: [
            {
              name: "ASUS TUF Gaming F15",
              price: 75000,
              quantity: 2,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      expect(
        screen.getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();
    });

    it("should rank products by quantity sold", () => {
      const orders = [
        createOrder({
          items: [
            {
              name: "Laptop A",
              price: 50000,
              quantity: 2,
            },
            {
              name: "Laptop B",
              price: 60000,
              quantity: 5,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      const laptopB = screen
        .getByText("Laptop B")
        .closest(".aa-ranking-row");

      const laptopA = screen
        .getByText("Laptop A")
        .closest(".aa-ranking-row");

      expect(laptopB).toBeInTheDocument();
      expect(laptopA).toBeInTheDocument();

      expect(
        within(laptopB).getByText("5 units")
      ).toBeInTheDocument();

      expect(
        within(laptopA).getByText("2 units")
      ).toBeInTheDocument();
    });

    it("should combine quantities for the same product", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          items: [
            {
              name: "Laptop A",
              price: 50000,
              quantity: 2,
            },
          ],
        }),
        createOrder({
          id: "ORDER-002",
          items: [
            {
              name: "Laptop A",
              price: 50000,
              quantity: 3,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      const productRow = screen
        .getByText("Laptop A")
        .closest(".aa-ranking-row");

      expect(
        within(productRow).getByText("5 units")
      ).toBeInTheDocument();
    });

    it("should support title as the product name", () => {
      const orders = [
        createOrder({
          items: [
            {
              title: "Title Based Laptop",
              price: 50000,
              quantity: 2,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      expect(
        screen.getByText("Title Based Laptop")
      ).toBeInTheDocument();
    });

    it("should support productName as the product name", () => {
      const orders = [
        createOrder({
          items: [
            {
              productName: "Product Name Laptop",
              price: 50000,
              quantity: 2,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      expect(
        screen.getByText("Product Name Laptop")
      ).toBeInTheDocument();
    });

    it("should display Unnamed product when item name is unavailable", () => {
      const orders = [
        createOrder({
          items: [
            {
              price: 50000,
              quantity: 1,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      expect(
        screen.getByText("Unnamed product")
      ).toBeInTheDocument();
    });

    it("should display no more than five top-selling products", () => {
      const items = Array.from({ length: 7 }, (_, index) => ({
        name: `Laptop ${index + 1}`,
        price: 50000,
        quantity: 7 - index,
      }));

      const { container } = renderAnalytics({
        orders: [createOrder({ items })],
      });

      expect(
        container.querySelectorAll(".aa-ranking-row")
      ).toHaveLength(5);
    });
  });

  // --------------------------------------------------
  // CATEGORY ANALYTICS
  // --------------------------------------------------

  describe("Sales by category", () => {
    it("should display categories from order items", () => {
      const orders = [
        createOrder({
          items: [
            {
              name: "Gaming Laptop",
              category: "Gaming",
              price: 75000,
              quantity: 2,
            },
            {
              name: "Student Laptop",
              category: "Student",
              price: 50000,
              quantity: 1,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      expect(screen.getByText("Gaming")).toBeInTheDocument();
      expect(screen.getByText("Student")).toBeInTheDocument();
    });

    it("should calculate category quantities", () => {
      const orders = [
        createOrder({
          items: [
            {
              name: "Gaming Laptop",
              category: "Gaming",
              price: 75000,
              quantity: 3,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      const categoryRow = screen
        .getByText("Gaming")
        .closest(".aa-category-row");

      expect(
        within(categoryRow).getByText("3 units · 100%")
      ).toBeInTheDocument();
    });

    it("should combine quantities belonging to the same category", () => {
      const orders = [
        createOrder({
          items: [
            {
              name: "Gaming Laptop A",
              category: "Gaming",
              price: 75000,
              quantity: 2,
            },
            {
              name: "Gaming Laptop B",
              category: "Gaming",
              price: 85000,
              quantity: 3,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      const categoryRow = screen
        .getByText("Gaming")
        .closest(".aa-category-row");

      expect(
        within(categoryRow).getByText("5 units · 100%")
      ).toBeInTheDocument();
    });

    it("should use Uncategorised when item category is missing", () => {
      const orders = [
        createOrder({
          items: [
            {
              name: "Laptop A",
              price: 50000,
              quantity: 2,
            },
          ],
        }),
      ];

      renderAnalytics({ orders });

      expect(
        screen.getByText("Uncategorised")
      ).toBeInTheDocument();
    });

    it("should display no more than five categories", () => {
      const items = Array.from({ length: 7 }, (_, index) => ({
        name: `Laptop ${index + 1}`,
        category: `Category ${index + 1}`,
        price: 50000,
        quantity: 7 - index,
      }));

      const { container } = renderAnalytics({
        orders: [createOrder({ items })],
      });

      expect(
        container.querySelectorAll(".aa-category-row")
      ).toHaveLength(5);
    });
  });

  // --------------------------------------------------
  // STORE OVERVIEW
  // --------------------------------------------------

  describe("Store overview", () => {
    it("should display the correct catalogue count", () => {
      const products = [
        { id: 1, name: "Laptop A" },
        { id: 2, name: "Laptop B" },
        { id: 3, name: "Laptop C" },
      ];

      renderAnalytics({ products });

      const row = screen
        .getByText("Products in catalogue")
        .closest(".aa-summary-row");

      expect(
        within(row).getByText("3")
      ).toBeInTheDocument();
    });

    it("should display the selected period order count", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          status: "Confirmed",
          createdAt: getDateDaysAgo(2),
        }),
        createOrder({
          id: "ORDER-002",
          status: "Confirmed",
          createdAt: getDateDaysAgo(5),
        }),
      ];

      renderAnalytics({ orders });

      const row = screen
        .getByText("Orders in selected period")
        .closest(".aa-summary-row");

      expect(
        within(row).getByText("2")
      ).toBeInTheDocument();
    });

    it("should display the average order value in the overview", () => {
      const orders = [
        createOrder({
          id: "ORDER-001",
          total: 100000,
        }),
        createOrder({
          id: "ORDER-002",
          total: 50000,
        }),
      ];

      renderAnalytics({ orders });

      const summaryPanel = document.querySelector(
        ".aa-summary-panel"
      );

      const row = within(summaryPanel)
        .getByText("Average order value")
        .closest(".aa-summary-row");

      expect(
        within(row).getByText("₹75,000")
      ).toBeInTheDocument();
    });

    it("should display the frontend analytics disclaimer", () => {
      renderAnalytics();

      expect(
        screen.getByText(
          /Analytics are calculated from browser-stored order data/
        )
      ).toBeInTheDocument();
    });
  });

  // --------------------------------------------------
  // DATA SAFETY
  // --------------------------------------------------

  describe("Data safety", () => {
    it("should handle an order without items", () => {
      const orders = [
        createOrder({
          items: undefined,
        }),
      ];

      expect(() => renderAnalytics({ orders })).not.toThrow();
    });

    it("should handle an empty items array", () => {
      const orders = [
        createOrder({
          items: [],
        }),
      ];

      expect(() => renderAnalytics({ orders })).not.toThrow();
    });

    it("should handle an order with no total and no items", () => {
      const orders = [
        createOrder({
          total: undefined,
          items: undefined,
        }),
      ];

      expect(() => renderAnalytics({ orders })).not.toThrow();
    });

    it("should handle an invalid order date", () => {
      const orders = [
        createOrder({
          createdAt: "not-a-valid-date",
        }),
      ];

      expect(() => renderAnalytics({ orders })).not.toThrow();
    });

    it("should handle an order with an empty object", () => {
      expect(() =>
        renderAnalytics({
          orders: [{}],
        })
      ).not.toThrow();
    });

    it("should handle missing products prop", () => {
      expect(() =>
        render(<AdminAnalytics orders={[]} />)
      ).not.toThrow();
    });

    it("should handle missing orders prop", () => {
      expect(() =>
        render(<AdminAnalytics products={[]} />)
      ).not.toThrow();
    });
  });
});
