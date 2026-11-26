
import { describe, it, expect } from "vitest";
import products from "./defaultProducts";

describe("LaptopHub Product Catalogue", () => {
  it("should contain exactly 40 products", () => {
    expect(products).toHaveLength(40);
  });

  it("should have unique product IDs", () => {
    const ids = products.map((product) => product.id);

    expect(new Set(ids).size).toBe(products.length);
  });

  it("should have unique product names", () => {
    const names = products.map((product) => product.name);

    expect(new Set(names).size).toBe(products.length);
  });

  it("should have unique product images", () => {
    const images = products.map((product) => product.image);

    expect(new Set(images).size).toBe(products.length);
  });

  it("should contain valid HTTPS image URLs", () => {
    products.forEach((product) => {
      expect(product.image).toMatch(/^https:\/\//);
      expect(product.image).toContain("images.unsplash.com");
    });
  });

  it("should contain 10 products in each category", () => {
    const categories = [
      "Gaming Laptop",
      "Student Laptop",
      "Business Laptop",
      "MacBook",
    ];

    categories.forEach((category) => {
      const categoryProducts = products.filter(
        (product) => product.category === category
      );

      expect(categoryProducts).toHaveLength(10);
    });
  });

  it("should contain all required product properties", () => {
    products.forEach((product) => {
      expect(product).toHaveProperty("id");
      expect(product).toHaveProperty("name");
      expect(product).toHaveProperty("brand");
      expect(product).toHaveProperty("category");
      expect(product).toHaveProperty("price");
      expect(product).toHaveProperty("oldPrice");
      expect(product).toHaveProperty("rating");
      expect(product).toHaveProperty("reviews");
      expect(product).toHaveProperty("badge");
      expect(product).toHaveProperty("image");
      expect(product).toHaveProperty("description");
      expect(product).toHaveProperty("specs");
      expect(product).toHaveProperty("features");
    });
  });

  it("should have valid product prices", () => {
    products.forEach((product) => {
      expect(typeof product.price).toBe("number");
      expect(typeof product.oldPrice).toBe("number");

      expect(product.price).toBeGreaterThan(0);
      expect(product.oldPrice).toBeGreaterThan(product.price);
    });
  });

  it("should have ratings between 1 and 5", () => {
    products.forEach((product) => {
      expect(product.rating).toBeGreaterThanOrEqual(1);
      expect(product.rating).toBeLessThanOrEqual(5);
    });
  });

  it("should have valid review counts", () => {
    products.forEach((product) => {
      expect(Number.isInteger(product.reviews)).toBe(true);
      expect(product.reviews).toBeGreaterThan(0);
    });
  });

  it("should contain all required specifications", () => {
    const requiredSpecs = [
      "processor",
      "ram",
      "storage",
      "display",
      "graphics",
      "operatingSystem",
      "battery",
      "weight",
    ];

    products.forEach((product) => {
      requiredSpecs.forEach((spec) => {
        expect(product.specs).toHaveProperty(spec);
        expect(product.specs[spec]).toBeTruthy();
      });
    });
  });

  it("should contain at least three product features", () => {
    products.forEach((product) => {
      expect(Array.isArray(product.features)).toBe(true);
      expect(product.features.length).toBeGreaterThanOrEqual(3);
    });
  });

  it("should have valid product descriptions", () => {
    products.forEach((product) => {
      expect(typeof product.description).toBe("string");
      expect(product.description.length).toBeGreaterThan(20);
    });
  });

  it("should have valid homepage section flags", () => {
    products.forEach((product) => {
      expect(typeof product.featured).toBe("boolean");
      expect(typeof product.trending).toBe("boolean");
      expect(typeof product.flashSale).toBe("boolean");
    });
  });

  it("should contain at least one featured product", () => {
    const featuredProducts = products.filter(
      (product) => product.featured
    );

    expect(featuredProducts.length).toBeGreaterThan(0);
  });

  it("should contain at least one trending product", () => {
    const trendingProducts = products.filter(
      (product) => product.trending
    );

    expect(trendingProducts.length).toBeGreaterThan(0);
  });

  it("should contain at least one flash sale product", () => {
    const flashSaleProducts = products.filter(
      (product) => product.flashSale
    );

    expect(flashSaleProducts.length).toBeGreaterThan(0);
  });
});
