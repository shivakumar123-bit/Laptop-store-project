
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Compare from "./Compare";

const { mockUseStore } = vi.hoisted(() => ({
  mockUseStore: vi.fn(),
}));

vi.mock("../../context/StoreContext", () => ({
  useStore: mockUseStore,
}));

const mockProducts = [
  {
    id: 1,
    name: "ASUS TUF Gaming F15",
    brand: "ASUS",
    category: "Gaming",
    price: 74999,
    rating: 4.8,
    reviews: 120,
    image: "https://example.com/asus.jpg",
    specs: {
      processor: "Intel Core i7",
      ram: "16GB",
      storage: "512GB SSD",
      display: "15.6-inch FHD",
      graphics: "NVIDIA RTX 4050",
      operatingSystem: "Windows 11",
      battery: "90Wh",
      weight: "2.2kg",
    },
  },
  {
    id: 2,
    name: "HP Pavilion 15",
    brand: "HP",
    category: "Student",
    price: 59999,
    rating: 4.5,
    reviews: 85,
    image: "https://example.com/hp.jpg",
    specs: {
      processor: "Intel Core i5",
      ram: "8GB",
      storage: "512GB SSD",
      display: "15.6-inch FHD",
      graphics: "Intel Iris Xe",
      operatingSystem: "Windows 11",
      battery: "45Wh",
      weight: "1.75kg",
    },
  },
  {
    id: 3,
    name: "Dell Inspiron 15",
    brand: "Dell",
    category: "Business",
    price: 89999,
    rating: 4.9,
    reviews: 200,
    image: "https://example.com/dell.jpg",
    specs: {
      processor: "Intel Core i9",
      ram: "32GB",
      storage: "1TB SSD",
      display: "15.6-inch OLED",
      graphics: "NVIDIA RTX 4060",
      operatingSystem: "Windows 11 Pro",
      battery: "86Wh",
      weight: "1.9kg",
    },
  },
];

function createStore(overrides = {}) {
  return {
    compare: mockProducts.slice(0, 2),
    removeFromCompare: vi.fn(),
    clearCompare: vi.fn(),
    addToCart: vi.fn(),
    ...overrides,
  };
}

function renderCompare(store = createStore()) {
  mockUseStore.mockReturnValue(store);

  return {
    store,
    ...render(
      <MemoryRouter>
        <Compare />
      </MemoryRouter>
    ),
  };
}

function getComparisonTable() {
  return screen.getByRole("table");
}

// Find a comparison row by its first heading cell.
// This avoids accessible-name matching problems caused by prices,
// badges, ratings, and review counts inside the row.
function getBodyRow(rowName) {
  const table = getComparisonTable();
  const tbody = table.querySelector("tbody");

  if (!tbody) {
    throw new Error("Could not find the comparison table body.");
  }

  const rows = Array.from(tbody.querySelectorAll("tr"));

  const matchingRow = rows.find((row) => {
    const heading = row.querySelector("th");

    return heading?.textContent.trim() === rowName;
  });

  if (!matchingRow) {
    throw new Error(`Could not find comparison row: ${rowName}`);
  }

  return within(matchingRow);
}

function getProductColumn(productName) {
  const table = getComparisonTable();

  const heading = within(table).getByRole("heading", {
    name: productName,
  });

  return heading.closest("th");
}

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Compare", () => {
  describe("Page rendering", () => {
    it("renders the Compare Laptops heading", () => {
      renderCompare();

      expect(
        screen.getByRole("heading", {
          name: "Compare Laptops",
        })
      ).toBeInTheDocument();
    });

    it("renders the page description", () => {
      renderCompare();

      expect(
        screen.getByText(
          /compare specifications, prices and ratings/i
        )
      ).toBeInTheDocument();
    });

    it("renders the comparison count", () => {
      renderCompare();

      expect(
        screen.getByText("2 / 4 Laptops")
      ).toBeInTheDocument();
    });

    it("renders the comparison eyebrow text", () => {
      renderCompare();

      expect(
        screen.getByText("MAKE THE RIGHT CHOICE")
      ).toBeInTheDocument();
    });

    it("renders the Browse More Laptops link", () => {
      renderCompare();

      expect(
        screen.getByRole("link", {
          name: /browse more laptops/i,
        })
      ).toHaveAttribute("href", "/products");
    });
  });

  describe("Empty comparison state", () => {
    it("renders the empty state when no laptops are available", () => {
      renderCompare(
        createStore({
          compare: [],
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "No Laptops to Compare",
        })
      ).toBeInTheDocument();
    });

    it("renders the empty state description", () => {
      renderCompare(
        createStore({
          compare: [],
        })
      );

      expect(
        screen.getByText(
          /add laptops to your comparison list/i
        )
      ).toBeInTheDocument();
    });

    it("renders the Explore Laptops link", () => {
      renderCompare(
        createStore({
          compare: [],
        })
      );

      expect(
        screen.getByRole("link", {
          name: /explore laptops/i,
        })
      ).toHaveAttribute("href", "/products");
    });

    it("does not render the comparison table when the list is empty", () => {
      renderCompare(
        createStore({
          compare: [],
        })
      );

      expect(
        screen.queryByRole("table")
      ).not.toBeInTheDocument();
    });

    it("does not render the Clear All button when the list is empty", () => {
      renderCompare(
        createStore({
          compare: [],
        })
      );

      expect(
        screen.queryByRole("button", {
          name: /clear all/i,
        })
      ).not.toBeInTheDocument();
    });

    it("displays zero laptops in the comparison count", () => {
      renderCompare(
        createStore({
          compare: [],
        })
      );

      expect(
        screen.getByText("0 / 4 Laptops")
      ).toBeInTheDocument();
    });
  });

  describe("Comparison toolbar", () => {
    it("renders the comparison limit information", () => {
      renderCompare();

      expect(
        screen.getByText(
          /you can compare up to 4 laptops at a time/i
        )
      ).toBeInTheDocument();
    });

    it("renders the Lowest price legend", () => {
      renderCompare();

      expect(
        screen.getByText("Lowest price")
      ).toBeInTheDocument();
    });

    it("renders the Highest rating legend", () => {
      renderCompare();

      expect(
        screen.getByText("Highest rating")
      ).toBeInTheDocument();
    });

    it("renders the Clear All button", () => {
      renderCompare();

      expect(
        screen.getByRole("button", {
          name: /clear all/i,
        })
      ).toBeInTheDocument();
    });

    it("calls clearCompare when Clear All is clicked", () => {
      const store = createStore();

      renderCompare(store);

      fireEvent.click(
        screen.getByRole("button", {
          name: /clear all/i,
        })
      );

      expect(store.clearCompare).toHaveBeenCalledTimes(1);
    });
  });

  describe("Laptop product cards", () => {
    it("renders all compared laptop names", () => {
      renderCompare();

      expect(
        screen.getByRole("heading", {
          name: "ASUS TUF Gaming F15",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          name: "HP Pavilion 15",
        })
      ).toBeInTheDocument();
    });

    it("renders the laptop images", () => {
      renderCompare();

      expect(
        screen.getByRole("img", {
          name: "ASUS TUF Gaming F15",
        })
      ).toHaveAttribute(
        "src",
        "https://example.com/asus.jpg"
      );

      expect(
        screen.getByRole("img", {
          name: "HP Pavilion 15",
        })
      ).toHaveAttribute(
        "src",
        "https://example.com/hp.jpg"
      );
    });

    it("renders the correct formatted product prices", () => {
      renderCompare();

      expect(
        screen.getAllByText("₹74,999").length
      ).toBeGreaterThan(0);

      expect(
        screen.getAllByText("₹59,999").length
      ).toBeGreaterThan(0);
    });

    it("renders a product details link for each laptop", () => {
      renderCompare();

      expect(
        screen.getAllByRole("link", {
          name: /view details/i,
        })
      ).toHaveLength(2);
    });

    it("links each product image to its details page", () => {
      renderCompare();

      const asusImage = screen.getByRole("img", {
        name: "ASUS TUF Gaming F15",
      });

      const hpImage = screen.getByRole("img", {
        name: "HP Pavilion 15",
      });

      expect(asusImage.closest("a")).toHaveAttribute(
        "href",
        "/products/1"
      );

      expect(hpImage.closest("a")).toHaveAttribute(
        "href",
        "/products/2"
      );
    });

    it("uses the fallback image when a product has no image", () => {
      const productWithoutImage = {
        ...mockProducts[0],
        image: "",
      };

      renderCompare(
        createStore({
          compare: [productWithoutImage],
        })
      );

      expect(
        screen.getByRole("img", {
          name: productWithoutImage.name,
        })
      ).toHaveAttribute(
        "src",
        "https://placehold.co/300x220?text=Laptop"
      );
    });

    it("renders the correct product details URL", () => {
      renderCompare();

      const links = screen.getAllByRole("link", {
        name: /view details/i,
      });

      expect(links[0]).toHaveAttribute(
        "href",
        "/products/1"
      );

      expect(links[1]).toHaveAttribute(
        "href",
        "/products/2"
      );
    });
  });

  describe("Remove laptop actions", () => {
    it("renders a remove button for every laptop card", () => {
      renderCompare();

      expect(
        screen.getByRole("button", {
          name: "Remove ASUS TUF Gaming F15",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", {
          name: "Remove HP Pavilion 15",
        })
      ).toBeInTheDocument();
    });

    it("calls removeFromCompare with the correct ID from the product card", () => {
      const store = createStore();

      renderCompare(store);

      fireEvent.click(
        screen.getByRole("button", {
          name: "Remove ASUS TUF Gaming F15",
        })
      );

      expect(
        store.removeFromCompare
      ).toHaveBeenCalledWith(1);
    });

    it("calls removeFromCompare with the second product ID", () => {
      const store = createStore();

      renderCompare(store);

      fireEvent.click(
        screen.getByRole("button", {
          name: "Remove HP Pavilion 15",
        })
      );

      expect(
        store.removeFromCompare
      ).toHaveBeenCalledWith(2);
    });

    it("renders the Remove action in the comparison table", () => {
      renderCompare();

      const removeRow = getBodyRow("Remove");

      expect(
        removeRow.getAllByRole("button", {
          name: /remove/i,
        })
      ).toHaveLength(2);
    });

    it("calls removeFromCompare from the table Remove action", () => {
      const store = createStore();

      renderCompare(store);

      const removeRow = getBodyRow("Remove");

      fireEvent.click(
        removeRow.getAllByRole("button", {
          name: /remove/i,
        })[0]
      );

      expect(
        store.removeFromCompare
      ).toHaveBeenCalledWith(1);
    });
  });

  describe("Add to Cart actions", () => {
    it("renders an Add to Cart button for each laptop", () => {
      renderCompare();

      expect(
        screen.getAllByRole("button", {
          name: /add to cart/i,
        })
      ).toHaveLength(2);
    });

    it("calls addToCart with the first product and quantity 1", () => {
      const store = createStore();

      renderCompare(store);

      const buttons = screen.getAllByRole("button", {
        name: /add to cart/i,
      });

      fireEvent.click(buttons[0]);

      expect(store.addToCart).toHaveBeenCalledWith(
        mockProducts[0],
        1
      );
    });

    it("calls addToCart with the second product and quantity 1", () => {
      const store = createStore();

      renderCompare(store);

      const buttons = screen.getAllByRole("button", {
        name: /add to cart/i,
      });

      fireEvent.click(buttons[1]);

      expect(store.addToCart).toHaveBeenCalledWith(
        mockProducts[1],
        1
      );
    });

    it("does not call addToCart before a button is clicked", () => {
      const store = createStore();

      renderCompare(store);

      expect(store.addToCart).not.toHaveBeenCalled();
    });
  });

  describe("Price comparison", () => {
    it("renders the Price row", () => {
      renderCompare();

      expect(
        getBodyRow("Price").getByText("Price")
      ).toBeInTheDocument();
    });

    it("highlights the laptop with the lowest price", () => {
      renderCompare();

      const priceRow = getBodyRow("Price");
      const cells = priceRow.getAllByRole("cell");

      expect(cells[0]).not.toHaveClass(
        "compare-best-value"
      );

      expect(cells[1]).toHaveClass(
        "compare-best-value"
      );
    });

    it("displays the Lowest badge for the cheapest laptop", () => {
      renderCompare();

      expect(
        getBodyRow("Price").getByText("Lowest")
      ).toBeInTheDocument();
    });

    it("displays the Best Price badge on the cheapest product card", () => {
      renderCompare();

      const hpColumn = getProductColumn("HP Pavilion 15");

      expect(
        within(hpColumn).getByText("Best Price")
      ).toBeInTheDocument();
    });

    it("does not display the Best Price badge on a more expensive laptop", () => {
      renderCompare();

      const asusColumn = getProductColumn(
        "ASUS TUF Gaming F15"
      );

      expect(
        within(asusColumn).queryByText("Best Price")
      ).not.toBeInTheDocument();
    });

    it("highlights all laptops when they have the same lowest price", () => {
      const samePriceProducts = [
        {
          ...mockProducts[0],
          price: 59999,
        },
        {
          ...mockProducts[1],
          price: 59999,
        },
      ];

      renderCompare(
        createStore({
          compare: samePriceProducts,
        })
      );

      const priceRow = getBodyRow("Price");
      const cells = priceRow.getAllByRole("cell");

      expect(cells[0]).toHaveClass(
        "compare-best-value"
      );

      expect(cells[1]).toHaveClass(
        "compare-best-value"
      );

      expect(
        priceRow.getAllByText("Lowest")
      ).toHaveLength(2);
    });

    it("does not highlight a laptop with an invalid price", () => {
      const products = [
        {
          ...mockProducts[0],
          price: 0,
        },
        mockProducts[1],
      ];

      renderCompare(
        createStore({
          compare: products,
        })
      );

      const priceRow = getBodyRow("Price");
      const cells = priceRow.getAllByRole("cell");

      expect(cells[0]).not.toHaveClass(
        "compare-best-value"
      );

      expect(cells[1]).toHaveClass(
        "compare-best-value"
      );
    });
  });

  describe("Rating comparison", () => {
    it("renders the Customer Rating row", () => {
      renderCompare();

      expect(
        getBodyRow("Customer Rating").getByText("Customer Rating")
      ).toBeInTheDocument();
    });

    it("renders the rating of each laptop", () => {
      renderCompare();

      expect(
        screen.getByText("4.8 / 5")
      ).toBeInTheDocument();

      expect(
        screen.getByText("4.5 / 5")
      ).toBeInTheDocument();
    });

    it("highlights the laptop with the highest rating", () => {
      renderCompare();

      const ratingRow = getBodyRow("Customer Rating");
      const cells = ratingRow.getAllByRole("cell");

      expect(cells[0]).toHaveClass(
        "compare-best-rating"
      );

      expect(cells[1]).not.toHaveClass(
        "compare-best-rating"
      );
    });

    it("displays the Highest badge for the highest-rated laptop", () => {
      renderCompare();

      expect(
        getBodyRow("Customer Rating").getByText("Highest")
      ).toBeInTheDocument();
    });

    it("displays the Top Rated badge on the highest-rated product card", () => {
      renderCompare();

      const asusColumn = getProductColumn(
        "ASUS TUF Gaming F15"
      );

      expect(
        within(asusColumn).getByText("Top Rated")
      ).toBeInTheDocument();
    });

    it("does not display the Top Rated badge on a lower-rated laptop", () => {
      renderCompare();

      const hpColumn = getProductColumn("HP Pavilion 15");

      expect(
        within(hpColumn).queryByText("Top Rated")
      ).not.toBeInTheDocument();
    });

    it("displays the review count for each rated laptop", () => {
      renderCompare();

      expect(
        screen.getByText(/120\s*reviews/)
      ).toBeInTheDocument();

      expect(
        screen.getByText(/85\s*reviews/)
      ).toBeInTheDocument();
    });

    it("highlights all laptops when they have the same highest rating", () => {
      const sameRatingProducts = [
        {
          ...mockProducts[0],
          rating: 4.8,
        },
        {
          ...mockProducts[1],
          rating: 4.8,
        },
      ];

      renderCompare(
        createStore({
          compare: sameRatingProducts,
        })
      );

      const ratingRow = getBodyRow("Customer Rating");
      const cells = ratingRow.getAllByRole("cell");

      expect(cells[0]).toHaveClass(
        "compare-best-rating"
      );

      expect(cells[1]).toHaveClass(
        "compare-best-rating"
      );

      expect(
        ratingRow.getAllByText("Highest")
      ).toHaveLength(2);
    });

    it("shows Not rated when a product has no rating", () => {
      const productWithoutRating = {
        ...mockProducts[0],
        rating: 0,
      };

      renderCompare(
        createStore({
          compare: [productWithoutRating],
        })
      );

      expect(
        screen.getByText("Not rated")
      ).toBeInTheDocument();
    });

    it("does not display a review count when reviews are zero", () => {
      const productWithoutReviews = {
        ...mockProducts[0],
        reviews: 0,
      };

      renderCompare(
        createStore({
          compare: [productWithoutReviews],
        })
      );

      expect(
        screen.queryByText(/reviews$/i)
      ).not.toBeInTheDocument();
    });
  });

  describe("Laptop specifications", () => {
    it("renders the Brand specification", () => {
      renderCompare();

      const row = getBodyRow("Brand");

      expect(
        row.getByText("ASUS")
      ).toBeInTheDocument();

      expect(
        row.getByText("HP")
      ).toBeInTheDocument();
    });

    it("renders the Category specification", () => {
      renderCompare();

      const row = getBodyRow("Category");

      expect(
        row.getByText("Gaming")
      ).toBeInTheDocument();

      expect(
        row.getByText("Student")
      ).toBeInTheDocument();
    });

    it("renders the Processor specification", () => {
      renderCompare();

      expect(
        screen.getByText("Intel Core i7")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Intel Core i5")
      ).toBeInTheDocument();
    });

    it("renders the RAM specification", () => {
      renderCompare();

      expect(
        screen.getByText("16GB")
      ).toBeInTheDocument();

      expect(
        screen.getByText("8GB")
      ).toBeInTheDocument();
    });

    it("renders the Storage specification", () => {
      renderCompare();

      expect(
        screen.getAllByText("512GB SSD")
      ).toHaveLength(2);
    });

    it("renders the Display specification", () => {
      renderCompare();

      expect(
        screen.getAllByText("15.6-inch FHD")
      ).toHaveLength(2);
    });

    it("renders the Graphics specification", () => {
      renderCompare();

      expect(
        screen.getByText("NVIDIA RTX 4050")
      ).toBeInTheDocument();

      expect(
        screen.getByText("Intel Iris Xe")
      ).toBeInTheDocument();
    });

    it("renders the Operating System specification", () => {
      renderCompare();

      expect(
        screen.getAllByText("Windows 11")
      ).toHaveLength(2);
    });

    it("renders the Battery specification", () => {
      renderCompare();

      expect(
        screen.getByText("90Wh")
      ).toBeInTheDocument();

      expect(
        screen.getByText("45Wh")
      ).toBeInTheDocument();
    });

    it("renders the Weight specification", () => {
      renderCompare();

      expect(
        screen.getByText("2.2kg")
      ).toBeInTheDocument();

      expect(
        screen.getByText("1.75kg")
      ).toBeInTheDocument();
    });

    it("renders Not specified for missing specifications", () => {
      const incompleteProduct = {
        id: 4,
        name: "Lenovo IdeaPad",
        brand: "Lenovo",
        category: "Student",
        price: 45000,
        rating: 4.2,
        reviews: 10,
        image: "",
        specs: {},
      };

      renderCompare(
        createStore({
          compare: [incompleteProduct],
        })
      );

      expect(
        screen.getAllByText("Not specified").length
      ).toBeGreaterThan(0);
    });

    it("renders Not specified when specs are missing", () => {
      const productWithoutSpecs = {
        id: 5,
        name: "Acer Aspire",
        brand: "Acer",
        category: "Student",
        price: 40000,
        rating: 4.1,
        reviews: 5,
      };

      renderCompare(
        createStore({
          compare: [productWithoutSpecs],
        })
      );

      expect(
        screen.getAllByText("Not specified").length
      ).toBeGreaterThan(0);
    });

    it("renders Not specified for null and empty specification values", () => {
      const productWithEmptySpecs = {
        ...mockProducts[0],
        specs: {
          processor: null,
          ram: "",
          storage: undefined,
        },
      };

      renderCompare(
        createStore({
          compare: [productWithEmptySpecs],
        })
      );

      expect(
        screen.getAllByText("Not specified").length
      ).toBeGreaterThanOrEqual(3);
    });
  });

  describe("Product details navigation", () => {
    it("renders View Details links for all products", () => {
      renderCompare();

      expect(
        screen.getAllByRole("link", {
          name: /view details/i,
        })
      ).toHaveLength(2);
    });

    it("renders the first product details route", () => {
      renderCompare();

      const links = screen.getAllByRole("link", {
        name: /view details/i,
      });

      expect(links[0]).toHaveAttribute(
        "href",
        "/products/1"
      );
    });

    it("renders the second product details route", () => {
      renderCompare();

      const links = screen.getAllByRole("link", {
        name: /view details/i,
      });

      expect(links[1]).toHaveAttribute(
        "href",
        "/products/2"
      );
    });

    it("renders the product details row", () => {
      renderCompare();

      expect(
        getBodyRow("Product Details").getByText("Product Details")
      ).toBeInTheDocument();
    });
  });

  describe("Different comparison list sizes", () => {
    it("renders correctly with one laptop", () => {
      renderCompare(
        createStore({
          compare: [mockProducts[0]],
        })
      );

      expect(
        screen.getByText("1 / 4 Laptops")
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          name: "ASUS TUF Gaming F15",
        })
      ).toBeInTheDocument();

      expect(
        screen.queryByRole("heading", {
          name: "HP Pavilion 15",
        })
      ).not.toBeInTheDocument();
    });

    it("renders correctly with three laptops", () => {
      renderCompare(
        createStore({
          compare: mockProducts,
        })
      );

      expect(
        screen.getByText("3 / 4 Laptops")
      ).toBeInTheDocument();

      expect(
        screen.getByRole("heading", {
          name: "Dell Inspiron 15",
        })
      ).toBeInTheDocument();
    });

    it("renders the correct number of Add to Cart buttons for three laptops", () => {
      renderCompare(
        createStore({
          compare: mockProducts,
        })
      );

      expect(
        screen.getAllByRole("button", {
          name: /add to cart/i,
        })
      ).toHaveLength(3);
    });

    it("renders the correct number of product columns", () => {
      renderCompare(
        createStore({
          compare: mockProducts,
        })
      );

      const table = getComparisonTable();
      const headerRow = within(table).getAllByRole("row")[0];

      expect(
        within(headerRow).getAllByRole("columnheader")
      ).toHaveLength(4);
    });
  });

  describe("Price and rating edge cases", () => {
    it("does not show a best price badge when all prices are invalid", () => {
      const products = [
        {
          ...mockProducts[0],
          price: 0,
        },
        {
          ...mockProducts[1],
          price: -100,
        },
      ];

      renderCompare(
        createStore({
          compare: products,
        })
      );

      expect(
        screen.queryByText("Best Price")
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText("Lowest")
      ).not.toBeInTheDocument();
    });

    it("does not show a top-rated badge when all ratings are invalid", () => {
      const products = [
        {
          ...mockProducts[0],
          rating: 0,
        },
        {
          ...mockProducts[1],
          rating: -1,
        },
      ];

      renderCompare(
        createStore({
          compare: products,
        })
      );

      expect(
        screen.queryByText("Top Rated")
      ).not.toBeInTheDocument();

      expect(
        screen.queryByText("Highest")
      ).not.toBeInTheDocument();
    });

    it("identifies the lowest price among three laptops", () => {
      renderCompare(
        createStore({
          compare: mockProducts,
        })
      );

      const priceRow = getBodyRow("Price");
      const cells = priceRow.getAllByRole("cell");

      expect(cells[1]).toHaveClass(
        "compare-best-value"
      );

      expect(cells[0]).not.toHaveClass(
        "compare-best-value"
      );

      expect(cells[2]).not.toHaveClass(
        "compare-best-value"
      );
    });

    it("identifies the highest rating among three laptops", () => {
      renderCompare(
        createStore({
          compare: mockProducts,
        })
      );

      const ratingRow = getBodyRow("Customer Rating");
      const cells = ratingRow.getAllByRole("cell");

      expect(cells[2]).toHaveClass(
        "compare-best-rating"
      );

      expect(cells[0]).not.toHaveClass(
        "compare-best-rating"
      );

      expect(cells[1]).not.toHaveClass(
        "compare-best-rating"
      );
    });
  });

  describe("Store integration", () => {
    it("calls useStore to retrieve comparison data and actions", () => {
      renderCompare();

      expect(mockUseStore).toHaveBeenCalled();
    });

    it("uses the comparison list returned by the store", () => {
      const customProduct = {
        ...mockProducts[0],
        id: 10,
        name: "Custom Laptop",
      };

      renderCompare(
        createStore({
          compare: [customProduct],
        })
      );

      expect(
        screen.getByRole("heading", {
          name: "Custom Laptop",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByText("1 / 4 Laptops")
      ).toBeInTheDocument();
    });

    it("does not call comparison actions during initial rendering", () => {
      const store = createStore();

      renderCompare(store);

      expect(
        store.removeFromCompare
      ).not.toHaveBeenCalled();

      expect(
        store.clearCompare
      ).not.toHaveBeenCalled();

      expect(
        store.addToCart
      ).not.toHaveBeenCalled();
    });
  });
});
