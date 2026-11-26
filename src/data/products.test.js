
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

import products, {
  PRODUCT_STORAGE_KEY,
  initialProducts,
  getProducts,
} from "./products";

import defaultProducts from "./defaultProducts";

describe("products", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe("PRODUCT_STORAGE_KEY", () => {
    it("should use the correct localStorage key", () => {
      expect(PRODUCT_STORAGE_KEY).toBe("laptophub_admin_products");
    });
  });

  describe("initialProducts", () => {
    it("should reference the default products", () => {
      expect(initialProducts).toBe(defaultProducts);
    });

    it("should be an array", () => {
      expect(Array.isArray(initialProducts)).toBe(true);
    });

    it("should contain the default catalogue", () => {
      expect(initialProducts).toEqual(defaultProducts);
    });
  });

  describe("getProducts", () => {
    it("should return default products when localStorage is empty", () => {
      expect(getProducts()).toBe(initialProducts);
    });

    it("should read products from localStorage", () => {
      const savedProducts = [
        {
          id: 101,
          name: "Test Laptop",
          price: 50000,
        },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      expect(getProducts()).toEqual(savedProducts);
    });

    it("should return an array saved by the Admin catalogue", () => {
      const adminProducts = [
        {
          id: 201,
          name: "Admin Added Laptop",
          price: 75000,
        },
        {
          id: 202,
          name: "Another Admin Laptop",
          price: 85000,
        },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(adminProducts)
      );

      expect(getProducts()).toEqual(adminProducts);
    });

    it("should return an empty array when an empty array is saved", () => {
      localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify([]));

      expect(getProducts()).toEqual([]);
    });

    it("should return default products when stored data is not an array", () => {
      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify({ id: 1, name: "Invalid Catalogue" })
      );

      expect(getProducts()).toBe(initialProducts);
    });

    it("should return default products when stored data is null", () => {
      localStorage.setItem(PRODUCT_STORAGE_KEY, "null");

      expect(getProducts()).toBe(initialProducts);
    });

    it("should return default products when stored data is a string", () => {
      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify("invalid products")
      );

      expect(getProducts()).toBe(initialProducts);
    });

    it("should return default products when stored JSON is invalid", () => {
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      localStorage.setItem(PRODUCT_STORAGE_KEY, "{invalid-json");

      expect(getProducts()).toBe(initialProducts);
      expect(consoleError).toHaveBeenCalledWith(
        "Could not load LaptopHub products:",
        expect.any(SyntaxError)
      );
    });

    it("should return default products when localStorage access throws an error", () => {
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("Storage unavailable");
      });

      expect(getProducts()).toBe(initialProducts);
      expect(consoleError).toHaveBeenCalledWith(
        "Could not load LaptopHub products:",
        expect.any(Error)
      );
    });

    it("should read the latest saved catalogue on every call", () => {
      const firstCatalogue = [
        { id: 1, name: "First Laptop", price: 40000 },
      ];

      const secondCatalogue = [
        { id: 2, name: "Second Laptop", price: 60000 },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(firstCatalogue)
      );

      expect(getProducts()).toEqual(firstCatalogue);

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(secondCatalogue)
      );

      expect(getProducts()).toEqual(secondCatalogue);
    });
  });

  describe("default products Proxy", () => {
    it("should export the products catalogue as an array-like object", () => {
      expect(Array.isArray(products)).toBe(true);
    });

    it("should return the default catalogue when localStorage is empty", () => {
      expect(products.length).toBe(initialProducts.length);
    });

    it("should return the latest catalogue length from localStorage", () => {
      const savedProducts = [
        { id: 1, name: "Laptop One" },
        { id: 2, name: "Laptop Two" },
        { id: 3, name: "Laptop Three" },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      expect(products.length).toBe(3);
    });

    it("should return the latest product at an array index", () => {
      const savedProducts = [
        { id: 101, name: "Admin Laptop", price: 70000 },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      expect(products[0]).toEqual(savedProducts[0]);
    });

    it("should return undefined for an unavailable product index", () => {
      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify([{ id: 1, name: "Only Laptop" }])
      );

      expect(products[5]).toBeUndefined();
    });

    it("should support array methods such as map", () => {
      const savedProducts = [
        { id: 1, name: "Laptop One" },
        { id: 2, name: "Laptop Two" },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      const names = products.map((product) => product.name);

      expect(names).toEqual(["Laptop One", "Laptop Two"]);
    });

    it("should support array methods such as filter", () => {
      const savedProducts = [
        { id: 1, name: "Gaming Laptop", category: "Gaming" },
        { id: 2, name: "Student Laptop", category: "Student" },
        { id: 3, name: "Another Gaming Laptop", category: "Gaming" },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      const gamingProducts = products.filter(
        (product) => product.category === "Gaming"
      );

      expect(gamingProducts).toHaveLength(2);
      expect(gamingProducts[0].name).toBe("Gaming Laptop");
    });

    it("should support array methods such as find", () => {
      const savedProducts = [
        { id: 1, name: "HP Laptop" },
        { id: 2, name: "Dell Laptop" },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      expect(products.find((product) => product.id === 2)).toEqual(
        savedProducts[1]
      );
    });

    it("should support array methods such as some", () => {
      const savedProducts = [
        { id: 1, name: "HP Laptop" },
        { id: 2, name: "Dell Laptop" },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      expect(
        products.some((product) => product.name === "Dell Laptop")
      ).toBe(true);
    });

    it("should support array methods such as reduce", () => {
      const savedProducts = [
        { id: 1, price: 40000 },
        { id: 2, price: 60000 },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      const total = products.reduce(
        (sum, product) => sum + product.price,
        0
      );

      expect(total).toBe(100000);
    });

    it("should bind array methods to the latest catalogue", () => {
      const savedProducts = [
        { id: 1, name: "Admin Laptop" },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      const mappedProducts = products.map((product) => product.name);

      expect(mappedProducts).toEqual(["Admin Laptop"]);
    });

    it("should return the latest catalogue when checking a property with in", () => {
      const savedProducts = [
        { id: 1, name: "Admin Laptop" },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(savedProducts)
      );

      expect("0" in products).toBe(true);
      expect("1" in products).toBe(false);
    });

    it("should fall back to default products when stored data is invalid", () => {
      localStorage.setItem(PRODUCT_STORAGE_KEY, "{invalid");

      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(products.length).toBe(initialProducts.length);
    });

    it("should reflect catalogue changes without re-importing the module", () => {
      const firstCatalogue = [
        { id: 1, name: "First Admin Laptop" },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(firstCatalogue)
      );

      expect(products[0].name).toBe("First Admin Laptop");

      const updatedCatalogue = [
        { id: 2, name: "Updated Admin Laptop" },
        { id: 3, name: "New Admin Laptop" },
      ];

      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(updatedCatalogue)
      );

      expect(products.length).toBe(2);
      expect(products[0].name).toBe("Updated Admin Laptop");
      expect(products[1].name).toBe("New Admin Laptop");
    });
  });
});
