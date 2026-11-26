
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from "vitest";

import products, {
  getProducts,
  PRODUCT_STORAGE_KEY,
  initialProducts,
} from "./products";

import defaultProducts from "./defaultProducts";

describe("LaptopHub Products Storage", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe("Initial Products", () => {
    it("should export the default products", () => {
      expect(initialProducts).toBe(defaultProducts);
    });

    it("should contain 40 default products", () => {
      expect(initialProducts).toHaveLength(40);
    });

    it("should export the correct storage key", () => {
      expect(PRODUCT_STORAGE_KEY).toBe(
        "laptophub_admin_products"
      );
    });

    it("should return default products when localStorage is empty", () => {
      expect(getProducts()).toEqual(defaultProducts);
    });
  });

  describe("Saved Products", () => {
    it("should return products saved in localStorage", () => {
      const savedProducts = [
        {
          id: 101,
          name: "Test Laptop",
          price: 50000,
          image: "https://example.com/laptop.jpg",
        },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      expect(getProducts()).toEqual(savedProducts);
    });

    it("should return an empty array when an empty catalogue is saved", () => {
      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify([])
      );

      expect(getProducts()).toEqual([]);
    });

    it("should preserve custom products", () => {
      const customProducts = [
        {
          id: 101,
          name: "Custom Laptop",
          price: 75000,
          image: "https://example.com/custom.jpg",
        },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(customProducts)
      );

      expect(getProducts()).toEqual(customProducts);
    });
  });

  describe("Legacy Catalogue Migration", () => {
    it("should upgrade the old 8-product catalogue to 40 products", () => {
      const legacyProducts = defaultProducts
        .slice(0, 8)
        .map((product) => ({
          ...product,
          image: "https://example.com/old-image.jpg",
        }));

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(legacyProducts)
      );

      expect(getProducts()).toHaveLength(40);
    });

    it("should preserve saved product details during migration", () => {
      const legacyProducts = defaultProducts
        .slice(0, 8)
        .map((product) => ({
          ...product,
          name: `Updated ${product.name}`,
          price: product.price - 1000,
          image: "https://example.com/old-image.jpg",
        }));

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(legacyProducts)
      );

      const result = getProducts();

      expect(result[0].name).toBe(
        `Updated ${defaultProducts[0].name}`
      );

      expect(result[0].price).toBe(
        defaultProducts[0].price - 1000
      );
    });

    it("should replace old images with default product images during migration", () => {
      const legacyProducts = defaultProducts
        .slice(0, 8)
        .map((product) => ({
          ...product,
          image: "https://example.com/old-image.jpg",
        }));

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(legacyProducts)
      );

      const result = getProducts();

      expect(result[0].image).toBe(
        defaultProducts[0].image
      );
    });

    it("should save the upgraded catalogue in localStorage", () => {
      const legacyProducts = defaultProducts.slice(0, 8);

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(legacyProducts)
      );

      getProducts();

      const saved = JSON.parse(
        localStorage.getItem(PRODUCT_STORAGE_KEY)
      );

      expect(saved).toHaveLength(40);
    });
  });

  describe("Product Image Refresh", () => {
    it("should refresh missing product images", () => {
      const savedProducts = [
        {
          ...defaultProducts[0],
          image: "",
        },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      const result = getProducts();

      expect(result[0].image).toBe(
        defaultProducts[0].image
      );
    });

    it("should refresh loremflickr images", () => {
      const savedProducts = [
        {
          ...defaultProducts[0],
          image: "https://loremflickr.com/900/700/laptop",
        },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      const result = getProducts();

      expect(result[0].image).toBe(
        defaultProducts[0].image
      );
    });

    it("should preserve valid custom image URLs", () => {
      const customImage =
        "https://example.com/my-laptop.jpg";

      const savedProducts = [
        {
          ...defaultProducts[0],
          image: customImage,
        },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      const result = getProducts();

      expect(result[0].image).toBe(customImage);
    });

    it("should save refreshed images back to localStorage", () => {
      const savedProducts = [
        {
          ...defaultProducts[0],
          image: "",
        },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      getProducts();

      const updated = JSON.parse(
        localStorage.getItem(PRODUCT_STORAGE_KEY)
      );

      expect(updated[0].image).toBe(
        defaultProducts[0].image
      );
    });
  });

  describe("Invalid Storage Data", () => {
    it("should return default products when JSON is invalid", () => {
      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        "{invalid json}"
      );

      expect(getProducts()).toEqual(defaultProducts);
    });

    it("should return default products when saved data is not an array", () => {
      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify({ name: "Invalid Catalogue" })
      );

      expect(getProducts()).toEqual(defaultProducts);
    });

    it("should handle localStorage read errors", () => {
      vi.spyOn(
        Storage.prototype,
        "getItem"
      ).mockImplementation(() => {
        throw new Error("Storage read failed");
      });

      expect(getProducts()).toEqual(defaultProducts);
    });

    it("should handle localStorage write errors during migration", () => {
      const legacyProducts = defaultProducts.slice(0, 8);

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(legacyProducts)
      );

      vi.spyOn(
        Storage.prototype,
        "setItem"
      ).mockImplementation(() => {
        throw new Error("Storage write failed");
      });

      expect(getProducts()).toHaveLength(40);
    });
  });

  describe("Products Proxy", () => {
    it("should return the current products through the Proxy", () => {
      expect(products.length).toBe(40);
    });

    it("should support array indexing", () => {
      expect(products[0].id).toBe(defaultProducts[0].id);
    });

    it("should support array methods such as map", () => {
      const names = products.map(
        (product) => product.name
      );

      expect(names).toHaveLength(40);
      expect(names[0]).toBe(defaultProducts[0].name);
    });

    it("should support array filtering", () => {
      const gamingProducts = products.filter(
        (product) => product.category === "Gaming Laptop"
      );

      expect(gamingProducts.length).toBeGreaterThan(0);
    });

    it("should support the in operator", () => {
      expect("0" in products).toBe(true);
    });

    it("should use updated localStorage data on subsequent access", () => {
      const updatedProducts = [
        {
          id: 101,
          name: "Updated Laptop",
          price: 65000,
          image: "https://example.com/updated.jpg",
        },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(updatedProducts)
      );

      expect(products.length).toBe(1);
      expect(products[0].name).toBe("Updated Laptop");
    });

    it("should pass the current products array to the map callback", () => {
      const currentProducts = getProducts();

      const callbackArrays = products.map(
        (_product, _index, array) => array
      );

      expect(callbackArrays).toHaveLength(
        currentProducts.length
      );

      callbackArrays.forEach((array) => {
        expect(array).toBe(currentProducts);
      });
    });
  });
});
