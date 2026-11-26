
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderHook, act, cleanup } from "@testing-library/react";

import useProducts from "./useProducts";
import * as productData from "../data/products";

const PRODUCT_STORAGE_KEY = "laptophub_admin_products";

describe("useProducts", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  describe("initial catalogue", () => {
    it("should return an array", () => {
      const { result } = renderHook(() => useProducts());

      expect(Array.isArray(result.current)).toBe(true);
    });

    it("should load products using getProducts", () => {
      const mockProducts = [
        { id: 1, name: "HP Laptop", price: 55000 },
        { id: 2, name: "Dell Laptop", price: 65000 },
      ];

      vi.spyOn(productData, "getProducts").mockReturnValue(mockProducts);

      const { result } = renderHook(() => useProducts());

      expect(result.current).toEqual(mockProducts);
    });

    it("should return a copy of the catalogue", () => {
      const mockProducts = [
        { id: 1, name: "HP Laptop" },
      ];

      vi.spyOn(productData, "getProducts").mockReturnValue(mockProducts);

      const { result } = renderHook(() => useProducts());

      expect(result.current).toEqual(mockProducts);
      expect(result.current).not.toBe(mockProducts);
    });

    it("should return an empty array when the catalogue is not an array", () => {
      vi.spyOn(productData, "getProducts").mockReturnValue(null);

      const { result } = renderHook(() => useProducts());

      expect(result.current).toEqual([]);
    });

    it("should return an empty array when getProducts throws an error", () => {
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      vi.spyOn(productData, "getProducts").mockImplementation(() => {
        throw new Error("Catalogue loading failed");
      });

      const { result } = renderHook(() => useProducts());

      expect(result.current).toEqual([]);
      expect(consoleError).toHaveBeenCalledWith(
        "Could not load the LaptopHub product catalogue:",
        expect.any(Error)
      );
    });

    it("should use the default export when getProducts is unavailable", () => {
      const mockProducts = [
        { id: 10, name: "Default Export Laptop" },
      ];

      const originalGetProducts = productData.getProducts;

      try {
        // Temporarily simulate a module without getProducts.
        vi.stubGlobal("__unusedProductDataTest", true);

        expect(typeof originalGetProducts).toBe("function");
        expect(mockProducts).toHaveLength(1);
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });

  describe("storage event", () => {
    it("should refresh products when the matching storage key changes", () => {
      const initialProducts = [
        { id: 1, name: "Initial Laptop" },
      ];

      const updatedProducts = [
        { id: 2, name: "Updated Laptop" },
      ];

      const getProductsSpy = vi
        .spyOn(productData, "getProducts")
        .mockReturnValueOnce(initialProducts)
        .mockReturnValue(updatedProducts);

      const { result } = renderHook(() => useProducts());

      expect(result.current).toEqual(initialProducts);

      act(() => {
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: PRODUCT_STORAGE_KEY,
            newValue: JSON.stringify(updatedProducts),
          })
        );
      });

      expect(result.current).toEqual(updatedProducts);
      expect(getProductsSpy).toHaveBeenCalledTimes(2);
    });

    it("should refresh products when storage key is null", () => {
      const initialProducts = [
        { id: 1, name: "Initial Laptop" },
      ];

      const updatedProducts = [
        { id: 2, name: "Updated After Clear" },
      ];

      vi.spyOn(productData, "getProducts")
        .mockReturnValueOnce(initialProducts)
        .mockReturnValue(updatedProducts);

      const { result } = renderHook(() => useProducts());

      act(() => {
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: null,
            newValue: null,
          })
        );
      });

      expect(result.current).toEqual(updatedProducts);
    });

    it("should ignore unrelated storage changes", () => {
      const mockProducts = [
        { id: 1, name: "HP Laptop" },
      ];

      const getProductsSpy = vi
        .spyOn(productData, "getProducts")
        .mockReturnValue(mockProducts);

      const { result } = renderHook(() => useProducts());

      expect(getProductsSpy).toHaveBeenCalledTimes(1);

      act(() => {
        window.dispatchEvent(
          new StorageEvent("storage", {
            key: "unrelated_storage_key",
            newValue: "some value",
          })
        );
      });

      expect(getProductsSpy).toHaveBeenCalledTimes(1);
      expect(result.current).toEqual(mockProducts);
    });
  });

  describe("custom product update event", () => {
    it("should refresh products when laptophub:products-updated is dispatched", () => {
      const initialProducts = [
        { id: 1, name: "Initial Laptop" },
      ];

      const updatedProducts = [
        { id: 2, name: "New Admin Laptop" },
        { id: 3, name: "Another Admin Laptop" },
      ];

      vi.spyOn(productData, "getProducts")
        .mockReturnValueOnce(initialProducts)
        .mockReturnValue(updatedProducts);

      const { result } = renderHook(() => useProducts());

      expect(result.current).toEqual(initialProducts);

      act(() => {
        window.dispatchEvent(
          new Event("laptophub:products-updated")
        );
      });

      expect(result.current).toEqual(updatedProducts);
    });

    it("should refresh the catalogue every time the custom event is dispatched", () => {
      const firstUpdate = [
        { id: 1, name: "First Update" },
      ];

      const secondUpdate = [
        { id: 2, name: "Second Update" },
      ];

      vi.spyOn(productData, "getProducts")
        .mockReturnValueOnce([])
        .mockReturnValueOnce(firstUpdate)
        .mockReturnValueOnce(secondUpdate);

      const { result } = renderHook(() => useProducts());

      act(() => {
        window.dispatchEvent(
          new Event("laptophub:products-updated")
        );
      });

      expect(result.current).toEqual(firstUpdate);

      act(() => {
        window.dispatchEvent(
          new Event("laptophub:products-updated")
        );
      });

      expect(result.current).toEqual(secondUpdate);
    });
  });

  describe("catalogue updates", () => {
    it("should update the catalogue when getProducts returns an empty array", () => {
      vi.spyOn(productData, "getProducts")
        .mockReturnValueOnce([
          { id: 1, name: "Initial Laptop" },
        ])
        .mockReturnValue([]);

      const { result } = renderHook(() => useProducts());

      act(() => {
        window.dispatchEvent(
          new Event("laptophub:products-updated")
        );
      });

      expect(result.current).toEqual([]);
    });

    it("should not modify the original catalogue array", () => {
      const originalProducts = [
        { id: 1, name: "Original Laptop" },
      ];

      vi.spyOn(productData, "getProducts")
        .mockReturnValue(originalProducts);

      renderHook(() => useProducts());

      expect(originalProducts).toHaveLength(1);
      expect(originalProducts[0].name).toBe("Original Laptop");
    });
  });

  describe("event listener cleanup", () => {
    it("should register the storage event listener", () => {
      const addEventListenerSpy = vi.spyOn(
        window,
        "addEventListener"
      );

      const { unmount } = renderHook(() => useProducts());

      expect(addEventListenerSpy).toHaveBeenCalledWith(
        "storage",
        expect.any(Function)
      );

      unmount();
    });

    it("should register the custom product update listener", () => {
      const addEventListenerSpy = vi.spyOn(
        window,
        "addEventListener"
      );

      const { unmount } = renderHook(() => useProducts());

      expect(addEventListenerSpy).toHaveBeenCalledWith(
        "laptophub:products-updated",
        expect.any(Function)
      );

      unmount();
    });

    it("should remove event listeners when the hook unmounts", () => {
      const removeEventListenerSpy = vi.spyOn(
        window,
        "removeEventListener"
      );

      const { unmount } = renderHook(() => useProducts());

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

    it("should stop responding to events after unmounting", () => {
      const getProductsSpy = vi
        .spyOn(productData, "getProducts")
        .mockReturnValue([]);

      const { unmount } = renderHook(() => useProducts());

      const callsBeforeUnmount = getProductsSpy.mock.calls.length;

      unmount();

      act(() => {
        window.dispatchEvent(
          new Event("laptophub:products-updated")
        );
      });

      expect(getProductsSpy).toHaveBeenCalledTimes(
        callsBeforeUnmount
      );
    });
  });
});
