
import { describe, it, expect } from "vitest";
import products from "./products";

describe("Products Data Tests", () => {

  // 1
  it("should export products as an array", () => {
    expect(Array.isArray(products)).toBe(true);
  });

  // 2
  it("should contain 9 products", () => {
    expect(products).toHaveLength(9);
  });

  // 3
  it("should have unique product IDs", () => {
    const ids = products.map((product) => product.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  // 4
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
      expect(product).toHaveProperty("specs");
      expect(product).toHaveProperty("trending");
      expect(product).toHaveProperty("featured");
      expect(product).toHaveProperty("flashSale");
    });
  });

  // 5
  it("should have valid product names", () => {
    products.forEach((product) => {
      expect(typeof product.name).toBe("string");
      expect(product.name.length).toBeGreaterThan(0);
    });
  });

  // 6
  it("should have valid product brands", () => {
    const brands = ["ASUS", "HP", "Lenovo", "Acer", "Dell", "Apple"];

    products.forEach((product) => {
      expect(brands).toContain(product.brand);
    });
  });

  // 7
  it("should have valid product categories", () => {
    const categories = ["Gaming", "Student", "Business", "MacBook"];

    products.forEach((product) => {
      expect(categories).toContain(product.category);
    });
  });

  // 8
  it("should have positive product prices", () => {
    products.forEach((product) => {
      expect(product.price).toBeGreaterThan(0);
    });
  });

  // 9
  it("should have old prices greater than current prices", () => {
    products.forEach((product) => {
      expect(product.oldPrice).toBeGreaterThan(product.price);
    });
  });

  // 10
  it("should have valid ratings between 0 and 5", () => {
    products.forEach((product) => {
      expect(product.rating).toBeGreaterThanOrEqual(0);
      expect(product.rating).toBeLessThanOrEqual(5);
    });
  });

  // 11
  it("should have non-negative review counts", () => {
    products.forEach((product) => {
      expect(product.reviews).toBeGreaterThanOrEqual(0);
    });
  });

  // 12
  it("should have valid image URLs", () => {
    products.forEach((product) => {
      expect(product.image).toMatch(/^https?:\/\//);
    });
  });

  // 13
  it("should have product specifications", () => {
    products.forEach((product) => {
      expect(typeof product.specs).toBe("string");
      expect(product.specs.length).toBeGreaterThan(0);
    });
  });

  // 14
  it("should have product badges", () => {
    products.forEach((product) => {
      expect(typeof product.badge).toBe("string");
      expect(product.badge.length).toBeGreaterThan(0);
    });
  });

  // 15
  it("should have boolean values for product flags", () => {
    products.forEach((product) => {
      expect(typeof product.trending).toBe("boolean");
      expect(typeof product.featured).toBe("boolean");
      expect(typeof product.flashSale).toBe("boolean");
    });
  });

  // 16
  it("should return featured products correctly", () => {
    const featuredProducts = products.filter(
      (product) => product.featured
    );

    expect(featuredProducts.length).toBe(5);
  });

  // 17
  it("should return trending products correctly", () => {
    const trendingProducts = products.filter(
      (product) => product.trending
    );

    expect(trendingProducts.length).toBe(5);
  });

  // 18
  it("should return flash sale products correctly", () => {
    const flashSaleProducts = products.filter(
      (product) => product.flashSale
    );

    expect(flashSaleProducts.length).toBe(3);
  });

  // 19
  it("should filter gaming laptops correctly", () => {
    const gamingProducts = products.filter(
      (product) => product.category === "Gaming"
    );

    expect(gamingProducts).toHaveLength(3);
  });

  // 20
  it("should find the ASUS TUF Gaming F15 product", () => {
    const product = products.find((item) => item.id === 1);

    expect(product).toBeDefined();
    expect(product.name).toBe("ASUS TUF Gaming F15");
    expect(product.brand).toBe("ASUS");
    expect(product.price).toBe(74999);
  });

});
