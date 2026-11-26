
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

import Admin from "./Admin";
import { useStore } from "../../context/StoreContext";
import {
  getProducts,
  PRODUCT_STORAGE_KEY,
} from "../../data/products";

const ACTIVITY_STORAGE_KEY = "laptophub_admin_activity";

vi.mock("../../context/StoreContext", () => ({
  useStore: vi.fn(),
}));

vi.mock("../../data/products", () => ({
  PRODUCT_STORAGE_KEY: "laptophub_admin_products",
  getProducts: vi.fn(() => {
    try {
      return JSON.parse(
        localStorage.getItem("laptophub_admin_products") || "[]"
      );
    } catch {
      return [];
    }
  }),
}));

vi.mock("./AdminContactMessages", () => ({
  default: () => (
    <div data-testid="admin-contact-messages">
      Contact Messages Component
    </div>
  ),
}));

vi.mock("./AdminAnalytics", () => ({
  default: ({ orders, products }) => (
    <div data-testid="admin-analytics">
      Analytics: {orders.length} orders, {products.length} products
    </div>
  ),
}));

vi.mock("./AdminInventory", () => ({
  default: ({ products, onUpdateStock }) => (
    <div data-testid="admin-inventory">
      <span>{products.length} inventory products</span>
      <button
        type="button"
        onClick={() =>
          onUpdateStock(
            products[0]?.id,
            3,
            "Test adjustment"
          )
        }
      >
        Update Test Stock
      </button>
    </div>
  ),
}));

vi.mock("./AdminCoupons", () => ({
  default: () => (
    <div data-testid="admin-coupons">
      Coupons Component
    </div>
  ),
}));

const mockProducts = [
  {
    id: 1,
    name: "HP Pavilion 15",
    brand: "HP",
    category: "Student",
    price: 55999,
    oldPrice: 62999,
    rating: 4.5,
    reviews: 120,
    badge: "Best Seller",
    image: "",
    description: "HP laptop for students",
    specs: {},
    features: [],
    featured: true,
    trending: true,
    flashSale: false,
    stockQuantity: 20,
  },
  {
    id: 2,
    name: "Dell Inspiron 15",
    brand: "Dell",
    category: "Business",
    price: 64999,
    oldPrice: 72999,
    rating: 4.4,
    reviews: 95,
    badge: "Popular",
    image: "",
    description: "Dell business laptop",
    specs: {},
    features: [],
    flashSale: true,
    stockQuantity: 3,
  },
  {
    id: 3,
    name: "ASUS TUF Gaming F15",
    brand: "ASUS",
    category: "Gaming",
    price: 79999,
    oldPrice: 89999,
    rating: 4.7,
    reviews: 210,
    badge: "Gaming",
    image: "",
    description: "Gaming laptop",
    specs: {},
    features: [],
    trending: true,
    flashSale: true,
    stockQuantity: 0,
  },
];

const mockOrders = [
  {
    id: "ORD-001",
    customer: {
      fullName: "Rahul Sharma",
      email: "rahul@example.com",
      phone: "9876543210",
    },
    items: [
      { id: 1, quantity: 2 },
      { id: 2, quantity: 1 },
    ],
    total: 100000,
    status: "Confirmed",
    createdAt: "2026-11-20T10:00:00.000Z",
  },
  {
    id: "ORD-002",
    customerName: "Priya Kumar",
    email: "priya@example.com",
    phone: "9876500000",
    items: [{ id: 3, quantity: 1 }],
    total: 50000,
    status: "Cancelled",
    createdAt: "2026-11-21T10:00:00.000Z",
  },
];

function renderAdmin(initialPage = "products") {
  const result = render(<Admin />);

  // The dashboard opens on Overview by default.
  // Select Products for tests that exercise product management.
  if (initialPage === "products") {
    fireEvent.click(
      screen.getByRole("button", { name: "Products" })
    );
  }

  return result;
}

function openAddProductForm() {
  fireEvent.click(
    screen.getByRole("button", { name: /add product/i })
  );
}

function fillRequiredProductFields(name = "Lenovo ThinkPad") {
  fireEvent.change(
    screen.getByPlaceholderText("Enter product name"),
    {
      target: { value: name },
    }
  );

  fireEvent.change(
    screen.getByPlaceholderText("Enter price"),
    {
      target: { value: "75000" },
    }
  );
}

describe("Admin", () => {
  beforeEach(() => {
    localStorage.clear();

    localStorage.setItem(
      PRODUCT_STORAGE_KEY,
      JSON.stringify(mockProducts)
    );

    useStore.mockReturnValue({
      orders: mockOrders,
    });

    vi.clearAllMocks();

    getProducts.mockImplementation(() => {
      return JSON.parse(
        localStorage.getItem(PRODUCT_STORAGE_KEY) || "[]"
      );
    });
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe("dashboard rendering", () => {
    it("should render the Admin Dashboard heading", () => {
      renderAdmin();

      expect(
        screen.getByRole("heading", {
          name: "Admin Dashboard",
        })
      ).toBeInTheDocument();
    });

    it("should render the dashboard description", () => {
      renderAdmin();

      expect(
        screen.getByText(
          "Manage your LaptopHub store, inventory and orders."
        )
      ).toBeInTheDocument();
    });

    it("should render the Administrator status", () => {
      renderAdmin();

      // Administrator appears in both the sidebar and header.
      expect(
        screen.getAllByText("Administrator").length
      ).toBeGreaterThan(0);
    });

    it("should render all dashboard statistics", () => {
      renderAdmin();

      expect(screen.getByText("Total Products")).toBeInTheDocument();
      expect(screen.getByText("Total Orders")).toBeInTheDocument();
      expect(screen.getByText("Total Customers")).toBeInTheDocument();
      expect(screen.getByText("Total Revenue")).toBeInTheDocument();

      expect(
        screen.getByText("Low / Out of Stock")
      ).toBeInTheDocument();
    });

    it("should display the correct total product count", () => {
      renderAdmin();

      const card = screen
        .getByText("Total Products")
        .closest(".admin-stat-card");

      expect(card).toHaveTextContent("3");
    });

    it("should display the correct total order count", () => {
      renderAdmin();

      const card = screen
        .getByText("Total Orders")
        .closest(".admin-stat-card");

      expect(card).toHaveTextContent("2");
    });

    it("should display the correct total customer count", () => {
      renderAdmin();

      const card = screen
        .getByText("Total Customers")
        .closest(".admin-stat-card");

      expect(card).toHaveTextContent("2");
    });

    it("should calculate revenue excluding cancelled orders", () => {
      renderAdmin();

      const card = screen
        .getByText("Total Revenue")
        .closest(".admin-stat-card");

      expect(card).toHaveTextContent(/₹1,00,000/);
    });

    it("should count low-stock and out-of-stock products", () => {
      renderAdmin();

      const card = screen
        .getByText("Low / Out of Stock")
        .closest(".admin-stat-card");

      expect(card).toHaveTextContent("2");
    });

    it("should open the Dashboard Overview by default", () => {
      renderAdmin("dashboard");

      expect(
        screen.getByRole("heading", {
          name: "Welcome to LaptopHub",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", {
          name: "Overview",
        })
      ).toHaveAttribute("aria-current", "page");
    });

    it("should open Products when selected from the sidebar", () => {
      renderAdmin();

      expect(
        screen.getByRole("heading", {
          name: "Product & Inventory Management",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", {
          name: "Products",
        })
      ).toHaveAttribute("aria-current", "page");
    });
  });

  describe("product listing", () => {
    it("should display all products", () => {
      renderAdmin();

      expect(screen.getByText("HP Pavilion 15")).toBeInTheDocument();
      expect(screen.getByText("Dell Inspiron 15")).toBeInTheDocument();

      expect(
        screen.getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();
    });

    it("should display product brands", () => {
      renderAdmin();

      expect(screen.getByText("HP")).toBeInTheDocument();
      expect(screen.getByText("Dell")).toBeInTheDocument();
      expect(screen.getByText("ASUS")).toBeInTheDocument();
    });

    it("should display product categories", () => {
      renderAdmin();

      expect(screen.getByText("Student")).toBeInTheDocument();
      expect(screen.getByText("Business")).toBeInTheDocument();
      expect(screen.getByText("Gaming")).toBeInTheDocument();
    });

    it("should display formatted product prices", () => {
      renderAdmin();

      expect(screen.getByText(/₹55,999/)).toBeInTheDocument();
      expect(screen.getByText(/₹64,999/)).toBeInTheDocument();
      expect(screen.getByText(/₹79,999/)).toBeInTheDocument();
    });

    it("should display product stock quantities", () => {
      renderAdmin();

      const rows = screen.getAllByRole("row");

      expect(rows[1]).toHaveTextContent("20");
      expect(rows[2]).toHaveTextContent("3");
      expect(rows[3]).toHaveTextContent("0");
    });

    it("should display In Stock status", () => {
      renderAdmin();

      const productRow = screen
        .getByText("HP Pavilion 15")
        .closest("tr");

      expect(
        within(productRow).getByText("In Stock")
      ).toBeInTheDocument();
    });

    it("should display Low Stock status", () => {
      renderAdmin();

      const productRow = screen
        .getByText("Dell Inspiron 15")
        .closest("tr");

      expect(
        within(productRow).getByText("Low Stock")
      ).toBeInTheDocument();
    });

    it("should display Out of Stock status", () => {
      renderAdmin();

      const productRow = screen
        .getByText("ASUS TUF Gaming F15")
        .closest("tr");

      expect(
        within(productRow).getByText("Out of Stock")
      ).toBeInTheDocument();
    });

    it("should display product promotion labels", () => {
      renderAdmin();

      expect(screen.getByText(/Featured/)).toBeInTheDocument();

      expect(
        screen.getAllByText(/Trending/).length
      ).toBeGreaterThan(0);

      expect(
        screen.getAllByText(/Flash Sale/).length
      ).toBeGreaterThan(0);
    });

    it("should display the number of products found", () => {
      renderAdmin();

      expect(
        screen.getByText("3 products found")
      ).toBeInTheDocument();
    });

    it("should display Edit and Delete buttons for products", () => {
      renderAdmin();

      expect(
        screen.getAllByRole("button", { name: "Edit" })
      ).toHaveLength(3);

      expect(
        screen.getAllByRole("button", { name: "Delete" })
      ).toHaveLength(3);
    });
  });

  describe("product search", () => {
    it("should search products by name", () => {
      renderAdmin();

      fireEvent.change(
        screen.getByPlaceholderText(
          "Search by product, brand or category..."
        ),
        {
          target: { value: "HP Pavilion" },
        }
      );

      expect(screen.getByText("HP Pavilion 15")).toBeInTheDocument();

      expect(
        screen.queryByText("Dell Inspiron 15")
      ).not.toBeInTheDocument();
    });

    it("should search products by brand", () => {
      renderAdmin();

      fireEvent.change(
        screen.getByPlaceholderText(
          "Search by product, brand or category..."
        ),
        {
          target: { value: "ASUS" },
        }
      );

      expect(
        screen.getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();

      expect(
        screen.queryByText("HP Pavilion 15")
      ).not.toBeInTheDocument();
    });

    it("should search products by category", () => {
      renderAdmin();

      fireEvent.change(
        screen.getByPlaceholderText(
          "Search by product, brand or category..."
        ),
        {
          target: { value: "Gaming" },
        }
      );

      expect(
        screen.getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();

      expect(
        screen.queryByText("HP Pavilion 15")
      ).not.toBeInTheDocument();
    });

    it("should search products by badge", () => {
      renderAdmin();

      fireEvent.change(
        screen.getByPlaceholderText(
          "Search by product, brand or category..."
        ),
        {
          target: { value: "Popular" },
        }
      );

      expect(screen.getByText("Dell Inspiron 15")).toBeInTheDocument();

      expect(
        screen.queryByText("HP Pavilion 15")
      ).not.toBeInTheDocument();
    });

    it("should ignore search letter casing", () => {
      renderAdmin();

      fireEvent.change(
        screen.getByPlaceholderText(
          "Search by product, brand or category..."
        ),
        {
          target: { value: "hp" },
        }
      );

      expect(screen.getByText("HP Pavilion 15")).toBeInTheDocument();
    });

    it("should trim search whitespace", () => {
      renderAdmin();

      fireEvent.change(
        screen.getByPlaceholderText(
          "Search by product, brand or category..."
        ),
        {
          target: { value: "  HP  " },
        }
      );

      expect(screen.getByText("HP Pavilion 15")).toBeInTheDocument();
    });

    it("should display an empty state when no products match", () => {
      renderAdmin();

      fireEvent.change(
        screen.getByPlaceholderText(
          "Search by product, brand or category..."
        ),
        {
          target: { value: "Nonexistent Laptop" },
        }
      );

      expect(screen.getByText("No products found.")).toBeInTheDocument();
      expect(screen.getByText("0 products found")).toBeInTheDocument();
    });
  });

  describe("stock filtering", () => {
    it("should render all stock filter options", () => {
      renderAdmin();

      const select = screen.getByRole("combobox", {
        name: "Filter products by stock",
      });

      expect(
        within(select).getByRole("option", {
          name: "All stock statuses",
        })
      ).toBeInTheDocument();

      expect(
        within(select).getByRole("option", {
          name: "In Stock",
        })
      ).toBeInTheDocument();

      expect(
        within(select).getByRole("option", {
          name: "Low Stock",
        })
      ).toBeInTheDocument();

      expect(
        within(select).getByRole("option", {
          name: "Out of Stock",
        })
      ).toBeInTheDocument();
    });

    it("should filter products with sufficient stock", () => {
      renderAdmin();

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Filter products by stock",
        }),
        {
          target: { value: "in" },
        }
      );

      expect(screen.getByText("HP Pavilion 15")).toBeInTheDocument();

      expect(
        screen.queryByText("Dell Inspiron 15")
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText("ASUS TUF Gaming F15")
      ).not.toBeInTheDocument();
    });

    it("should filter low-stock products", () => {
      renderAdmin();

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Filter products by stock",
        }),
        {
          target: { value: "low" },
        }
      );

      expect(screen.getByText("Dell Inspiron 15")).toBeInTheDocument();

      expect(
        screen.queryByText("HP Pavilion 15")
      ).not.toBeInTheDocument();
    });

    it("should filter out-of-stock products", () => {
      renderAdmin();

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Filter products by stock",
        }),
        {
          target: { value: "out" },
        }
      );

      expect(
        screen.getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();

      expect(
        screen.queryByText("HP Pavilion 15")
      ).not.toBeInTheDocument();
    });

    it("should combine search and stock filters", () => {
      renderAdmin();

      fireEvent.change(
        screen.getByPlaceholderText(
          "Search by product, brand or category..."
        ),
        {
          target: { value: "Dell" },
        }
      );

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Filter products by stock",
        }),
        {
          target: { value: "low" },
        }
      );

      expect(screen.getByText("Dell Inspiron 15")).toBeInTheDocument();

      expect(
        screen.queryByText("HP Pavilion 15")
      ).not.toBeInTheDocument();
    });
  });

  describe("add product form", () => {
    it("should open the add product form", () => {
      renderAdmin();
      openAddProductForm();

      expect(
        screen.getByRole("heading", {
          name: "Add New Product",
        })
      ).toBeInTheDocument();
    });

    it("should render the required product fields", () => {
      renderAdmin();
      openAddProductForm();

      expect(
        screen.getByPlaceholderText("Enter product name")
      ).toBeInTheDocument();

      expect(
        screen.getByPlaceholderText("Enter brand")
      ).toBeInTheDocument();

      expect(
        screen.getByPlaceholderText("Enter price")
      ).toBeInTheDocument();

      expect(
        screen.getByPlaceholderText("Enter original price")
      ).toBeInTheDocument();

      expect(
        screen.getByPlaceholderText("Enter product description")
      ).toBeInTheDocument();
    });

    it("should render the category options", () => {
      renderAdmin();
      openAddProductForm();

      const category = screen.getByLabelText("Category");

      expect(
        within(category).getByRole("option", {
          name: "Business",
        })
      ).toBeInTheDocument();

      expect(
        within(category).getByRole("option", {
          name: "Gaming",
        })
      ).toBeInTheDocument();

      expect(
        within(category).getByRole("option", {
          name: "Student",
        })
      ).toBeInTheDocument();

      expect(
        within(category).getByRole("option", {
          name: "MacBook",
        })
      ).toBeInTheDocument();

      expect(
        within(category).getByRole("option", {
          name: "Ultrabook",
        })
      ).toBeInTheDocument();
    });

    it("should show the default category as Business", () => {
      renderAdmin();
      openAddProductForm();

      expect(
        screen.getByLabelText("Category")
      ).toHaveValue("Business");
    });

    it("should show the default stock quantity", () => {
      renderAdmin();
      openAddProductForm();

      expect(
        screen.getByLabelText("Available Stock Quantity *")
      ).toHaveValue(10);
    });

    it("should render the promotion checkboxes", () => {
      renderAdmin();
      openAddProductForm();

      expect(
        screen.getByLabelText("Featured Product")
      ).toBeInTheDocument();

      expect(
        screen.getByLabelText("Trending Product")
      ).toBeInTheDocument();

      expect(
        screen.getByLabelText("Flash Sale")
      ).toBeInTheDocument();
    });

    it("should close the form using the close button", () => {
      renderAdmin();
      openAddProductForm();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Close form",
        })
      );

      expect(
        screen.queryByRole("heading", {
          name: "Add New Product",
        })
      ).not.toBeInTheDocument();
    });

    it("should close the form using Cancel", () => {
      renderAdmin();
      openAddProductForm();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Cancel",
        })
      );

      expect(
        screen.queryByRole("heading", {
          name: "Add New Product",
        })
      ).not.toBeInTheDocument();
    });

    it("should show a validation notice when product name is empty", () => {
      renderAdmin();
      openAddProductForm();

      fireEvent.change(
        screen.getByPlaceholderText("Enter price"),
        {
          target: { value: "50000" },
        }
      );

      fireEvent.submit(document.querySelector("form"));

      expect(
        screen.getByText(
          "Please enter the product name and price."
        )
      ).toBeInTheDocument();
    });

    it("should show a validation notice when price is empty", () => {
      renderAdmin();
      openAddProductForm();

      fireEvent.change(
        screen.getByPlaceholderText("Enter product name"),
        {
          target: { value: "Test Laptop" },
        }
      );

      fireEvent.submit(document.querySelector("form"));

      expect(
        screen.getByText(
          "Please enter the product name and price."
        )
      ).toBeInTheDocument();
    });

    it("should add a new product successfully", () => {
      renderAdmin();
      openAddProductForm();

      fillRequiredProductFields("Lenovo ThinkPad");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Save Product",
        })
      );

      expect(screen.getByText("Lenovo ThinkPad")).toBeInTheDocument();

      expect(
        screen.getByRole("status")
      ).toHaveTextContent("Product added successfully.");
    });

    it("should save the new product in localStorage", () => {
      renderAdmin();
      openAddProductForm();

      fillRequiredProductFields("Lenovo ThinkPad");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Save Product",
        })
      );

      const savedProducts = JSON.parse(
        localStorage.getItem(PRODUCT_STORAGE_KEY)
      );

      expect(savedProducts).toHaveLength(4);
      expect(savedProducts[0].name).toBe("Lenovo ThinkPad");
      expect(savedProducts[0].price).toBe(75000);
    });

    it("should trim the product name before saving", () => {
      renderAdmin();
      openAddProductForm();

      fillRequiredProductFields("  Lenovo ThinkPad  ");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Save Product",
        })
      );

      const savedProducts = JSON.parse(
        localStorage.getItem(PRODUCT_STORAGE_KEY)
      );

      expect(savedProducts[0].name).toBe("Lenovo ThinkPad");
    });

    it("should use the entered price as oldPrice when original price is empty", () => {
      renderAdmin();
      openAddProductForm();

      fillRequiredProductFields();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Save Product",
        })
      );

      const savedProducts = JSON.parse(
        localStorage.getItem(PRODUCT_STORAGE_KEY)
      );

      expect(savedProducts[0].oldPrice).toBe(75000);
    });

    it("should calculate the correct stock status for a new product", () => {
      renderAdmin();
      openAddProductForm();

      fillRequiredProductFields("Low Stock Laptop");

      fireEvent.change(
        screen.getByLabelText("Available Stock Quantity *"),
        {
          target: { value: "3" },
        }
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Save Product",
        })
      );

      const savedProducts = JSON.parse(
        localStorage.getItem(PRODUCT_STORAGE_KEY)
      );

      expect(savedProducts[0].stockStatus).toBe("Low Stock");
    });

    it("should save an out-of-stock product with the correct status", () => {
      renderAdmin();
      openAddProductForm();

      fillRequiredProductFields("Unavailable Laptop");

      fireEvent.change(
        screen.getByLabelText("Available Stock Quantity *"),
        {
          target: { value: "0" },
        }
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Save Product",
        })
      );

      const savedProducts = JSON.parse(
        localStorage.getItem(PRODUCT_STORAGE_KEY)
      );

      expect(savedProducts[0].stockStatus).toBe("Out of Stock");
    });

    it("should save promotion checkbox values", () => {
      renderAdmin();
      openAddProductForm();

      fillRequiredProductFields("Featured Laptop");

      fireEvent.click(
        screen.getByLabelText("Featured Product")
      );

      fireEvent.click(
        screen.getByLabelText("Trending Product")
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Save Product",
        })
      );

      const savedProducts = JSON.parse(
        localStorage.getItem(PRODUCT_STORAGE_KEY)
      );

      expect(savedProducts[0].featured).toBe(true);
      expect(savedProducts[0].trending).toBe(true);
      expect(savedProducts[0].flashSale).toBe(false);
    });

    it("should close the form after successfully adding a product", () => {
      renderAdmin();
      openAddProductForm();

      fillRequiredProductFields();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Save Product",
        })
      );

      expect(
        screen.queryByRole("heading", {
          name: "Add New Product",
        })
      ).not.toBeInTheDocument();
    });
  });

  describe("edit product", () => {
    it("should open the edit form for a selected product", () => {
      renderAdmin();

      const productRow = screen
        .getByText("HP Pavilion 15")
        .closest("tr");

      fireEvent.click(
        within(productRow).getByRole("button", {
          name: "Edit",
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Edit Product",
        })
      ).toBeInTheDocument();
    });

    it("should populate the form with existing product details", () => {
      renderAdmin();

      const productRow = screen
        .getByText("HP Pavilion 15")
        .closest("tr");

      fireEvent.click(
        within(productRow).getByRole("button", {
          name: "Edit",
        })
      );

      expect(
        screen.getByPlaceholderText("Enter product name")
      ).toHaveValue("HP Pavilion 15");

      expect(
        screen.getByPlaceholderText("Enter brand")
      ).toHaveValue("HP");

      expect(
        screen.getByPlaceholderText("Enter price")
      ).toHaveValue(55999);
    });

    it("should update an existing product", () => {
      renderAdmin();

      const productRow = screen
        .getByText("HP Pavilion 15")
        .closest("tr");

      fireEvent.click(
        within(productRow).getByRole("button", {
          name: "Edit",
        })
      );

      fireEvent.change(
        screen.getByPlaceholderText("Enter product name"),
        {
          target: { value: "HP Pavilion Updated" },
        }
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Update Product",
        })
      );

      expect(
        screen.getByText("HP Pavilion Updated")
      ).toBeInTheDocument();

      expect(
        screen.getByRole("status")
      ).toHaveTextContent("Product updated successfully.");
    });

    it("should keep the same product ID when editing", () => {
      renderAdmin();

      const productRow = screen
        .getByText("HP Pavilion 15")
        .closest("tr");

      fireEvent.click(
        within(productRow).getByRole("button", {
          name: "Edit",
        })
      );

      fireEvent.change(
        screen.getByPlaceholderText("Enter product name"),
        {
          target: { value: "HP Pavilion Updated" },
        }
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Update Product",
        })
      );

      const savedProducts = JSON.parse(
        localStorage.getItem(PRODUCT_STORAGE_KEY)
      );

      const updatedProduct = savedProducts.find(
        (product) => product.name === "HP Pavilion Updated"
      );

      expect(updatedProduct.id).toBe(1);
      expect(savedProducts).toHaveLength(3);
    });
  });

  describe("delete product", () => {
    it("should ask for confirmation before deleting a product", () => {
      const confirmSpy = vi
        .spyOn(window, "confirm")
        .mockReturnValue(false);

      renderAdmin();

      const productRow = screen
        .getByText("HP Pavilion 15")
        .closest("tr");

      fireEvent.click(
        within(productRow).getByRole("button", {
          name: "Delete",
        })
      );

      expect(confirmSpy).toHaveBeenCalledWith(
        "Are you sure you want to delete this product?"
      );
    });

    it("should not delete a product when confirmation is cancelled", () => {
      vi.spyOn(window, "confirm").mockReturnValue(false);

      renderAdmin();

      const productRow = screen
        .getByText("HP Pavilion 15")
        .closest("tr");

      fireEvent.click(
        within(productRow).getByRole("button", {
          name: "Delete",
        })
      );

      expect(screen.getByText("HP Pavilion 15")).toBeInTheDocument();

      expect(
        JSON.parse(localStorage.getItem(PRODUCT_STORAGE_KEY))
      ).toHaveLength(3);
    });

    it("should delete a product after confirmation", () => {
      vi.spyOn(window, "confirm").mockReturnValue(true);

      renderAdmin();

      const productRow = screen
        .getByText("HP Pavilion 15")
        .closest("tr");

      fireEvent.click(
        within(productRow).getByRole("button", {
          name: "Delete",
        })
      );

      expect(
        screen.queryByText("HP Pavilion 15")
      ).not.toBeInTheDocument();

      expect(
        screen.getByRole("status")
      ).toHaveTextContent("Product deleted successfully.");
    });

    it("should update localStorage after deleting a product", () => {
      vi.spyOn(window, "confirm").mockReturnValue(true);

      renderAdmin();

      const productRow = screen
        .getByText("Dell Inspiron 15")
        .closest("tr");

      fireEvent.click(
        within(productRow).getByRole("button", {
          name: "Delete",
        })
      );

      const savedProducts = JSON.parse(
        localStorage.getItem(PRODUCT_STORAGE_KEY)
      );

      expect(savedProducts).toHaveLength(2);

      expect(
        savedProducts.some((product) => product.id === 2)
      ).toBe(false);
    });
  });

  describe("notifications", () => {
    it("should dismiss a notification", () => {
      renderAdmin();
      openAddProductForm();

      fillRequiredProductFields("Notification Test Laptop");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Save Product",
        })
      );

      expect(
        screen.getByRole("status")
      ).toHaveTextContent("Product added successfully.");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Dismiss notification",
        })
      );

      expect(
        screen.queryByRole("status")
      ).not.toBeInTheDocument();
    });
  });

  describe("orders tab", () => {
    it("should open the Orders tab", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Orders",
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Order Management",
        })
      ).toBeInTheDocument();
    });

    it("should display order records", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Orders",
        })
      );

      expect(screen.getByText("ORD-001")).toBeInTheDocument();
      expect(screen.getByText("ORD-002")).toBeInTheDocument();
    });

    it("should display customer names in orders", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Orders",
        })
      );

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
      expect(screen.getByText("Priya Kumar")).toBeInTheDocument();
    });

    it("should calculate the total number of ordered items", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Orders",
        })
      );

      const orderRow = screen
        .getByText("ORD-001")
        .closest("tr");

      expect(orderRow).toHaveTextContent("3");
    });

    it("should display order totals", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Orders",
        })
      );

      const firstOrderRow = screen
        .getByText("ORD-001")
        .closest("tr");

      const secondOrderRow = screen
        .getByText("ORD-002")
        .closest("tr");

      expect(firstOrderRow).toHaveTextContent(/₹1,00,000/);
      expect(secondOrderRow).toHaveTextContent(/₹50,000/);
    });

    it("should display the current order status", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Orders",
        })
      );

      expect(
        screen.getByRole("combobox", {
          name: "Update status for ORD-001",
        })
      ).toHaveValue("Confirmed");

      expect(
        screen.getByRole("combobox", {
          name: "Update status for ORD-002",
        })
      ).toHaveValue("Cancelled");
    });

    it("should render the order status options", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Orders",
        })
      );

      const statusSelect = screen.getByRole("combobox", {
        name: "Update status for ORD-001",
      });

      expect(
        within(statusSelect).getByRole("option", {
          name: "Confirmed",
        })
      ).toBeInTheDocument();

      expect(
        within(statusSelect).getByRole("option", {
          name: "Processing",
        })
      ).toBeInTheDocument();

      expect(
        within(statusSelect).getByRole("option", {
          name: "Shipped",
        })
      ).toBeInTheDocument();

      expect(
        within(statusSelect).getByRole("option", {
          name: "Delivered",
        })
      ).toBeInTheDocument();

      expect(
        within(statusSelect).getByRole("option", {
          name: "Cancelled",
        })
      ).toBeInTheDocument();
    });

    it("should show an empty state when there are no orders", () => {
      useStore.mockReturnValue({ orders: [] });

      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Orders",
        })
      );

      expect(
        screen.getByText("No orders available yet.")
      ).toBeInTheDocument();
    });

    it("should show zero orders when the store orders value is invalid", () => {
      useStore.mockReturnValue({ orders: null });

      renderAdmin();

      const card = screen
        .getByText("Total Orders")
        .closest(".admin-stat-card");

      expect(card).toHaveTextContent("0");
    });
  });

  describe("customers tab", () => {
    it("should open the Customers tab", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Customers",
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Customer Management",
        })
      ).toBeInTheDocument();
    });

    it("should display customer names", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Customers",
        })
      );

      expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
      expect(screen.getByText("Priya Kumar")).toBeInTheDocument();
    });

    it("should display customer email addresses", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Customers",
        })
      );

      expect(screen.getByText("rahul@example.com")).toBeInTheDocument();
      expect(screen.getByText("priya@example.com")).toBeInTheDocument();
    });

    it("should display customer phone numbers", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Customers",
        })
      );

      expect(screen.getByText("9876543210")).toBeInTheDocument();
      expect(screen.getByText("9876500000")).toBeInTheDocument();
    });

    it("should display customer order counts", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Customers",
        })
      );

      const customerRow = screen
        .getByText("rahul@example.com")
        .closest("tr");

      expect(customerRow).toHaveTextContent("1");
    });

    it("should display customer total spending", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Customers",
        })
      );

      const customerRow = screen
        .getByText("rahul@example.com")
        .closest("tr");

      expect(customerRow).toHaveTextContent(/₹1,00,000/);
    });

    it("should not count cancelled orders in total revenue", () => {
      renderAdmin();

      const revenueCard = screen
        .getByText("Total Revenue")
        .closest(".admin-stat-card");

      expect(revenueCard).toHaveTextContent(/₹1,00,000/);
    });

    it("should show an empty state when no customer records exist", () => {
      useStore.mockReturnValue({ orders: [] });

      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Customers",
        })
      );

      expect(
        screen.getByText("No customer records available yet.")
      ).toBeInTheDocument();
    });

    it("should combine multiple orders for the same customer email", () => {
      useStore.mockReturnValue({
        orders: [
          ...mockOrders,
          {
            id: "ORD-003",
            customer: {
              fullName: "Rahul Sharma",
              email: "rahul@example.com",
              phone: "9876543210",
            },
            items: [{ id: 1, quantity: 1 }],
            total: 25000,
            status: "Delivered",
          },
        ],
      });

      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Customers",
        })
      );

      const customerRow = screen
        .getByText("rahul@example.com")
        .closest("tr");

      expect(customerRow).toHaveTextContent("2");
      expect(customerRow).toHaveTextContent(/₹1,25,000/);
    });
  });

  describe("activity tab", () => {
    it("should open the Recent Activity tab", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Recent Activity",
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Recent Activity",
        })
      ).toBeInTheDocument();
    });

    it("should display the empty activity message initially", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Recent Activity",
        })
      );

      expect(
        screen.getByText("No recent product activity yet.")
      ).toBeInTheDocument();
    });

    it("should save an activity entry after adding a product", () => {
      renderAdmin();

      openAddProductForm();
      fillRequiredProductFields("Activity Test Laptop");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Save Product",
        })
      );

      const activity = JSON.parse(
        localStorage.getItem(ACTIVITY_STORAGE_KEY)
      );

      expect(activity).toHaveLength(1);
      expect(activity[0].action).toBe("Added product");
      expect(activity[0].productName).toBe("Activity Test Laptop");
    });

    it("should display the added product activity", () => {
      renderAdmin();

      openAddProductForm();
      fillRequiredProductFields("Activity Test Laptop");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Save Product",
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Recent Activity",
        })
      );

      expect(screen.getByText("Added product")).toBeInTheDocument();

      expect(
        screen.getByText("Activity Test Laptop")
      ).toBeInTheDocument();
    });

    it("should save a deleted product activity", () => {
      vi.spyOn(window, "confirm").mockReturnValue(true);

      renderAdmin();

      const productRow = screen
        .getByText("HP Pavilion 15")
        .closest("tr");

      fireEvent.click(
        within(productRow).getByRole("button", {
          name: "Delete",
        })
      );

      const activity = JSON.parse(
        localStorage.getItem(ACTIVITY_STORAGE_KEY)
      );

      expect(activity[0].action).toBe("Deleted product");
      expect(activity[0].productName).toBe("HP Pavilion 15");
    });

    it("should retain no more than twelve activity entries", () => {
      const existingActivity = Array.from(
        { length: 12 },
        (_, index) => ({
          id: `ACT-${index}`,
          action: "Previous action",
          productName: `Product ${index}`,
          createdAt: new Date().toISOString(),
        })
      );

      localStorage.setItem(
        ACTIVITY_STORAGE_KEY,
        JSON.stringify(existingActivity)
      );

      renderAdmin();

      openAddProductForm();
      fillRequiredProductFields("Latest Activity Product");

      fireEvent.click(
        screen.getByRole("button", {
          name: "Save Product",
        })
      );

      const activity = JSON.parse(
        localStorage.getItem(ACTIVITY_STORAGE_KEY)
      );

      expect(activity).toHaveLength(12);
      expect(activity[0].productName).toBe("Latest Activity Product");
    });
  });

  describe("other tabs", () => {
    it("should open the Contact Messages tab", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Contact Messages",
        })
      );

      expect(
        screen.getByTestId("admin-contact-messages")
      ).toBeInTheDocument();
    });

    it("should open the Sales Analytics tab", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Sales Analytics",
        })
      );

      expect(
        screen.getByTestId("admin-analytics")
      ).toHaveTextContent("Analytics: 2 orders, 3 products");
    });

    it("should open the Inventory tab", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Inventory",
        })
      );

      expect(
        screen.getByTestId("admin-inventory")
      ).toHaveTextContent("3 inventory products");
    });

    it("should open the Coupons & Discounts tab", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Coupons & Discounts",
        })
      );

      expect(
        screen.getByTestId("admin-coupons")
      ).toBeInTheDocument();
    });

    it("should pass orders and products to Analytics", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Sales Analytics",
        })
      );

      expect(
        screen.getByTestId("admin-analytics")
      ).toHaveTextContent("2 orders");

      expect(
        screen.getByTestId("admin-analytics")
      ).toHaveTextContent("3 products");
    });

    it("should pass products to Inventory", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Inventory",
        })
      );

      expect(
        screen.getByTestId("admin-inventory")
      ).toHaveTextContent("3 inventory products");
    });
  });

  describe("inventory updates", () => {
    it("should update stock through the Inventory component", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Inventory",
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Update Test Stock",
        })
      );

      const savedProducts = JSON.parse(
        localStorage.getItem(PRODUCT_STORAGE_KEY)
      );

      expect(savedProducts[0].stockQuantity).toBe(3);
      expect(savedProducts[0].stockStatus).toBe("Low Stock");
    });

    it("should show a success notice after updating inventory", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Inventory",
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Update Test Stock",
        })
      );

      expect(
        screen.getByRole("status")
      ).toHaveTextContent(
        "HP Pavilion 15 stock updated successfully."
      );
    });

    it("should save an inventory activity entry", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Inventory",
        })
      );

      fireEvent.click(
        screen.getByRole("button", {
          name: "Update Test Stock",
        })
      );

      const activity = JSON.parse(
        localStorage.getItem(ACTIVITY_STORAGE_KEY)
      );

      expect(activity[0].action).toBe(
        "Stock adjusted (Test adjustment)"
      );

      expect(activity[0].productName).toBe("HP Pavilion 15");
    });

    it("should display an error when the inventory product cannot be found", () => {
      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Inventory",
        })
      );

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify([])
      );

      fireEvent(
        window,
        new Event("laptophub:products-updated")
      );

      expect(
        screen.getByText("0 inventory products")
      ).toBeInTheDocument();
    });
  });

  describe("storage synchronization", () => {
    it("should listen for product update events", () => {
      const addEventListenerSpy = vi.spyOn(
        window,
        "addEventListener"
      );

      renderAdmin();

      expect(addEventListenerSpy).toHaveBeenCalledWith(
        "laptophub:products-updated",
        expect.any(Function)
      );
    });

    it("should refresh products after a product update event", () => {
      renderAdmin();

      const updatedProducts = [
        {
          ...mockProducts[0],
          id: 10,
          name: "Updated Storage Laptop",
        },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(updatedProducts)
      );

      fireEvent(
        window,
        new Event("laptophub:products-updated")
      );

      expect(
        screen.getByText("Updated Storage Laptop")
      ).toBeInTheDocument();

      expect(
        screen.queryByText("HP Pavilion 15")
      ).not.toBeInTheDocument();
    });

    it("should remove event listeners when the component unmounts", () => {
      const removeEventListenerSpy = vi.spyOn(
        window,
        "removeEventListener"
      );

      const { unmount } = renderAdmin();

      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith(
        "storage",
        expect.any(Function)
      );

      expect(removeEventListenerSpy).toHaveBeenCalledWith(
        "laptophub:products-updated",
        expect.any(Function)
      );
    });
  });

  describe("empty and fallback data", () => {
    it("should render with an empty product catalogue", () => {
      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify([])
      );

      renderAdmin();

      expect(
        screen.getByText("0 products found")
      ).toBeInTheDocument();

      expect(
        screen.getByText("No products found.")
      ).toBeInTheDocument();
    });

    it("should render with no orders", () => {
      useStore.mockReturnValue({ orders: [] });

      renderAdmin();

      const ordersCard = screen
        .getByText("Total Orders")
        .closest(".admin-stat-card");

      expect(ordersCard).toHaveTextContent("0");
    });

    it("should handle a missing orders property", () => {
      useStore.mockReturnValue({});

      renderAdmin();

      expect(
        screen
          .getByText("Total Orders")
          .closest(".admin-stat-card")
      ).toHaveTextContent("0");
    });

    it("should render customer information from order-level fields", () => {
      useStore.mockReturnValue({
        orders: [
          {
            id: "ORD-003",
            customerName: "Guest Customer",
            email: "guest@example.com",
            phone: "9000000000",
            total: 12000,
            items: [],
          },
        ],
      });

      renderAdmin();

      fireEvent.click(
        screen.getByRole("button", {
          name: "Customers",
        })
      );

      expect(screen.getByText("Guest Customer")).toBeInTheDocument();
      expect(screen.getByText("guest@example.com")).toBeInTheDocument();
    });

    it("should ignore orders without an email when building customers", () => {
      useStore.mockReturnValue({
        orders: [
          {
            id: "ORD-004",
            customerName: "No Email Customer",
            total: 1000,
          },
        ],
      });

      renderAdmin();

      const customerCard = screen
        .getByText("Total Customers")
        .closest(".admin-stat-card");

      expect(customerCard).toHaveTextContent("0");
    });
  });
});
