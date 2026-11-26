
import { useEffect, useState } from "react";
import * as productData from "../data/products";

const PRODUCT_STORAGE_KEY = "laptophub_admin_products";

/**
 * Reads the current product catalogue.
 * Uses getProducts when available and supports the existing
 * default export for compatibility with tests and other imports.
 */
function readCatalogue() {
  try {
    const catalogue =
      typeof productData.getProducts === "function"
        ? productData.getProducts()
        : productData.default;

    return Array.isArray(catalogue) ? [...catalogue] : [];
  } catch (error) {
    console.error(
      "Could not load the LaptopHub product catalogue:",
      error
    );

    return [];
  }
}

function useProducts() {
  const [catalogue, setCatalogue] = useState(readCatalogue);

  useEffect(() => {
    const refreshProducts = () => {
      setCatalogue(readCatalogue());
    };

    const handleStorage = (event) => {
      // Ignore unrelated localStorage changes.
      // A null key means storage.clear() was called.
      if (
        event.key === null ||
        event.key === PRODUCT_STORAGE_KEY
      ) {
        refreshProducts();
      }
    };

    window.addEventListener("storage", handleStorage);

    window.addEventListener(
      "laptophub:products-updated",
      refreshProducts
    );

    return () => {
      window.removeEventListener("storage", handleStorage);

      window.removeEventListener(
        "laptophub:products-updated",
        refreshProducts
      );
    };
  }, []);

  return catalogue;
}

export default useProducts;
