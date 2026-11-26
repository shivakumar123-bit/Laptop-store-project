
import React from "react";
import { Link } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import "./Cart.css";

const LOW_STOCK_LIMIT = 5;
const FREE_DELIVERY_LIMIT = 50000;
const DELIVERY_CHARGE = 499;
const MAX_CART_QUANTITY = 10;

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
}

function getStockInfo(product) {
  const stock = Math.max(0, Number(product.stockQuantity ?? 10));

  if (stock <= 0) {
    return {
      quantity: 0,
      label: "Out of Stock",
      className: "out",
    };
  }

  if (stock <= LOW_STOCK_LIMIT) {
    return {
      quantity: stock,
      label: `Only ${stock} left`,
      className: "low",
    };
  }

  return {
    quantity: stock,
    label: "In Stock",
    className: "in",
  };
}

function Cart() {
  const {
    cart,
    wishlist,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    toggleWishlist,
    setMessage,
  } = useStore();

  const cartItems = Array.isArray(cart) ? cart : [];
  const savedItems = Array.isArray(wishlist) ? wishlist : [];

  const subtotal = cartItems.reduce((total, item) => {
    return total + Number(item.price || 0) * Number(item.quantity || 1);
  }, 0);

  const totalItems = cartItems.reduce((total, item) => {
    return total + Number(item.quantity || 1);
  }, 0);

  const discount = subtotal >= FREE_DELIVERY_LIMIT
    ? subtotal * 0.05
    : 0;

  const deliveryCharge =
    subtotal === 0 || subtotal >= FREE_DELIVERY_LIMIT
      ? 0
      : DELIVERY_CHARGE;

  const grandTotal = subtotal - discount + deliveryCharge;

  const amountForFreeDelivery = Math.max(
    0,
    FREE_DELIVERY_LIMIT - subtotal
  );

  const deliveryProgress = Math.min(
    100,
    (subtotal / FREE_DELIVERY_LIMIT) * 100
  );

  const hasStockIssue = cartItems.some((item) => {
    const stock = getStockInfo(item).quantity;
    const quantity = Number(item.quantity || 1);

    return stock <= 0 || quantity > stock;
  });

  const handleQuantityChange = (product, requestedQuantity) => {
    const stock = getStockInfo(product).quantity;

    if (stock <= 0) {
      setMessage?.("This laptop is currently out of stock");
      return;
    }

    const maximum = Math.min(MAX_CART_QUANTITY, stock);
    const nextQuantity = Math.max(
      1,
      Math.min(maximum, Number(requestedQuantity) || 1)
    );

    if (Number(requestedQuantity) > maximum) {
      setMessage?.(`Only ${maximum} unit(s) can be added for this laptop`);
    }

    updateQuantity?.(product.id, nextQuantity);
  };

  const handleRemove = (productId) => {
    removeFromCart?.(productId);
  };

  const handleSaveForLater = (product) => {
    const alreadySaved = savedItems.some(
      (item) => item.id === product.id
    );

    if (!alreadySaved) {
      toggleWishlist?.(product);
    }

    removeFromCart?.(product.id);
    setMessage?.(`${product.name} saved to your Wishlist`);
  };

  const handleClearCart = () => {
    clearCart?.();
    setMessage?.("Your cart has been cleared");
  };

  if (cartItems.length === 0) {
    return (
      <main className="cart-page container py-5">
        <div className="cart-empty">
          <div className="cart-empty-icon">
            <i className="bi bi-cart-x"></i>
          </div>

          <h2>Your Cart Is Empty</h2>

          <p>
            You haven't added any laptops to your shopping cart yet.
            Find your next laptop at LaptopHub.
          </p>

          <Link to="/products" className="cart-shop-btn">
            <i className="bi bi-laptop"></i>
            Explore Laptops
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="cart-page container py-4">
      <div className="cart-heading">
        <div>
          <span className="cart-eyebrow">YOUR SHOPPING BAG</span>
          <h1>Shopping Cart</h1>
          <p>
            You have {totalItems} item{totalItems !== 1 ? "s" : ""} in
            your cart.
          </p>
        </div>

        <Link to="/products" className="cart-continue-link">
          <i className="bi bi-arrow-left"></i>
          Continue Shopping
        </Link>
      </div>

      <div className="cart-delivery-progress">
        <div className="cart-delivery-message">
          {subtotal >= FREE_DELIVERY_LIMIT ? (
            <span className="cart-delivery-success">
              <i className="bi bi-check-circle-fill"></i>
              You unlocked free delivery!
            </span>
          ) : (
            <span>
              Add <strong>{formatPrice(amountForFreeDelivery)}</strong> more
              to get free delivery.
            </span>
          )}

          <strong>{Math.round(deliveryProgress)}%</strong>
        </div>

        <div className="cart-progress-track">
          <div
            className="cart-progress-fill"
            style={{ width: `${deliveryProgress}%` }}
          ></div>
        </div>

        <div className="cart-progress-labels">
          <span>₹0</span>
          <span>Free delivery above ₹50,000</span>
        </div>
      </div>

      {hasStockIssue && (
        <div className="cart-stock-alert" role="alert">
          <i className="bi bi-exclamation-triangle-fill"></i>
          <span>
            Please review the stock warnings below before proceeding
            to checkout.
          </span>
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="cart-items-header">
            <h2>Cart Items ({cartItems.length})</h2>

            <button
              type="button"
              className="cart-clear-btn"
              onClick={handleClearCart}
            >
              <i className="bi bi-trash3"></i>
              Clear Cart
            </button>
          </div>

          <div className="cart-items-container">
            {cartItems.map((item) => {
              const stockInfo = getStockInfo(item);
              const quantity = Number(item.quantity || 1);
              const maxQuantity = Math.min(
                MAX_CART_QUANTITY,
                stockInfo.quantity
              );
              const quantityInvalid =
                stockInfo.quantity <= 0 || quantity > stockInfo.quantity;

              return (
                <article className="cart-item" key={item.id}>
                  <Link
                    to={`/products/${item.id}`}
                    className="cart-item-image"
                  >
                    <img
                      src={
                        item.image ||
                        "https://placehold.co/300x250?text=Laptop"
                      }
                      alt={item.name || "Laptop"}
                    />
                  </Link>

                  <div className="cart-item-details">
                    <span className="cart-item-brand">
                      {item.brand || "Laptop"}
                    </span>

                    <Link
                      to={`/products/${item.id}`}
                      className="cart-item-name"
                    >
                      {item.name}
                    </Link>

                    <p className="cart-item-category">
                      {item.category || "Laptop"}
                    </p>

                    <div className="cart-item-price">
                      {formatPrice(item.price)}
                    </div>

                    <div
                      className={`cart-stock-status ${stockInfo.className}`}
                    >
                      <span className="cart-stock-dot"></span>
                      {stockInfo.label}
                    </div>

                    {quantityInvalid && (
                      <p className="cart-item-warning">
                        {stockInfo.quantity <= 0
                          ? "This product is unavailable. Remove it to continue."
                          : `Only ${stockInfo.quantity} unit(s) are currently available. Reduce the quantity to continue.`}
                      </p>
                    )}

                    <div className="cart-item-controls">
                      <div className="cart-quantity-control">
                        <button
                          type="button"
                          onClick={() =>
                            handleQuantityChange(item, quantity - 1)
                          }
                          disabled={quantity <= 1}
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <i className="bi bi-dash"></i>
                        </button>

                        <span>{quantity}</span>

                        <button
                          type="button"
                          onClick={() =>
                            handleQuantityChange(item, quantity + 1)
                          }
                          disabled={
                            stockInfo.quantity <= 0 ||
                            quantity >= maxQuantity
                          }
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <i className="bi bi-plus"></i>
                        </button>
                      </div>

                      <button
                        type="button"
                        className="cart-save-btn"
                        onClick={() => handleSaveForLater(item)}
                      >
                        <i className="bi bi-heart"></i>
                        Save for Later
                      </button>

                      <button
                        type="button"
                        className="cart-remove-btn"
                        onClick={() => handleRemove(item.id)}
                      >
                        <i className="bi bi-trash3"></i>
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-total">
                    {formatPrice(
                      Number(item.price || 0) * quantity
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="cart-bottom-links">
            <Link to="/products">
              <i className="bi bi-arrow-left"></i>
              Continue Shopping
            </Link>
          </div>
        </div>

        <div className="col-lg-4">
          <aside className="cart-summary">
            <h2>Order Summary</h2>

            <div className="cart-summary-row">
              <span>Subtotal ({totalItems} items)</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <div className="cart-summary-row">
              <span>Discount (5%)</span>
              <strong className="cart-discount-value">
                -{formatPrice(discount)}
              </strong>
            </div>

            <div className="cart-summary-row">
              <span>Delivery Charges</span>
              <strong>
                {deliveryCharge === 0
                  ? "FREE"
                  : formatPrice(deliveryCharge)}
              </strong>
            </div>

            {discount > 0 && (
              <p className="cart-discount-note">
                <i className="bi bi-check-circle-fill"></i>
                You saved {formatPrice(discount)} on this order.
              </p>
            )}

            <div className="cart-summary-divider"></div>

            <div className="cart-total-row">
              <span>Total Amount</span>
              <strong>{formatPrice(grandTotal)}</strong>
            </div>

            <p className="cart-tax-note">
              Final charges and delivery details are shown during checkout.
            </p>

            {hasStockIssue ? (
              <button
                type="button"
                className="cart-checkout-btn disabled"
                disabled
              >
                Resolve Stock Issues to Continue
                <i className="bi bi-lock"></i>
              </button>
            ) : (
              <Link to="/checkout" className="cart-checkout-btn">
                Proceed to Checkout
                <i className="bi bi-arrow-right"></i>
              </Link>
            )}

            <div className="cart-payment-info">
              <i className="bi bi-shield-check"></i>
              <span>Secure checkout experience</span>
            </div>

            <div className="cart-payment-methods">
              <span>Payment options</span>
              <div>
                <i className="bi bi-credit-card"></i>
                <i className="bi bi-bank"></i>
                <i className="bi bi-wallet2"></i>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Cart;
