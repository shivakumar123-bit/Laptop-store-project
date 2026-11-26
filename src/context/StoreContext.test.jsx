
import React from "react";
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

import {
  render,
  act,
  cleanup,
} from "@testing-library/react";

import "@testing-library/jest-dom/vitest";

import {
  StoreProvider,
  useStore,
} from "./StoreContext";

const STORAGE_KEYS = {
  cart: "laptophub_cart",
  wishlist: "laptophub_wishlist",
  compare: "laptophub_compare",
  orders: "laptophub_orders",
  user: "laptophub_user",
};

const product1 = {
  id: 1,
  name: "ASUS TUF Gaming F15",
  brand: "ASUS",
  price: 74999,
  quantity: 1,
};

const product2 = {
  id: 2,
  name: "HP Pavilion 15",
  brand: "HP",
  price: 59999,
  quantity: 1,
};

const product3 = {
  id: 3,
  name: "Dell Inspiron 15",
  brand: "Dell",
  price: 65000,
};

const product4 = {
  id: 4,
  name: "Lenovo IdeaPad",
  brand: "Lenovo",
  price: 55000,
};

const product5 = {
  id: 5,
  name: "Acer Aspire 5",
  brand: "Acer",
  price: 45000,
};

let currentStore;

function StoreConsumer() {
  currentStore = useStore();
  return null;
}

function renderStore() {
  return render(
    <StoreProvider>
      <StoreConsumer />
    </StoreProvider>
  );
}

function saveStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

describe("StoreContext", () => {
  beforeEach(() => {
    localStorage.clear();
    currentStore = null;
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  // Provider and initial state

  describe("StoreProvider", () => {
    it("should render without crashing", () => {
      expect(() => renderStore()).not.toThrow();
    });

    it("should initialize an empty cart", () => {
      renderStore();

      expect(currentStore.cart).toEqual([]);
    });

    it("should initialize an empty wishlist", () => {
      renderStore();

      expect(currentStore.wishlist).toEqual([]);
    });

    it("should initialize an empty comparison list", () => {
      renderStore();

      expect(currentStore.compare).toEqual([]);
    });

    it("should initialize an empty orders list", () => {
      renderStore();

      expect(currentStore.orders).toEqual([]);
    });

    it("should initialize user as null", () => {
      renderStore();

      expect(currentStore.user).toBeNull();
    });

    it("should initialize authentication as false", () => {
      renderStore();

      expect(currentStore.isAuthenticated).toBe(false);
    });

    it("should initialize an empty message", () => {
      renderStore();

      expect(currentStore.message).toBe("");
    });

    it("should expose setMessage as a function", () => {
      renderStore();

      expect(typeof currentStore.setMessage).toBe("function");
    });
  });

  // localStorage initialization and persistence

  describe("localStorage", () => {
    it("should load cart data from localStorage", () => {
      saveStorage(STORAGE_KEYS.cart, [product1]);

      renderStore();

      expect(currentStore.cart).toEqual([product1]);
    });

    it("should load wishlist data from localStorage", () => {
      saveStorage(STORAGE_KEYS.wishlist, [product1]);

      renderStore();

      expect(currentStore.wishlist).toEqual([product1]);
    });

    it("should load comparison data from localStorage", () => {
      saveStorage(STORAGE_KEYS.compare, [product2]);

      renderStore();

      expect(currentStore.compare).toEqual([product2]);
    });

    it("should load orders from localStorage", () => {
      const orders = [
        {
          id: "LH100",
          items: [product1],
        },
      ];

      saveStorage(STORAGE_KEYS.orders, orders);

      renderStore();

      expect(currentStore.orders).toEqual(orders);
    });

    it("should load the logged-in user from localStorage", () => {
      const user = {
        name: "Test User",
        email: "test@example.com",
        phone: "9876543210",
      };

      saveStorage(STORAGE_KEYS.user, user);

      renderStore();

      expect(currentStore.user).toEqual(user);
      expect(currentStore.isAuthenticated).toBe(true);
    });

    it("should persist cart data to localStorage", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1);
      });

      expect(
        JSON.parse(localStorage.getItem(STORAGE_KEYS.cart))
      ).toEqual([
        {
          ...product1,
          quantity: 1,
        },
      ]);
    });

    it("should persist wishlist data to localStorage", () => {
      renderStore();

      act(() => {
        currentStore.toggleWishlist(product1);
      });

      expect(
        JSON.parse(localStorage.getItem(STORAGE_KEYS.wishlist))
      ).toEqual([product1]);
    });

    it("should persist comparison data to localStorage", () => {
      renderStore();

      act(() => {
        currentStore.toggleCompare(product1);
      });

      expect(
        JSON.parse(localStorage.getItem(STORAGE_KEYS.compare))
      ).toEqual([product1]);
    });

    it("should persist orders to localStorage", () => {
      renderStore();

      act(() => {
        currentStore.placeOrder({
          items: [product1],
        });
      });

      const savedOrders = JSON.parse(
        localStorage.getItem(STORAGE_KEYS.orders)
      );

      expect(savedOrders).toHaveLength(1);
      expect(savedOrders[0].items).toEqual([product1]);
    });

    it("should use fallback values when storage contains invalid JSON", () => {
      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      localStorage.setItem(STORAGE_KEYS.cart, "{invalid json");

      renderStore();

      expect(currentStore.cart).toEqual([]);
      expect(consoleError).toHaveBeenCalled();
    });

    it("should use null as the fallback for invalid user storage", () => {
      vi.spyOn(console, "error").mockImplementation(() => {});

      localStorage.setItem(STORAGE_KEYS.user, "{invalid json");

      renderStore();

      expect(currentStore.user).toBeNull();
      expect(currentStore.isAuthenticated).toBe(false);
    });
  });

  // Authentication

  describe("Authentication", () => {
    it("should login with valid user details", () => {
      renderStore();

      let result;

      act(() => {
        result = currentStore.login({
          name: "Shiva",
          email: "shiva@example.com",
          phone: "9876543210",
        });
      });

      expect(result).toBe(true);
      expect(currentStore.isAuthenticated).toBe(true);
      expect(currentStore.user).toEqual({
        name: "Shiva",
        email: "shiva@example.com",
        phone: "9876543210",
      });
    });

    it("should save logged-in user details to localStorage", () => {
      renderStore();

      act(() => {
        currentStore.login({
          name: "Shiva",
          email: "shiva@example.com",
        });
      });

      expect(
        JSON.parse(localStorage.getItem(STORAGE_KEYS.user))
      ).toEqual({
        name: "Shiva",
        email: "shiva@example.com",
        phone: "",
      });
    });

    it("should use the default name when name is missing", () => {
      renderStore();

      act(() => {
        currentStore.login({
          email: "test@example.com",
        });
      });

      expect(currentStore.user.name).toBe("LaptopHub User");
    });

    it("should use an empty phone number when phone is missing", () => {
      renderStore();

      act(() => {
        currentStore.login({
          name: "Test User",
          email: "test@example.com",
        });
      });

      expect(currentStore.user.phone).toBe("");
    });

    it("should reject login when user data is missing", () => {
      renderStore();

      let result;

      act(() => {
        result = currentStore.login(null);
      });

      expect(result).toBe(false);
      expect(currentStore.user).toBeNull();
    });

    it("should reject login when email is missing", () => {
      renderStore();

      let result;

      act(() => {
        result = currentStore.login({
          name: "Test User",
        });
      });

      expect(result).toBe(false);
      expect(currentStore.isAuthenticated).toBe(false);
    });

    it("should set a successful login message", () => {
      renderStore();

      act(() => {
        currentStore.login({
          email: "test@example.com",
        });
      });

      expect(currentStore.message).toBe("Login successful");
    });

    it("should update user details", () => {
      renderStore();

      act(() => {
        currentStore.login({
          name: "Old Name",
          email: "test@example.com",
        });
      });

      act(() => {
        currentStore.updateUser({
          name: "New Name",
          email: "test@example.com",
          phone: "9999999999",
        });
      });

      expect(currentStore.user).toEqual({
        name: "New Name",
        email: "test@example.com",
        phone: "9999999999",
      });
    });

    it("should reject profile updates without user data", () => {
      renderStore();

      let result;

      act(() => {
        result = currentStore.updateUser(null);
      });

      expect(result).toBe(false);
    });

    it("should reject profile updates without an email", () => {
      renderStore();

      let result;

      act(() => {
        result = currentStore.updateUser({
          name: "Test User",
        });
      });

      expect(result).toBe(false);
    });

    it("should set a profile updated message", () => {
      renderStore();

      act(() => {
        currentStore.updateUser({
          name: "Test User",
          email: "test@example.com",
        });
      });

      expect(currentStore.message).toBe(
        "Profile updated successfully"
      );
    });

    it("should persist updated user details", () => {
      renderStore();

      act(() => {
        currentStore.updateUser({
          name: "Updated User",
          email: "updated@example.com",
        });
      });

      expect(
        JSON.parse(localStorage.getItem(STORAGE_KEYS.user))
      ).toEqual(currentStore.user);
    });

    it("should logout the current user", () => {
      renderStore();

      act(() => {
        currentStore.login({
          name: "Test User",
          email: "test@example.com",
        });
      });

      act(() => {
        currentStore.logout();
      });

      expect(currentStore.user).toBeNull();
      expect(currentStore.isAuthenticated).toBe(false);
    });

    it("should remove user data from localStorage after logout", () => {
      renderStore();

      act(() => {
        currentStore.login({
          email: "test@example.com",
        });
      });

      act(() => {
        currentStore.logout();
      });

      expect(
        localStorage.getItem(STORAGE_KEYS.user)
      ).toBeNull();
    });

    it("should set the logout message", () => {
      renderStore();

      act(() => {
        currentStore.logout();
      });

      expect(currentStore.message).toBe(
        "You have been logged out"
      );
    });
  });

  // Cart

  describe("Cart", () => {
    it("should add a product to the cart", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1);
      });

      expect(currentStore.cart).toHaveLength(1);
      expect(currentStore.cart[0].id).toBe(product1.id);
    });

    it("should add a product with the default quantity of one", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1);
      });

      expect(currentStore.cart[0].quantity).toBe(1);
    });

    it("should add a product with a specified quantity", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1, 3);
      });

      expect(currentStore.cart[0].quantity).toBe(3);
    });

    it("should reject a null product", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(null);
      });

      expect(currentStore.cart).toEqual([]);
    });

    it("should reject a product without an ID", () => {
      renderStore();

      act(() => {
        currentStore.addToCart({
          name: "Invalid Product",
        });
      });

      expect(currentStore.cart).toEqual([]);
    });

    it("should clamp quantity to a minimum of one", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1, 0);
      });

      expect(currentStore.cart[0].quantity).toBe(1);
    });

    it("should clamp quantity to a maximum of ten", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1, 20);
      });

      expect(currentStore.cart[0].quantity).toBe(10);
    });

    it("should add to the existing quantity when the same product is added again", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1, 2);
      });

      act(() => {
        currentStore.addToCart(product1, 3);
      });

      expect(currentStore.cart).toHaveLength(1);
      expect(currentStore.cart[0].quantity).toBe(5);
    });

    it("should not allow an existing product quantity above ten", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1, 8);
      });

      act(() => {
        currentStore.addToCart(product1, 5);
      });

      expect(currentStore.cart[0].quantity).toBe(10);
    });

    it("should add different products separately", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1);
        currentStore.addToCart(product2);
      });

      expect(currentStore.cart).toHaveLength(2);
    });

    it("should set the add-to-cart message", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1);
      });

      expect(currentStore.message).toBe(
        "ASUS TUF Gaming F15 added to cart"
      );
    });

    it("should remove a product from the cart", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1);
        currentStore.addToCart(product2);
      });

      act(() => {
        currentStore.removeFromCart(product1.id);
      });

      expect(currentStore.cart).toHaveLength(1);
      expect(currentStore.cart[0].id).toBe(product2.id);
    });

    it("should set a product removed message", () => {
      renderStore();

      act(() => {
        currentStore.removeFromCart(product1.id);
      });

      expect(currentStore.message).toBe(
        "Product removed from cart"
      );
    });

    it("should update product quantity", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1);
      });

      act(() => {
        currentStore.updateQuantity(product1.id, 5);
      });

      expect(currentStore.cart[0].quantity).toBe(5);
    });

    it("should clamp updated quantity to a minimum of one", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1);
        currentStore.updateQuantity(product1.id, 0);
      });

      expect(currentStore.cart[0].quantity).toBe(1);
    });

    it("should clamp updated quantity to a maximum of ten", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1);
        currentStore.updateQuantity(product1.id, 50);
      });

      expect(currentStore.cart[0].quantity).toBe(10);
    });

    it("should clear the cart", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1);
        currentStore.addToCart(product2);
      });

      act(() => {
        currentStore.clearCart();
      });

      expect(currentStore.cart).toEqual([]);
    });

    it("should calculate cart count correctly", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1, 2);
        currentStore.addToCart(product2, 3);
      });

      expect(currentStore.cartCount).toBe(5);
    });

    it("should calculate cart total correctly", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1, 2);
        currentStore.addToCart(product2, 1);
      });

      expect(currentStore.cartTotal).toBe(
        74999 * 2 + 59999
      );
    });

    it("should return zero cart count when cart is empty", () => {
      renderStore();

      expect(currentStore.cartCount).toBe(0);
    });

    it("should return zero cart total when cart is empty", () => {
      renderStore();

      expect(currentStore.cartTotal).toBe(0);
    });
  });

  // Wishlist

  describe("Wishlist", () => {
    it("should add a product to the wishlist", () => {
      renderStore();

      act(() => {
        currentStore.toggleWishlist(product1);
      });

      expect(currentStore.wishlist).toEqual([product1]);
    });

    it("should remove an existing product when toggled again", () => {
      renderStore();

      act(() => {
        currentStore.toggleWishlist(product1);
      });

      act(() => {
        currentStore.toggleWishlist(product1);
      });

      expect(currentStore.wishlist).toEqual([]);
    });

    it("should reject a null product", () => {
      renderStore();

      act(() => {
        currentStore.toggleWishlist(null);
      });

      expect(currentStore.wishlist).toEqual([]);
    });

    it("should reject a product without an ID", () => {
      renderStore();

      act(() => {
        currentStore.toggleWishlist({
          name: "Invalid Product",
        });
      });

      expect(currentStore.wishlist).toEqual([]);
    });

    it("should set an added-to-wishlist message", () => {
      renderStore();

      act(() => {
        currentStore.toggleWishlist(product1);
      });

      expect(currentStore.message).toBe(
        "Added to wishlist"
      );
    });

    it("should set a removed-from-wishlist message", () => {
      renderStore();

      act(() => {
        currentStore.toggleWishlist(product1);
      });

      act(() => {
        currentStore.toggleWishlist(product1);
      });

      expect(currentStore.message).toBe(
        "Removed from wishlist"
      );
    });

    it("should identify a wishlisted product", () => {
      renderStore();

      act(() => {
        currentStore.toggleWishlist(product1);
      });

      expect(
        currentStore.isWishlisted(product1.id)
      ).toBe(true);
    });

    it("should identify a product that is not wishlisted", () => {
      renderStore();

      expect(
        currentStore.isWishlisted(product1.id)
      ).toBe(false);
    });

    it("should remove a product using removeFromWishlist", () => {
      renderStore();

      act(() => {
        currentStore.toggleWishlist(product1);
        currentStore.removeFromWishlist(product1.id);
      });

      expect(currentStore.wishlist).toEqual([]);
    });

    it("should set a removal message when using removeFromWishlist", () => {
      renderStore();

      act(() => {
        currentStore.removeFromWishlist(product1.id);
      });

      expect(currentStore.message).toBe(
        "Removed from wishlist"
      );
    });

    it("should calculate wishlist count correctly", () => {
      renderStore();

      act(() => {
        currentStore.toggleWishlist(product1);
        currentStore.toggleWishlist(product2);
      });

      expect(currentStore.wishlistCount).toBe(2);
    });
  });

  // Compare

  describe("Compare", () => {
    it("should add a product to comparison", () => {
      renderStore();

      act(() => {
        currentStore.toggleCompare(product1);
      });

      expect(currentStore.compare).toEqual([product1]);
    });

    it("should remove a product when toggled again", () => {
      renderStore();

      act(() => {
        currentStore.toggleCompare(product1);
      });

      act(() => {
        currentStore.toggleCompare(product1);
      });

      expect(currentStore.compare).toEqual([]);
    });

    it("should reject a null product", () => {
      renderStore();

      act(() => {
        currentStore.toggleCompare(null);
      });

      expect(currentStore.compare).toEqual([]);
    });

    it("should reject a product without an ID", () => {
      renderStore();

      act(() => {
        currentStore.toggleCompare({
          name: "Invalid Product",
        });
      });

      expect(currentStore.compare).toEqual([]);
    });

    it("should allow up to four products in comparison", () => {
      renderStore();

      act(() => {
        currentStore.toggleCompare(product1);
        currentStore.toggleCompare(product2);
        currentStore.toggleCompare(product3);
        currentStore.toggleCompare(product4);
      });

      expect(currentStore.compare).toHaveLength(4);
    });

    it("should not allow more than four products", () => {
      renderStore();

      act(() => {
        currentStore.toggleCompare(product1);
        currentStore.toggleCompare(product2);
        currentStore.toggleCompare(product3);
        currentStore.toggleCompare(product4);
        currentStore.toggleCompare(product5);
      });

      expect(currentStore.compare).toHaveLength(4);
      expect(
        currentStore.compare.some(
          (item) => item.id === product5.id
        )
      ).toBe(false);
    });

    it("should display a message when comparison limit is reached", () => {
      renderStore();

      act(() => {
        currentStore.toggleCompare(product1);
        currentStore.toggleCompare(product2);
        currentStore.toggleCompare(product3);
        currentStore.toggleCompare(product4);
        currentStore.toggleCompare(product5);
      });

      expect(currentStore.message).toBe(
        "You can compare up to 4 laptops"
      );
    });

    it("should set an added-to-comparison message", () => {
      renderStore();

      act(() => {
        currentStore.toggleCompare(product1);
      });

      expect(currentStore.message).toBe(
        "Added to comparison"
      );
    });

    it("should set a removed-from-comparison message", () => {
      renderStore();

      act(() => {
        currentStore.toggleCompare(product1);
      });

      act(() => {
        currentStore.toggleCompare(product1);
      });

      expect(currentStore.message).toBe(
        "Removed from comparison"
      );
    });

    it("should remove a product using removeFromCompare", () => {
      renderStore();

      act(() => {
        currentStore.toggleCompare(product1);
        currentStore.toggleCompare(product2);
        currentStore.removeFromCompare(product1.id);
      });

      expect(currentStore.compare).toEqual([product2]);
    });

    it("should clear the comparison list", () => {
      renderStore();

      act(() => {
        currentStore.toggleCompare(product1);
        currentStore.toggleCompare(product2);
        currentStore.clearCompare();
      });

      expect(currentStore.compare).toEqual([]);
    });

    it("should calculate comparison count correctly", () => {
      renderStore();

      act(() => {
        currentStore.toggleCompare(product1);
        currentStore.toggleCompare(product2);
      });

      expect(currentStore.compareCount).toBe(2);
    });
  });

  // Orders

  describe("Orders", () => {
    it("should place a valid order", () => {
      renderStore();

      let order;

      act(() => {
        order = currentStore.placeOrder({
          items: [product1],
          total: product1.price,
        });
      });

      expect(order).toBeDefined();
      expect(order.items).toEqual([product1]);
    });

    it("should generate an order ID beginning with LH", () => {
      renderStore();

      let order;

      act(() => {
        order = currentStore.placeOrder({
          items: [product1],
        });
      });

      expect(order.id).toMatch(/^LH\d+$/);
    });

    it("should set the order status to Confirmed", () => {
      renderStore();

      let order;

      act(() => {
        order = currentStore.placeOrder({
          items: [product1],
        });
      });

      expect(order.orderStatus).toBe("Confirmed");
    });

    it("should generate an order creation date", () => {
      renderStore();

      let order;

      act(() => {
        order = currentStore.placeOrder({
          items: [product1],
        });
      });

      expect(
        new Date(order.createdAt).toString()
      ).not.toBe("Invalid Date");
    });

    it("should add a new order to the beginning of the orders list", () => {
      const previousOrder = {
        id: "LH100",
        items: [product2],
      };

      saveStorage(STORAGE_KEYS.orders, [previousOrder]);

      renderStore();

      let newOrder;

      act(() => {
        newOrder = currentStore.placeOrder({
          items: [product1],
        });
      });

      expect(currentStore.orders).toHaveLength(2);
      expect(currentStore.orders[0].id).toBe(newOrder.id);
      expect(currentStore.orders[1]).toEqual(previousOrder);
    });

    it("should clear the cart after placing an order", () => {
      renderStore();

      act(() => {
        currentStore.addToCart(product1);
      });

      act(() => {
        currentStore.placeOrder({
          items: [product1],
        });
      });

      expect(currentStore.cart).toEqual([]);
      expect(currentStore.cartCount).toBe(0);
    });

    it("should set a successful order message", () => {
      renderStore();

      act(() => {
        currentStore.placeOrder({
          items: [product1],
        });
      });

      expect(currentStore.message).toBe(
        "Your order has been placed successfully"
      );
    });

    it("should throw an error when order details are missing", () => {
      renderStore();

      expect(() => {
        currentStore.placeOrder(null);
      }).toThrow("Invalid order details");
    });

    it("should throw an error when items are not an array", () => {
      renderStore();

      expect(() => {
        currentStore.placeOrder({
          items: "invalid",
        });
      }).toThrow("Invalid order details");
    });

    it("should throw an error when the order items array is empty", () => {
      renderStore();

      expect(() => {
        currentStore.placeOrder({
          items: [],
        });
      }).toThrow("Your cart is empty");
    });

    it("should preserve additional order details", () => {
      renderStore();

      let order;

      act(() => {
        order = currentStore.placeOrder({
          items: [product1],
          customerName: "Test Customer",
          paymentMethod: "COD",
          total: product1.price,
        });
      });

      expect(order.customerName).toBe("Test Customer");
      expect(order.paymentMethod).toBe("COD");
      expect(order.total).toBe(product1.price);
    });
  });

  // Messages and context functions

  describe("Messages and context functions", () => {
    it("should update the message using setMessage", () => {
      renderStore();

      act(() => {
        currentStore.setMessage("Test message");
      });

      expect(currentStore.message).toBe("Test message");
    });

    it("should expose all cart functions", () => {
      renderStore();

      expect(typeof currentStore.addToCart).toBe("function");
      expect(typeof currentStore.removeFromCart).toBe("function");
      expect(typeof currentStore.updateQuantity).toBe("function");
      expect(typeof currentStore.clearCart).toBe("function");
    });

    it("should expose all wishlist functions", () => {
      renderStore();

      expect(typeof currentStore.toggleWishlist).toBe("function");
      expect(typeof currentStore.isWishlisted).toBe("function");
      expect(typeof currentStore.removeFromWishlist).toBe("function");
    });

    it("should expose all comparison functions", () => {
      renderStore();

      expect(typeof currentStore.toggleCompare).toBe("function");
      expect(typeof currentStore.removeFromCompare).toBe("function");
      expect(typeof currentStore.clearCompare).toBe("function");
    });

    it("should expose authentication functions", () => {
      renderStore();

      expect(typeof currentStore.login).toBe("function");
      expect(typeof currentStore.updateUser).toBe("function");
      expect(typeof currentStore.logout).toBe("function");
    });

    it("should expose the placeOrder function", () => {
      renderStore();

      expect(typeof currentStore.placeOrder).toBe("function");
    });
  });

  // useStore outside provider

  describe("useStore", () => {
    it("should throw an error when used outside StoreProvider", () => {
      function InvalidConsumer() {
        useStore();
        return null;
      }

      const consoleError = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      expect(() => render(<InvalidConsumer />)).toThrow(
        "useStore must be used inside a StoreProvider"
      );

      consoleError.mockRestore();
    });
  });
});
