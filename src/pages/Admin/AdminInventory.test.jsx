
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  within,
  cleanup,
} from "@testing-library/react";

import AdminInventory from "./AdminInventory";

const THRESHOLD_KEY = "laptophub_inventory_low_stock_threshold";
const HISTORY_KEY = "laptophub_inventory_adjustments";

const products = [
  {
    id: 1,
    name: "ASUS TUF Gaming F15",
    brand: "ASUS",
    category: "Gaming",
    price: 75000,
    stockQuantity: 20,
  },
  {
    id: 2,
    name: "HP Pavilion 15",
    brand: "HP",
    category: "Student",
    price: 60000,
    stockQuantity: 4,
  },
  {
    id: 3,
    name: "Dell Inspiron 15",
    brand: "Dell",
    category: "Business",
    price: 50000,
    stockQuantity: 0,
  },
];

const renderInventory = (props = {}) =>
  render(
    <AdminInventory
      products={products}
      onUpdateStock={vi.fn()}
      {...props}
    />
  );

const getThresholdInput = () =>
  screen.getByRole("spinbutton", {
    name: /low stock threshold/i,
  });

const getStockInput = () =>
  document.querySelector(".ai-stock-input");

const getProductRow = (name) => {
  const product = screen.getByText(name);
  return product.closest("tr");
};

const getBrandSelect = () =>
  screen.getAllByRole("combobox")[0];

const getStatusSelect = () =>
  screen.getAllByRole("combobox")[1];

const openStockEditor = (productName) => {
  const row = getProductRow(productName);

  fireEvent.click(
    within(row).getByRole("button", {
      name: /update stock/i,
    })
  );

  return row;
};

const saveStock = (row) => {
  fireEvent.click(
    within(row).getByRole("button", {
      name: /^save$/i,
    })
  );
};

const submitThreshold = () => {
  fireEvent.submit(
    document.querySelector(".ai-threshold")
  );
};

describe("AdminInventory", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  // ==================================================
  // RENDERING
  // ==================================================

  describe("Rendering", () => {
    it("renders the inventory section", () => {
      renderInventory();

      expect(
        screen.getByRole("heading", {
          name: /inventory & stock management/i,
        })
      ).toBeInTheDocument();
    });

    it("renders the inventory description", () => {
      renderInventory();

      expect(
        screen.getByText(
          /monitor stock levels, adjust quantities and review inventory value/i
        )
      ).toBeInTheDocument();
    });

    it("renders all summary labels", () => {
        renderInventory();

        const summary = document.querySelector(".ai-summary-grid");

        expect(within(summary).getByText("Products")).toBeInTheDocument();
        expect(within(summary).getByText("Total units")).toBeInTheDocument();
        expect(within(summary).getByText("Low stock")).toBeInTheDocument();
        expect(within(summary).getByText("Out of stock")).toBeInTheDocument();
        expect(within(summary).getByText("Inventory value")).toBeInTheDocument();
    });

    it("renders all products", () => {
      renderInventory();

      expect(screen.getByText("ASUS TUF Gaming F15")).toBeInTheDocument();
      expect(screen.getByText("HP Pavilion 15")).toBeInTheDocument();
      expect(screen.getByText("Dell Inspiron 15")).toBeInTheDocument();
    });

    it("renders all table headings", () => {
      renderInventory();

      const headings = [
        "Product",
        "Brand",
        "Price",
        "Stock",
        "Status",
        "Stock value",
        "Action",
      ];

      headings.forEach((heading) => {
        expect(
          screen.getByRole("columnheader", {
            name: heading,
          })
        ).toBeInTheDocument();
      });
    });

    it("renders the threshold settings", () => {
      renderInventory();

      expect(
        screen.getByRole("heading", {
          name: /low-stock alert threshold/i,
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", {
          name: /save threshold/i,
        })
      ).toBeInTheDocument();
    });

    it("renders the search input", () => {
      renderInventory();

      expect(
        screen.getByPlaceholderText(
          /search product, brand or category/i
        )
      ).toBeInTheDocument();
    });

    it("renders brand and status filters", () => {
      renderInventory();

      expect(getBrandSelect()).toBeInTheDocument();
      expect(getStatusSelect()).toBeInTheDocument();
    });

    it("renders the stock adjustment history section", () => {
      renderInventory();

      expect(
        screen.getByRole("heading", {
          name: /recent stock adjustments/i,
        })
      ).toBeInTheDocument();

      expect(
        screen.getByText(/no stock adjustments recorded yet/i)
      ).toBeInTheDocument();
    });

    it("renders the local storage footnote", () => {
      renderInventory();

      expect(
        screen.getByText(
          /stored in this browser's local storage/i
        )
      ).toBeInTheDocument();
    });

    it("renders the empty state when products are empty", () => {
      renderInventory({
        products: [],
      });

      expect(
        screen.getByText("No products found.")
      ).toBeInTheDocument();
    });
  });

  // ==================================================
  // SUMMARY
  // ==================================================

  describe("Inventory summary", () => {
    it("displays the total product count", () => {
      renderInventory();

      const summary = document.querySelector(
        ".ai-summary-grid"
      );

      expect(summary).toHaveTextContent("3");
    });

    it("calculates total stock units", () => {
      renderInventory();

      const summary = document.querySelector(
        ".ai-summary-grid"
      );

      expect(summary).toHaveTextContent("24");
    });

    it("calculates inventory value", () => {
      renderInventory();

      const summary = document.querySelector(
        ".ai-summary-grid"
      );

      expect(summary).toHaveTextContent("₹17,40,000");
    });

    it("calculates low-stock products", () => {
      localStorage.setItem(THRESHOLD_KEY, "5");

      renderInventory();

      const summary = document.querySelector(
        ".ai-summary-grid"
      );

      expect(summary.children[2]).toHaveTextContent("1");
    });

    it("calculates out-of-stock products", () => {
      renderInventory();

      const summary = document.querySelector(
        ".ai-summary-grid"
      );

      expect(summary.children[3]).toHaveTextContent("1");
    });

    it("marks zero-stock products as out of stock", () => {
      renderInventory();

      const row = getProductRow("Dell Inspiron 15");

      expect(
        within(row).getByText("Out of stock")
      ).toHaveClass("out");
    });

    it("marks products below the threshold as low stock", () => {
      localStorage.setItem(THRESHOLD_KEY, "5");

      renderInventory();

      const row = getProductRow("HP Pavilion 15");

      expect(
        within(row).getByText("Low stock")
      ).toBeInTheDocument();
    });

    it("marks products above the threshold as in stock", () => {
      localStorage.setItem(THRESHOLD_KEY, "5");

      renderInventory();

      const row = getProductRow("ASUS TUF Gaming F15");

      expect(
        within(row).getByText("In stock")
      ).toBeInTheDocument();
    });

    it("uses 10 as default stock when stockQuantity is missing", () => {
      renderInventory({
        products: [
          {
            id: 10,
            name: "Lenovo ThinkPad",
            brand: "Lenovo",
            price: 40000,
          },
        ],
      });

      const row = getProductRow("Lenovo ThinkPad");

      expect(row).toHaveTextContent("10");
    });

    it("uses 10 when stock quantity is negative", () => {
      renderInventory({
        products: [
          {
            id: 11,
            name: "Invalid Laptop",
            brand: "Test",
            price: 10000,
            stockQuantity: -5,
          },
        ],
      });

      const row = getProductRow("Invalid Laptop");

      expect(row).toHaveTextContent("10");
    });

    it("rounds decimal stock quantities down", () => {
      renderInventory({
        products: [
          {
            id: 12,
            name: "Decimal Laptop",
            brand: "Test",
            price: 10000,
            stockQuantity: 8.9,
          },
        ],
      });

      const row = getProductRow("Decimal Laptop");

      expect(row).toHaveTextContent("8");
    });
  });

  // ==================================================
  // THRESHOLD
  // ==================================================

  describe("Low-stock threshold", () => {
    it("loads a valid threshold from local storage", () => {
      localStorage.setItem(THRESHOLD_KEY, "8");

      renderInventory();

      expect(getThresholdInput()).toHaveValue(8);
    });

    it("uses zero when no threshold is saved", () => {
      renderInventory();

      // Number(null) is 0 in the supplied component.
      expect(getThresholdInput()).toHaveValue(0);
    });

    it("saves a valid threshold", () => {
      renderInventory();

      fireEvent.change(getThresholdInput(), {
        target: { value: "7" },
      });

      submitThreshold();

      expect(
        localStorage.getItem(THRESHOLD_KEY)
      ).toBe("7");

      expect(screen.getByRole("status")).toHaveTextContent(
        "Low-stock threshold saved."
      );
    });

    it("rejects a negative threshold", () => {
      renderInventory();

      fireEvent.change(getThresholdInput(), {
        target: { value: "-1" },
      });

      submitThreshold();

      expect(screen.getByRole("status")).toHaveTextContent(
        "Enter a whole number between 0 and 100000."
      );

      expect(
        localStorage.getItem(THRESHOLD_KEY)
      ).toBeNull();
    });

    it("rejects a decimal threshold", () => {
      renderInventory();

      fireEvent.change(getThresholdInput(), {
        target: { value: "2.5" },
      });

      submitThreshold();

      expect(screen.getByRole("status")).toHaveTextContent(
        "Enter a whole number between 0 and 100000."
      );
    });

    it("rejects a threshold above 100000", () => {
      renderInventory();

      fireEvent.change(getThresholdInput(), {
        target: { value: "100001" },
      });

      submitThreshold();

      expect(screen.getByRole("status")).toHaveTextContent(
        "Enter a whole number between 0 and 100000."
      );
    });

    it("accepts zero as a threshold", () => {
      renderInventory();

      fireEvent.change(getThresholdInput(), {
        target: { value: "0" },
      });

      submitThreshold();

      expect(
        localStorage.getItem(THRESHOLD_KEY)
      ).toBe("0");

      expect(screen.getByRole("status")).toHaveTextContent(
        "Low-stock threshold saved."
      );
    });

    it("accepts the maximum threshold", () => {
      renderInventory();

      fireEvent.change(getThresholdInput(), {
        target: { value: "100000" },
      });

      submitThreshold();

      expect(
        localStorage.getItem(THRESHOLD_KEY)
      ).toBe("100000");
    });

    it("shows an error when threshold storage fails", () => {
      renderInventory();

      vi.spyOn(
        Storage.prototype,
        "setItem"
      ).mockImplementation(() => {
        throw new Error("Storage unavailable");
      });

      fireEvent.change(getThresholdInput(), {
        target: { value: "8" },
      });

      submitThreshold();

      expect(screen.getByRole("status")).toHaveTextContent(
        "Could not save threshold."
      );
    });

    it("updates product statuses after saving a threshold", () => {
      renderInventory();

      fireEvent.change(getThresholdInput(), {
        target: { value: "5" },
      });

      submitThreshold();

      const row = getProductRow("HP Pavilion 15");

      expect(
        within(row).getByText("Low stock")
      ).toBeInTheDocument();
    });
  });

  // ==================================================
  // SEARCH
  // ==================================================

  describe("Search", () => {
    const searchProducts = (value) => {
      fireEvent.change(
        screen.getByPlaceholderText(
          /search product, brand or category/i
        ),
        {
          target: { value },
        }
      );
    };

    it("searches by product name", () => {
      renderInventory();

      searchProducts("ASUS");

      expect(
        screen.getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();

      expect(
        screen.queryByText("HP Pavilion 15")
      ).not.toBeInTheDocument();
    });

    it("searches by brand", () => {
      renderInventory();

      searchProducts("HP");

      expect(
        screen.getByText("HP Pavilion 15")
      ).toBeInTheDocument();

      expect(
        screen.queryByText("ASUS TUF Gaming F15")
      ).not.toBeInTheDocument();
    });

    it("searches by category", () => {
      renderInventory();

      searchProducts("Business");

      expect(
        screen.getByText("Dell Inspiron 15")
      ).toBeInTheDocument();
    });

    it("searches without case sensitivity", () => {
      renderInventory();

      searchProducts("asus");

      expect(
        screen.getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();
    });

    it("ignores surrounding spaces", () => {
      renderInventory();

      searchProducts("  ASUS  ");

      expect(
        screen.getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();
    });

    it("shows empty state for unmatched search", () => {
      renderInventory();

      searchProducts("Unknown Laptop");

      expect(
        screen.getByText("No products found.")
      ).toBeInTheDocument();
    });
  });

  // ==================================================
  // FILTERS
  // ==================================================

  describe("Filters", () => {
    it("renders all available brands", () => {
      renderInventory();

      expect(
        within(getBrandSelect()).getByRole("option", {
          name: "ASUS",
        })
      ).toBeInTheDocument();

      expect(
        within(getBrandSelect()).getByRole("option", {
          name: "Dell",
        })
      ).toBeInTheDocument();

      expect(
        within(getBrandSelect()).getByRole("option", {
          name: "HP",
        })
      ).toBeInTheDocument();
    });

    it("filters by brand", () => {
      renderInventory();

      fireEvent.change(getBrandSelect(), {
        target: { value: "ASUS" },
      });

      expect(
        screen.getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();

      expect(
        screen.queryByText("HP Pavilion 15")
      ).not.toBeInTheDocument();
    });

    it("filters in-stock products", () => {
      localStorage.setItem(THRESHOLD_KEY, "5");

      renderInventory();

      fireEvent.change(getStatusSelect(), {
        target: { value: "in" },
      });

      expect(
        screen.getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();

      expect(
        screen.queryByText("Dell Inspiron 15")
      ).not.toBeInTheDocument();
    });

    it("filters low-stock products", () => {
      localStorage.setItem(THRESHOLD_KEY, "5");

      renderInventory();

      fireEvent.change(getStatusSelect(), {
        target: { value: "low" },
      });

      expect(
        screen.getByText("HP Pavilion 15")
      ).toBeInTheDocument();

      expect(
        screen.queryByText("ASUS TUF Gaming F15")
      ).not.toBeInTheDocument();
    });

    it("filters out-of-stock products", () => {
      renderInventory();

      fireEvent.change(getStatusSelect(), {
        target: { value: "out" },
      });

      expect(
        screen.getByText("Dell Inspiron 15")
      ).toBeInTheDocument();

      expect(
        screen.queryByText("ASUS TUF Gaming F15")
      ).not.toBeInTheDocument();
    });

    it("combines brand and status filters", () => {
      localStorage.setItem(THRESHOLD_KEY, "5");

      renderInventory();

      fireEvent.change(getBrandSelect(), {
        target: { value: "HP" },
      });

      fireEvent.change(getStatusSelect(), {
        target: { value: "low" },
      });

      expect(
        screen.getByText("HP Pavilion 15")
      ).toBeInTheDocument();

      expect(
        screen.queryByText("ASUS TUF Gaming F15")
      ).not.toBeInTheDocument();
    });

    it("shows empty state when filters have no matches", () => {
      renderInventory();

      fireEvent.change(getBrandSelect(), {
        target: { value: "ASUS" },
      });

      fireEvent.change(getStatusSelect(), {
        target: { value: "out" },
      });

      expect(
        screen.getByText("No products found.")
      ).toBeInTheDocument();
    });
  });

  // ==================================================
  // STOCK EDITING
  // ==================================================

  describe("Stock editing", () => {
    it("renders an Update stock button for every product", () => {
      renderInventory();

      expect(
        screen.getAllByRole("button", {
          name: /update stock/i,
        })
      ).toHaveLength(3);
    });

    it("opens the stock editor", () => {
      renderInventory();

      openStockEditor("ASUS TUF Gaming F15");

      expect(getStockInput()).toBeInTheDocument();
      expect(getStockInput()).toHaveValue(20);
    });

    it("loads the selected product quantity", () => {
      renderInventory();

      openStockEditor("HP Pavilion 15");

      expect(getStockInput()).toHaveValue(4);
    });

    it("shows the default adjustment reason", () => {
      renderInventory();

      openStockEditor("ASUS TUF Gaming F15");

      expect(
        screen.getByRole("textbox", {
          name: /adjustment reason/i,
        })
      ).toHaveValue("Stock count correction");
    });

    it("allows changing stock quantity", () => {
      renderInventory();

      openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "35" },
      });

      expect(getStockInput()).toHaveValue(35);
    });

    it("allows changing the adjustment reason", () => {
      renderInventory();

      openStockEditor("ASUS TUF Gaming F15");

      const reason = screen.getByRole("textbox", {
        name: /adjustment reason/i,
      });

      fireEvent.change(reason, {
        target: {
          value: "Physical stock verification",
        },
      });

      expect(reason).toHaveValue(
        "Physical stock verification"
      );
    });

    it("cancels stock editing", () => {
      renderInventory();

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.click(
        within(row).getByRole("button", {
          name: /cancel/i,
        })
      );

      expect(getStockInput()).toBeNull();

      expect(
        within(row).getByRole("button", {
          name: /update stock/i,
        })
      ).toBeInTheDocument();
    });

    it("calls onUpdateStock with the new quantity", () => {
      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "35" },
      });

      saveStock(row);

      expect(onUpdateStock).toHaveBeenCalledWith(
        1,
        35,
        "Stock count correction"
      );
    });

    it("uses the custom adjustment reason", () => {
      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "30" },
      });

      fireEvent.change(
        screen.getByRole("textbox", {
          name: /adjustment reason/i,
        }),
        {
          target: {
            value: "Manual stock verification",
          },
        }
      );

      saveStock(row);

      expect(onUpdateStock).toHaveBeenCalledWith(
        1,
        30,
        "Manual stock verification"
      );
    });

    it("uses a fallback reason when the reason is blank", () => {
      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "30" },
      });

      fireEvent.change(
        screen.getByRole("textbox", {
          name: /adjustment reason/i,
        }),
        {
          target: { value: "   " },
        }
      );

      saveStock(row);

      expect(onUpdateStock).toHaveBeenCalledWith(
        1,
        30,
        "Manual stock update"
      );
    });

    it("does not call the callback when stock is unchanged", () => {
      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const row = openStockEditor("ASUS TUF Gaming F15");

      saveStock(row);

      expect(onUpdateStock).not.toHaveBeenCalled();
      expect(getStockInput()).toBeNull();
    });

    it("rejects negative stock", () => {
      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "-1" },
      });

      saveStock(row);

      expect(onUpdateStock).not.toHaveBeenCalled();

      expect(screen.getByRole("status")).toHaveTextContent(
        "Stock must be a whole number between 0 and 1,000,000."
      );
    });

    it("rejects decimal stock", () => {
      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "10.5" },
      });

      saveStock(row);

      expect(onUpdateStock).not.toHaveBeenCalled();

      expect(screen.getByRole("status")).toHaveTextContent(
        "Stock must be a whole number between 0 and 1,000,000."
      );
    });

    it("rejects stock greater than one million", () => {
      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "1000001" },
      });

      saveStock(row);

      expect(onUpdateStock).not.toHaveBeenCalled();

      expect(screen.getByRole("status")).toHaveTextContent(
        "Stock must be a whole number between 0 and 1,000,000."
      );
    });

    it("accepts zero stock", () => {
      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "0" },
      });

      saveStock(row);

      expect(onUpdateStock).toHaveBeenCalledWith(
        1,
        0,
        "Stock count correction"
      );
    });

    it("accepts one million stock", () => {
      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "1000000" },
      });

      saveStock(row);

      expect(onUpdateStock).toHaveBeenCalledWith(
        1,
        1000000,
        "Stock count correction"
      );
    });

    it("shows an error when the callback is unavailable", () => {
      render(
        <AdminInventory
          products={products}
          onUpdateStock={undefined}
        />
      );

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "25" },
      });

      saveStock(row);

      expect(screen.getByRole("status")).toHaveTextContent(
        "Stock update is unavailable."
      );
    });
  });

  // ==================================================
  // HISTORY
  // ==================================================

  describe("Stock adjustment history", () => {
    it("saves stock adjustment history", () => {
      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "35" },
      });

      saveStock(row);

      const history = JSON.parse(
        localStorage.getItem(HISTORY_KEY)
      );

      expect(history).toHaveLength(1);

      expect(history[0]).toMatchObject({
        productId: 1,
        productName: "ASUS TUF Gaming F15",
        previousStock: 20,
        newStock: 35,
        change: 15,
        note: "Stock count correction",
      });

      expect(history[0].createdAt).toBeTruthy();
      expect(history[0].id).toMatch(/^INV-/);
    });

    it("displays the saved history entry", () => {
      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "35" },
      });

      saveStock(row);

      const historySection = document.querySelector(
        ".ai-history"
      );

      expect(
        within(historySection).getByText(
          "ASUS TUF Gaming F15"
        )
      ).toBeInTheDocument();

      expect(
        within(historySection).getByText("+15")
      ).toBeInTheDocument();
    });

    it("displays negative adjustments", () => {
      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "10" },
      });

      saveStock(row);

      const historySection = document.querySelector(
        ".ai-history"
      );

      expect(
        within(historySection).getByText("-10")
      ).toBeInTheDocument();
    });

    it("loads existing history from local storage", () => {
      localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify([
          {
            id: "INV-OLD",
            productId: 1,
            productName: "Previous Laptop",
            previousStock: 10,
            newStock: 15,
            change: 5,
            note: "Previous adjustment",
            createdAt: "2026-01-01T10:00:00.000Z",
          },
        ])
      );

      renderInventory();

      const historySection = document.querySelector(
        ".ai-history"
      );

      expect(
        within(historySection).getByText("Previous Laptop")
      ).toBeInTheDocument();

      expect(
        within(historySection).getByText("+5")
      ).toBeInTheDocument();

      expect(
        within(historySection).getByText(/previous adjustment/i)
      ).toBeInTheDocument();
    });

    it("displays only the latest ten history entries", () => {
      const history = Array.from(
        { length: 12 },
        (_, index) => ({
          id: `INV-${index}`,
          productId: index,
          productName: `History Product ${index}`,
          previousStock: 10,
          newStock: 11,
          change: 1,
          note: `Adjustment ${index}`,
          createdAt: "2026-01-01T10:00:00.000Z",
        })
      );

      localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(history)
      );

      renderInventory();

      const historySection = document.querySelector(
        ".ai-history"
      );

      expect(
        within(historySection).getByText("History Product 0")
      ).toBeInTheDocument();

      expect(
        within(historySection).getByText("History Product 9")
      ).toBeInTheDocument();

      expect(
        within(historySection).queryByText("History Product 10")
      ).not.toBeInTheDocument();

      expect(
        within(historySection).queryByText("History Product 11")
      ).not.toBeInTheDocument();
    });

    it("keeps a maximum of 50 history entries", () => {
      const oldHistory = Array.from(
        { length: 50 },
        (_, index) => ({
          id: `INV-${index}`,
          productId: index,
          productName: `Old Product ${index}`,
          previousStock: 10,
          newStock: 11,
          change: 1,
          note: "Old adjustment",
          createdAt: "2026-01-01T10:00:00.000Z",
        })
      );

      localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(oldHistory)
      );

      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "30" },
      });

      saveStock(row);

      const savedHistory = JSON.parse(
        localStorage.getItem(HISTORY_KEY)
      );

      expect(savedHistory).toHaveLength(50);

      expect(savedHistory[0].productName).toBe(
        "ASUS TUF Gaming F15"
      );
    });

    it("uses empty history when stored JSON is invalid", () => {
      localStorage.setItem(
        HISTORY_KEY,
        "{invalid json"
      );

      renderInventory();

      expect(
        screen.getByText(/no stock adjustments recorded yet/i)
      ).toBeInTheDocument();
    });

    it("shows an error when history cannot be saved", () => {
      const onUpdateStock = vi.fn();

      renderInventory({ onUpdateStock });

      const originalSetItem = Storage.prototype.setItem;

      vi.spyOn(
        Storage.prototype,
        "setItem"
      ).mockImplementation(function (key, value) {
        if (key === HISTORY_KEY) {
          throw new Error("History storage unavailable");
        }

        return originalSetItem.call(this, key, value);
      });

      const row = openStockEditor("ASUS TUF Gaming F15");

      fireEvent.change(getStockInput(), {
        target: { value: "30" },
      });

      saveStock(row);

      expect(onUpdateStock).toHaveBeenCalledWith(
        1,
        30,
        "Stock count correction"
      );

      expect(screen.getByRole("status")).toHaveTextContent(
        "Stock updated, but history could not be saved."
      );
    });
  });
});
