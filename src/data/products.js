
import defaultProducts from "./defaultProducts";

export const PRODUCT_STORAGE_KEY = "laptophub_admin_products";
export const initialProducts = defaultProducts;

export function getProducts() {
  try {
    const savedProducts = localStorage.getItem(PRODUCT_STORAGE_KEY);

    if (savedProducts) {
      const parsedProducts = JSON.parse(savedProducts);

      if (Array.isArray(parsedProducts)) {
        return parsedProducts;
      }
    }
  } catch (error) {
    console.error("Could not load LaptopHub products:", error);
  }

  return initialProducts;
}

// Keep the default import compatible with existing components while
// always reading the latest Admin catalogue from localStorage.
const products = new Proxy(initialProducts, {
  get(target, property) {
    const currentProducts = getProducts();
    const value = Reflect.get(currentProducts, property, currentProducts);

    return typeof value === "function"
      ? value.bind(currentProducts)
      : value;
  },

  has(_target, property) {
    return property in getProducts();
  },
});

export default products;
