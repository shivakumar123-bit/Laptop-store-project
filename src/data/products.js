
import defaultProducts from "./defaultProducts";

export const PRODUCT_STORAGE_KEY = "laptophub_admin_products";
export const initialProducts = defaultProducts;

const LEGACY_DEFAULT_IDS = new Set([1, 2, 3, 4, 5, 6, 7, 8]);

export function getProducts() {
  try {
    const savedProducts = localStorage.getItem(PRODUCT_STORAGE_KEY);

    if (savedProducts !== null) {
      const parsedProducts = JSON.parse(savedProducts);

      if (Array.isArray(parsedProducts)) {
        const isLegacyCatalogue =
          parsedProducts.length === 8 &&
          parsedProducts.every((product) =>
            LEGACY_DEFAULT_IDS.has(Number(product.id))
          );

        if (isLegacyCatalogue) {
          const savedById = new Map(
            parsedProducts.map((product) => [
              Number(product.id),
              product,
            ])
          );

          const upgraded = initialProducts.map((product) => {
            const savedProduct = savedById.get(product.id);

            if (!savedProduct) return product;

            return {
              ...product,
              ...savedProduct,
              image: product.image,
            };
          });

          localStorage.setItem(
            PRODUCT_STORAGE_KEY,
            JSON.stringify(upgraded)
          );

          return upgraded;
        }

        const defaultById = new Map(
          initialProducts.map((product) => [
            Number(product.id),
            product,
          ])
        );

        let imagesUpdated = false;

        const refreshedProducts = parsedProducts.map((savedProduct) => {
          const defaultProduct = defaultById.get(
            Number(savedProduct?.id)
          );

          if (
            defaultProduct &&
            (
              !savedProduct.image ||
              savedProduct.image.includes("loremflickr.com")
            )
          ) {
            imagesUpdated = true;

            return {
              ...savedProduct,
              image: defaultProduct.image,
            };
          }

          return savedProduct;
        });

        if (imagesUpdated) {
          localStorage.setItem(
            PRODUCT_STORAGE_KEY,
            JSON.stringify(refreshedProducts)
          );
        }

        return refreshedProducts;
      }
    }
  } catch (error) {
    console.error(
      "Could not load LaptopHub products:",
      error
    );
  }

  return initialProducts;
}

const products = new Proxy(initialProducts, {
  get(target, property) {
    const currentProducts = getProducts();

    const value = Reflect.get(
      currentProducts,
      property,
      currentProducts
    );

    return typeof value === "function"
      ? value.bind(currentProducts)
      : value;
  },

  has(_target, property) {
    return property in getProducts();
  },
});

export default products;
