
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const StoreContext = createContext(null);

const STORAGE_KEYS = {
  cart: "laptophub_cart",
  wishlist: "laptophub_wishlist",
  compare: "laptophub_compare",
  orders: "laptophub_orders",
  user: "laptophub_user",
};

function readStorage(key, fallback = []) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error(`Could not read ${key}:`, error);
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage(STORAGE_KEYS.cart));
  const [wishlist, setWishlist] = useState(() => readStorage(STORAGE_KEYS.wishlist));
  const [compare, setCompare] = useState(() => readStorage(STORAGE_KEYS.compare));
  const [orders, setOrders] = useState(() => readStorage(STORAGE_KEYS.orders));
  const [user, setUser] = useState(() => readStorage(STORAGE_KEYS.user, null));
  const [message, setMessage] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(compare));
  }, [compare]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  const login = useCallback((userData) => {
    if (!userData || !userData.email) return false;

    const loggedInUser = {
      name: userData.name || "LaptopHub User",
      email: userData.email,
      phone: userData.phone || "",
    };

    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    setMessage("Login successful");

    return true;
  }, []);

  const updateUser = useCallback((userData) => {
    if (!userData || !userData.email) return false;

    const updatedUser = {
      name: userData.name || "LaptopHub User",
      email: userData.email,
      phone: userData.phone || "",
    };

    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(updatedUser));
    setUser(updatedUser);
    setMessage("Profile updated successfully");

    return true;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.user);
    setUser(null);
    setMessage("You have been logged out");
  }, []);

  const addToCart = useCallback((product, quantity = 1) => {
    if (!product || product.id === undefined) return;

    const amount = Math.max(1, Math.min(10, Math.floor(Number(quantity) || 1)));

    setCart((items) => {
      const existing = items.find((item) => item.id === product.id);

      if (existing) {
        return items.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: Math.min(10, Number(item.quantity || 1) + amount),
              }
            : item
        );
      }

      return [...items, { ...product, quantity: amount }];
    });

    setMessage(`${product.name} added to cart`);
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCart((items) => items.filter((item) => item.id !== productId));
    setMessage("Product removed from cart");
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    const amount = Math.max(1, Math.min(10, Math.floor(Number(quantity) || 1)));

    setCart((items) =>
      items.map((item) =>
        item.id === productId ? { ...item, quantity: amount } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback((product) => {
    if (!product || product.id === undefined) return;

    setWishlist((items) => {
      const exists = items.some((item) => item.id === product.id);

      if (exists) {
        setMessage("Removed from wishlist");
        return items.filter((item) => item.id !== product.id);
      }

      setMessage("Added to wishlist");
      return [...items, product];
    });
  }, []);

  const isWishlisted = useCallback(
    (productId) => wishlist.some((item) => item.id === productId),
    [wishlist]
  );

  const removeFromWishlist = useCallback((productId) => {
    setWishlist((items) => items.filter((item) => item.id !== productId));
    setMessage("Removed from wishlist");
  }, []);

  const toggleCompare = useCallback((product) => {
    if (!product || product.id === undefined) return;

    setCompare((items) => {
      const exists = items.some((item) => item.id === product.id);

      if (exists) {
        setMessage("Removed from comparison");
        return items.filter((item) => item.id !== product.id);
      }

      if (items.length >= 4) {
        setMessage("You can compare up to 4 laptops");
        return items;
      }

      setMessage("Added to comparison");
      return [...items, product];
    });
  }, []);

  const removeFromCompare = useCallback((productId) => {
    setCompare((items) => items.filter((item) => item.id !== productId));
  }, []);

  const clearCompare = useCallback(() => {
    setCompare([]);
  }, []);

  const placeOrder = useCallback((orderDetails) => {
    if (!orderDetails || !Array.isArray(orderDetails.items)) {
      throw new Error("Invalid order details");
    }

    if (orderDetails.items.length === 0) {
      throw new Error("Your cart is empty");
    }

    const newOrder = {
      ...orderDetails,
      id: `LH${Date.now()}`,
      orderStatus: "Confirmed",
      createdAt: new Date().toISOString(),
    };

    setOrders((previous) => [newOrder, ...previous]);
    setCart([]);
    setMessage("Your order has been placed successfully");

    return newOrder;
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + Number(item.quantity || 1), 0),
    [cart]
  );

  const wishlistCount = wishlist.length;
  const compareCount = compare.length;

  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (total, item) =>
          total + Number(item.price || 0) * Number(item.quantity || 1),
        0
      ),
    [cart]
  );

  const value = {
    cart,
    wishlist,
    compare,
    orders,
    user,
    isAuthenticated: Boolean(user),
    message,
    setMessage,

    cartCount,
    wishlistCount,
    compareCount,
    cartTotal,

    login,
    updateUser,
    logout,

    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,

    toggleWishlist,
    isWishlisted,
    removeFromWishlist,

    toggleCompare,
    removeFromCompare,
    clearCompare,

    placeOrder,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);

  if (!context) {
    throw new Error("useStore must be used inside a StoreProvider");
  }

  return context;
}

export { StoreContext };
export default StoreContext;
