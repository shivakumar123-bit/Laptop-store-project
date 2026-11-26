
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
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router-dom";

import Wishlist from "./Wishlist";
import { useStore } from "../../context/StoreContext";

vi.mock("../../context/StoreContext", () => ({
  useStore: vi.fn(),
}));

const products = [
  {
    id: 1,
    name: "ASUS TUF Gaming F15",
    brand: "ASUS",
    price: 75000,
    oldPrice: 90000,
    rating: 4.8,
    reviews: 120,
    image: "asus.jpg",
    stockQuantity: 12,
  },
  {
    id: 2,
    name: "HP Pavilion 15",
    brand: "HP",
    price: 60000,
    oldPrice: 70000,
    rating: 4.5,
    reviews: 85,
    image: "hp.jpg",
    stockQuantity: 3,
  },
  {
    id: 3,
    name: "Lenovo IdeaPad Slim 5",
    brand: "Lenovo",
    price: 55000,
    rating: 4.3,
    reviews: 50,
    image: "lenovo.jpg",
    stockQuantity: 0,
  },
];

let mockAddToCart;
let mockRemoveFromWishlist;
let mockSetMessage;

function renderWishlist(wishlist = products) {
  useStore.mockReturnValue({
    wishlist,
    addToCart: mockAddToCart,
    removeFromWishlist: mockRemoveFromWishlist,
    setMessage: mockSetMessage,
  });

  return render(
    <MemoryRouter>
      <Wishlist />
    </MemoryRouter>
  );
}

function getCards(container) {
  return Array.from(
    container.querySelectorAll(".wishlist-card")
  );
}

function getCard(container, productName) {
  return getCards(container).find((card) =>
    card.textContent.includes(productName)
  );
}

function getProductNames(container) {
  return getCards(container).map((card) =>
    card.querySelector(".wishlist-product-name")?.textContent.trim()
  );
}

function getStockElement(card) {
  return card.querySelector(".wishlist-stock");
}

function getResultsText(container) {
  return container
    .querySelector(".wishlist-results-row")
    ?.textContent.replace(/\s+/g, " ")
    .trim();
}

beforeEach(() => {
  vi.clearAllMocks();

  mockAddToCart = vi.fn();
  mockRemoveFromWishlist = vi.fn();
  mockSetMessage = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Wishlist Component", () => {
  describe("Basic Rendering", () => {
    it("renders the wishlist page", () => {
      renderWishlist();

      expect(
        screen.getByRole("heading", { name: "My Wishlist" })
      ).toBeInTheDocument();
    });

    it("renders the wishlist description", () => {
      renderWishlist();

      expect(
        screen.getByText(
          "Keep your favourite laptops saved in one place."
        )
      ).toBeInTheDocument();
    });

    it("renders the management heading", () => {
      renderWishlist();

      expect(
        screen.getByRole("heading", {
          name: "Manage Your Wishlist",
        })
      ).toBeInTheDocument();
    });

    it("renders all saved products", () => {
      const { container } = renderWishlist();

      expect(getCards(container)).toHaveLength(3);
      expect(
        screen.getByText("ASUS TUF Gaming F15")
      ).toBeInTheDocument();
      expect(
        screen.getByText("HP Pavilion 15")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Lenovo IdeaPad Slim 5")
      ).toBeInTheDocument();
    });

    it("renders the search input", () => {
      renderWishlist();

      expect(
        screen.getByRole("searchbox", {
          name: "Search wishlist",
        })
      ).toBeInTheDocument();
    });

    it("renders the brand filter", () => {
      renderWishlist();

      expect(
        screen.getByRole("combobox", {
          name: "Filter by brand",
        })
      ).toBeInTheDocument();
    });

    it("renders the sort filter", () => {
      renderWishlist();

      expect(
        screen.getByRole("combobox", {
          name: "Sort wishlist",
        })
      ).toBeInTheDocument();
    });

    it("renders the maximum price slider", () => {
      renderWishlist();

      expect(
        screen.getByLabelText("Maximum Price")
      ).toBeInTheDocument();
    });

    it("renders the move available to cart button", () => {
      renderWishlist();

      expect(
        screen.getByRole("button", {
          name: /Move Available to Cart/,
        })
      ).toBeInTheDocument();
    });

    it("renders the clear wishlist button", () => {
      renderWishlist();

      expect(
        screen.getByRole("button", {
          name: /Clear Wishlist/,
        })
      ).toBeInTheDocument();
    });
  });

  describe("Wishlist Summary", () => {
    it("displays the total saved laptop count", () => {
      renderWishlist();

      expect(screen.getByText("Saved Laptops")).toBeInTheDocument();
      expect(screen.getByText("Available Now")).toBeInTheDocument();

      const summaryItems = document.querySelectorAll(
        ".wishlist-summary-item"
      );

      expect(summaryItems[0]).toHaveTextContent("3");
    });

    it("counts only available products", () => {
      renderWishlist();

      const summaryItems = document.querySelectorAll(
        ".wishlist-summary-item"
      );

      expect(summaryItems[1]).toHaveTextContent("2");
    });

    it("uses singular Item for one saved product", () => {
      renderWishlist([products[0]]);

      expect(
        document.querySelector(".wishlist-count")
      ).toHaveTextContent("1 Item");
    });

    it("uses plural Items for multiple saved products", () => {
      renderWishlist();

      expect(
        document.querySelector(".wishlist-count")
      ).toHaveTextContent("3 Items");
    });

    it("renders the Continue Shopping link", () => {
      renderWishlist();

      expect(
        screen.getByRole("link", {
          name: /Continue Shopping/,
        })
      ).toHaveAttribute("href", "/products");
    });
  });

  describe("Empty Wishlist", () => {
    it("shows the empty wishlist message", () => {
      renderWishlist([]);

      expect(
        screen.getByText("Your Wishlist is Empty")
      ).toBeInTheDocument();
    });

    it("shows the Explore Laptops link", () => {
      renderWishlist([]);

      expect(
        screen.getByRole("link", {
          name: /Explore Laptops/,
        })
      ).toHaveAttribute("href", "/products");
    });

    it("does not render product cards when the wishlist is empty", () => {
      const { container } = renderWishlist([]);

      expect(getCards(container)).toHaveLength(0);
    });
  });

  describe("Product Card Information", () => {
    it("displays each product brand", () => {
      const { container } = renderWishlist();

      expect(
        getCard(container, "ASUS TUF Gaming F15")
      ).toHaveTextContent("ASUS");

      expect(
        getCard(container, "HP Pavilion 15")
      ).toHaveTextContent("HP");

      expect(
        getCard(container, "Lenovo IdeaPad Slim 5")
      ).toHaveTextContent("Lenovo");
    });

    it("displays product ratings and review counts", () => {
      const { container } = renderWishlist();

      const asusCard = getCard(
        container,
        "ASUS TUF Gaming F15"
      );

      expect(asusCard).toHaveTextContent("4.8");
      expect(asusCard).toHaveTextContent("120");
      expect(asusCard).toHaveTextContent("reviews");
    });

    it("displays current prices without matching duplicate elements", () => {
      const { container } = renderWishlist();

      const expectedPrices = [
        ["ASUS TUF Gaming F15", "₹75,000"],
        ["HP Pavilion 15", "₹60,000"],
        ["Lenovo IdeaPad Slim 5", "₹55,000"],
      ];

      expectedPrices.forEach(([name, price]) => {
        const card = getCard(container, name);

        expect(
          card.querySelector(".wishlist-price strong")
        ).toHaveTextContent(price);
      });
    });

    it("displays original prices when available", () => {
      const { container } = renderWishlist();

      const asusCard = getCard(
        container,
        "ASUS TUF Gaming F15"
      );

      const hpCard = getCard(container, "HP Pavilion 15");

      expect(
        asusCard.querySelector(".wishlist-price del")
      ).toHaveTextContent("₹90,000");

      expect(
        hpCard.querySelector(".wishlist-price del")
      ).toHaveTextContent("₹70,000");
    });

    it("does not display an original price when it is unavailable", () => {
      const { container } = renderWishlist();

      const lenovoCard = getCard(
        container,
        "Lenovo IdeaPad Slim 5"
      );

      expect(
        lenovoCard.querySelector(".wishlist-price del")
      ).not.toBeInTheDocument();
    });

    it("displays product images with the correct alt text", () => {
      const { container } = renderWishlist();

      const asusCard = getCard(
        container,
        "ASUS TUF Gaming F15"
      );

      const image = asusCard.querySelector("img");

      expect(image).toHaveAttribute(
        "alt",
        "ASUS TUF Gaming F15"
      );

      expect(image).toHaveAttribute("src", "asus.jpg");
    });

    it("displays the product discount", () => {
      const { container } = renderWishlist();

      const asusCard = getCard(
        container,
        "ASUS TUF Gaming F15"
      );

      expect(
        asusCard.querySelector(".wishlist-discount")
      ).toHaveTextContent("17");
    });

    it("links product names to their details pages", () => {
      const { container } = renderWishlist();

      const asusCard = getCard(
        container,
        "ASUS TUF Gaming F15"
      );

      expect(
        asusCard.querySelector(".wishlist-product-name")
      ).toHaveAttribute("href", "/products/1");
    });

    it("links product images to their details pages", () => {
      const { container } = renderWishlist();

      const hpCard = getCard(container, "HP Pavilion 15");

      expect(
        hpCard.querySelector(".wishlist-image-link")
      ).toHaveAttribute("href", "/products/2");
    });

    it("renders a view details link for each product", () => {
      const { container } = renderWishlist();

      const lenovoCard = getCard(
        container,
        "Lenovo IdeaPad Slim 5"
      );

      expect(
        lenovoCard.querySelector(
          '[aria-label="View Lenovo IdeaPad Slim 5"]'
        )
      ).toHaveAttribute("href", "/products/3");
    });
  });

  describe("Stock Information", () => {
    it("shows In Stock for products with sufficient stock", () => {
      const { container } = renderWishlist();

      const card = getCard(
        container,
        "ASUS TUF Gaming F15"
      );

      expect(getStockElement(card)).toHaveTextContent("In Stock");
      expect(getStockElement(card)).toHaveClass("in");
    });

    it("shows Only N left for products with low stock", () => {
      const { container } = renderWishlist();

      const card = getCard(container, "HP Pavilion 15");

      expect(getStockElement(card)).toHaveTextContent("Only 3 left");
      expect(getStockElement(card)).toHaveClass("low");
    });

    it("shows Out of Stock for unavailable products", () => {
      const { container } = renderWishlist();

      const card = getCard(
        container,
        "Lenovo IdeaPad Slim 5"
      );

      expect(getStockElement(card)).toHaveTextContent("Out of Stock");
      expect(getStockElement(card)).toHaveClass("out");
    });

    it("disables the cart button for out-of-stock products", () => {
      const { container } = renderWishlist();

      const card = getCard(
        container,
        "Lenovo IdeaPad Slim 5"
      );

      expect(
        within(card).getByRole("button", {
          name: /Out of Stock/,
        })
      ).toBeDisabled();
    });

    it("keeps the cart button enabled for low-stock products", () => {
      const { container } = renderWishlist();

      const card = getCard(container, "HP Pavilion 15");

      expect(
        within(card).getByRole("button", {
          name: /Move to Cart/,
        })
      ).toBeEnabled();
    });

    it("treats negative stock as out of stock", () => {
      const negativeStockProduct = {
        ...products[0],
        stockQuantity: -2,
      };

      const { container } = renderWishlist([
        negativeStockProduct,
      ]);

      const card = getCard(
        container,
        "ASUS TUF Gaming F15"
      );

      expect(getStockElement(card)).toHaveTextContent("Out of Stock");
      expect(getStockElement(card)).toHaveClass("out");
    });

    it("shows unavailable stock information when stock is missing", () => {
      const productWithoutStock = {
        ...products[0],
        stockQuantity: undefined,
      };

      const { container } = renderWishlist([
        productWithoutStock,
      ]);

      const card = getCard(
        container,
        "ASUS TUF Gaming F15"
      );

      expect(getStockElement(card)).toHaveTextContent(
        "Stock information unavailable"
      );

      expect(getStockElement(card)).toHaveClass("unknown");
    });

    it("shows unavailable stock information when stock is null", () => {
      const productWithoutStock = {
        ...products[0],
        stockQuantity: null,
      };

      const { container } = renderWishlist([
        productWithoutStock,
      ]);

      const card = getCard(
        container,
        "ASUS TUF Gaming F15"
      );

      expect(getStockElement(card)).toHaveTextContent(
        "Stock information unavailable"
      );
    });
  });

  describe("Search Functionality", () => {
    it("filters products by product name", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search wishlist",
        }),
        {
          target: { value: "ASUS" },
        }
      );

      expect(getCards(container)).toHaveLength(1);
      expect(getProductNames(container)).toEqual([
        "ASUS TUF Gaming F15",
      ]);
    });

    it("filters products by brand", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search wishlist",
        }),
        {
          target: { value: "HP" },
        }
      );

      expect(getProductNames(container)).toEqual([
        "HP Pavilion 15",
      ]);
    });

    it("searches without case sensitivity", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search wishlist",
        }),
        {
          target: { value: "lenovo" },
        }
      );

      expect(getProductNames(container)).toEqual([
        "Lenovo IdeaPad Slim 5",
      ]);
    });

    it("shows no results for an unmatched search", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search wishlist",
        }),
        {
          target: { value: "MacBook" },
        }
      );

      expect(getCards(container)).toHaveLength(0);

      // This is the exact heading rendered by Wishlist.jsx.
      expect(
        screen.getByRole("heading", {
          name: "No matching laptops found",
        })
      ).toBeInTheDocument();

      expect(
        screen.getByText(
          "Try changing your search term, brand, or price range."
        )
      ).toBeInTheDocument();
    });

    it("shows the clear search button when search has a value", () => {
      renderWishlist();

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search wishlist",
        }),
        {
          target: { value: "HP" },
        }
      );

      expect(
        screen.getByRole("button", {
          name: "Clear search",
        })
      ).toBeInTheDocument();
    });

    it("clears the search when the clear button is clicked", () => {
      const { container } = renderWishlist();

      const searchInput = screen.getByRole("searchbox", {
        name: "Search wishlist",
      });

      fireEvent.change(searchInput, {
        target: { value: "HP" },
      });

      fireEvent.click(
        screen.getByRole("button", {
          name: "Clear search",
        })
      );

      expect(searchInput).toHaveValue("");
      expect(getCards(container)).toHaveLength(3);
    });

    it("displays the correct result count after searching", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search wishlist",
        }),
        {
          target: { value: "HP" },
        }
      );

      expect(getResultsText(container)).toContain("Showing 1 of 3");
    });
  });

  describe("Brand Filtering", () => {
    it("filters products by selected brand", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Filter by brand",
        }),
        {
          target: { value: "HP" },
        }
      );

      expect(getProductNames(container)).toEqual([
        "HP Pavilion 15",
      ]);
    });

    it("shows all products when All Brands is selected", () => {
      const { container } = renderWishlist();

      const brandFilter = screen.getByRole("combobox", {
        name: "Filter by brand",
      });

      fireEvent.change(brandFilter, {
        target: { value: "HP" },
      });

      fireEvent.change(brandFilter, {
        target: { value: "All" },
      });

      expect(getCards(container)).toHaveLength(3);
    });

    it("renders available brand options", () => {
      renderWishlist();

      const brandFilter = screen.getByRole("combobox", {
        name: "Filter by brand",
      });

      expect(
        within(brandFilter).getByRole("option", {
          name: "All Brands",
        })
      ).toBeInTheDocument();

      expect(
        within(brandFilter).getByRole("option", {
          name: "ASUS",
        })
      ).toBeInTheDocument();

      expect(
        within(brandFilter).getByRole("option", {
          name: "HP",
        })
      ).toBeInTheDocument();
    });
  });

  describe("Sorting Functionality", () => {
    it("sorts products by price from low to high", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Sort wishlist",
        }),
        {
          target: { value: "price-low" },
        }
      );

      expect(getProductNames(container)).toEqual([
        "Lenovo IdeaPad Slim 5",
        "HP Pavilion 15",
        "ASUS TUF Gaming F15",
      ]);
    });

    it("sorts products by price from high to low", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Sort wishlist",
        }),
        {
          target: { value: "price-high" },
        }
      );

      expect(getProductNames(container)).toEqual([
        "ASUS TUF Gaming F15",
        "HP Pavilion 15",
        "Lenovo IdeaPad Slim 5",
      ]);
    });

    it("sorts products by biggest discount", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Sort wishlist",
        }),
        {
          target: { value: "discount" },
        }
      );

      expect(getProductNames(container)).toEqual([
        "ASUS TUF Gaming F15",
        "HP Pavilion 15",
        "Lenovo IdeaPad Slim 5",
      ]);
    });

    it("sorts products alphabetically by name", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Sort wishlist",
        }),
        {
          target: { value: "name" },
        }
      );

      expect(getProductNames(container)).toEqual([
        "ASUS TUF Gaming F15",
        "HP Pavilion 15",
        "Lenovo IdeaPad Slim 5",
      ]);
    });

    it("keeps the original order for Recently Added", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Sort wishlist",
        }),
        {
          target: { value: "price-low" },
        }
      );

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Sort wishlist",
        }),
        {
          target: { value: "recent" },
        }
      );

      expect(getProductNames(container)).toEqual([
        "ASUS TUF Gaming F15",
        "HP Pavilion 15",
        "Lenovo IdeaPad Slim 5",
      ]);
    });
  });

  describe("Price Filter", () => {
    it("sets the maximum price slider to the highest product price initially", () => {
      renderWishlist();

      expect(
        screen.getByLabelText("Maximum Price")
      ).toHaveValue("75000");
    });

    it("filters products by maximum price", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByLabelText("Maximum Price"),
        {
          target: { value: "60000" },
        }
      );

      expect(getProductNames(container)).toEqual([
        "HP Pavilion 15",
        "Lenovo IdeaPad Slim 5",
      ]);
    });

    it("excludes products priced above the selected maximum", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByLabelText("Maximum Price"),
        {
          target: { value: "55000" },
        }
      );

      expect(getProductNames(container)).toEqual([
        "Lenovo IdeaPad Slim 5",
      ]);
    });
  });

  describe("Move to Cart", () => {
    it("moves an available product to the cart", () => {
      const { container } = renderWishlist();

      const card = getCard(
        container,
        "ASUS TUF Gaming F15"
      );

      fireEvent.click(
        within(card).getByRole("button", {
          name: /Move to Cart/,
        })
      );

      expect(mockAddToCart).toHaveBeenCalledWith(
        products[0],
        1
      );

      expect(mockRemoveFromWishlist).toHaveBeenCalledWith(1);

      expect(mockSetMessage).toHaveBeenCalledWith(
        "ASUS TUF Gaming F15 moved to your cart"
      );
    });

    it("moves a low-stock product to the cart", () => {
      const { container } = renderWishlist();

      const card = getCard(container, "HP Pavilion 15");

      fireEvent.click(
        within(card).getByRole("button", {
          name: /Move to Cart/,
        })
      );

      expect(mockAddToCart).toHaveBeenCalledWith(
        products[1],
        1
      );

      expect(mockRemoveFromWishlist).toHaveBeenCalledWith(2);
    });

    it("does not move an out-of-stock product to the cart", () => {
      const { container } = renderWishlist();

      const card = getCard(
        container,
        "Lenovo IdeaPad Slim 5"
      );

      expect(
        within(card).getByRole("button", {
          name: /Out of Stock/,
        })
      ).toBeDisabled();

      expect(mockAddToCart).not.toHaveBeenCalled();
      expect(mockRemoveFromWishlist).not.toHaveBeenCalled();
    });

    it("moves all available products to the cart", () => {
      renderWishlist();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Move Available to Cart/,
        })
      );

      expect(mockAddToCart).toHaveBeenCalledTimes(2);
      expect(mockRemoveFromWishlist).toHaveBeenCalledTimes(2);

      expect(mockAddToCart).toHaveBeenCalledWith(
        products[0],
        1
      );

      expect(mockAddToCart).toHaveBeenCalledWith(
        products[1],
        1
      );

      expect(mockRemoveFromWishlist).toHaveBeenCalledWith(1);
      expect(mockRemoveFromWishlist).toHaveBeenCalledWith(2);

      expect(mockSetMessage).toHaveBeenCalledWith(
        "2 products moved to your cart"
      );
    });

    it("disables Move Available to Cart when no products are available", () => {
      const unavailableProducts = [
        {
          ...products[2],
          stockQuantity: 0,
        },
      ];

      renderWishlist(unavailableProducts);

      expect(
        screen.getByRole("button", {
          name: /Move Available to Cart/,
        })
      ).toBeDisabled();
    });
  });

  describe("Remove from Wishlist", () => {
    it("removes a product from the wishlist", () => {
      const { container } = renderWishlist();

      const card = getCard(
        container,
        "ASUS TUF Gaming F15"
      );

      fireEvent.click(
        within(card).getByRole("button", {
          name: "Remove ASUS TUF Gaming F15 from wishlist",
        })
      );

      expect(mockRemoveFromWishlist).toHaveBeenCalledWith(1);

      expect(mockSetMessage).toHaveBeenCalledWith(
        "ASUS TUF Gaming F15 removed from wishlist"
      );
    });

    it("removes the correct product when another product is selected", () => {
      const { container } = renderWishlist();

      const card = getCard(container, "HP Pavilion 15");

      fireEvent.click(
        within(card).getByRole("button", {
          name: "Remove HP Pavilion 15 from wishlist",
        })
      );

      expect(mockRemoveFromWishlist).toHaveBeenCalledWith(2);
    });
  });

  describe("Clear Wishlist", () => {
    it("asks for confirmation before clearing the wishlist", () => {
      const confirmSpy = vi
        .spyOn(window, "confirm")
        .mockReturnValue(false);

      renderWishlist();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Clear Wishlist/,
        })
      );

      expect(confirmSpy).toHaveBeenCalledWith(
        "Are you sure you want to remove all products from your wishlist?"
      );
    });

    it("clears all products when confirmation is accepted", () => {
      vi.spyOn(window, "confirm").mockReturnValue(true);

      renderWishlist();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Clear Wishlist/,
        })
      );

      expect(mockRemoveFromWishlist).toHaveBeenCalledTimes(3);
      expect(mockRemoveFromWishlist).toHaveBeenCalledWith(1);
      expect(mockRemoveFromWishlist).toHaveBeenCalledWith(2);
      expect(mockRemoveFromWishlist).toHaveBeenCalledWith(3);

      expect(mockSetMessage).toHaveBeenCalledWith(
        "Wishlist cleared"
      );
    });

    it("does not clear products when confirmation is cancelled", () => {
      vi.spyOn(window, "confirm").mockReturnValue(false);

      renderWishlist();

      fireEvent.click(
        screen.getByRole("button", {
          name: /Clear Wishlist/,
        })
      );

      expect(mockRemoveFromWishlist).not.toHaveBeenCalled();
      expect(mockSetMessage).not.toHaveBeenCalled();
    });
  });

  describe("Results and Reset Filters", () => {
    it("shows the initial result count", () => {
      const { container } = renderWishlist();

      expect(getResultsText(container)).toContain("Showing 3 of 3");
    });

    it("updates the result count after filtering", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search wishlist",
        }),
        {
          target: { value: "HP" },
        }
      );

      expect(getResultsText(container)).toContain("Showing 1 of 3");
    });

    it("resets the search, brand, sort, and price filters", () => {
      const { container } = renderWishlist();

      fireEvent.change(
        screen.getByRole("searchbox", {
          name: "Search wishlist",
        }),
        {
          target: { value: "HP" },
        }
      );

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Filter by brand",
        }),
        {
          target: { value: "HP" },
        }
      );

      fireEvent.change(
        screen.getByRole("combobox", {
          name: "Sort wishlist",
        }),
        {
          target: { value: "price-low" },
        }
      );

      fireEvent.change(
        screen.getByLabelText("Maximum Price"),
        {
          target: { value: "60000" },
        }
      );

      const resetButton = container.querySelector(
        ".wishlist-results-row button"
      );

      expect(resetButton).toBeInTheDocument();

      fireEvent.click(resetButton);

      expect(
        screen.getByRole("searchbox", {
          name: "Search wishlist",
        })
      ).toHaveValue("");

      expect(
        screen.getByRole("combobox", {
          name: "Filter by brand",
        })
      ).toHaveValue("All");

      expect(
        screen.getByRole("combobox", {
          name: "Sort wishlist",
        })
      ).toHaveValue("recent");

      expect(
        screen.getByLabelText("Maximum Price")
      ).toHaveValue("75000");

      expect(getCards(container)).toHaveLength(3);
    });
  });

  describe("Optional Product Information", () => {
    it("renders a product when optional information is missing", () => {
      const minimalProduct = {
        id: 10,
        name: "Basic Laptop",
        price: 30000,
        stockQuantity: 8,
      };

      const { container } = renderWishlist([minimalProduct]);

      expect(
        screen.getByText("Basic Laptop")
      ).toBeInTheDocument();

      expect(getCards(container)).toHaveLength(1);
    });

    it("renders a product with a zero rating", () => {
      const productWithZeroRating = {
        ...products[0],
        rating: 0,
      };

      const { container } = renderWishlist([
        productWithZeroRating,
      ]);

      expect(
        getCard(container, "ASUS TUF Gaming F15")
      ).toBeInTheDocument();
    });

    it("renders a product with no review count", () => {
      const productWithoutReviews = {
        ...products[0],
        reviews: undefined,
      };

      const { container } = renderWishlist([
        productWithoutReviews,
      ]);

      expect(
        getCard(container, "ASUS TUF Gaming F15")
      ).toBeInTheDocument();
    });
  });
});
