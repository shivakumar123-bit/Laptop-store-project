
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import "./OrderConfirmation.css";

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
}

function formatDate(dateValue) {
  if (!dateValue) return "Not available";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Not available";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function OrderConfirmation() {
  const location = useLocation();
  const { orders } = useStore();

  // The order passed during checkout takes priority.
  // If the page is refreshed, use the latest saved order.
  const order =
    location.state?.order ||
    (Array.isArray(orders) && orders.length > 0 ? orders[0] : null);

  if (!order) {
    return (
      <main className="container py-5 confirmation-page">
        <div className="confirmation-empty">
          <div className="confirmation-empty-icon">
            <i className="bi bi-receipt"></i>
          </div>

          <h2>No Recent Order Found</h2>

          <p>
            Your order confirmation is not available here.
            You can check your previous orders from your account.
          </p>

          <div className="confirmation-empty-actions">
            <Link to="/orders" className="confirmation-primary-btn">
              View My Orders
            </Link>

            <Link to="/products" className="confirmation-secondary-btn">
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const items = Array.isArray(order.items) ? order.items : [];

  const subtotal =
    order.subtotal ??
    items.reduce(
      (sum, item) =>
        sum + Number(item.price || 0) * Number(item.quantity || 1),
      0
    );

  const discount = Number(order.discount || 0);
  const deliveryCharge = Number(order.deliveryCharge || 0);

  const calculatedTotal = subtotal - discount + deliveryCharge;
  const orderTotal = Number(order.total ?? calculatedTotal);

  const customer = order.customer || {};
  const address = order.deliveryAddress || {};

  const orderDate = order.orderDate || order.createdAt;

  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="container py-5 confirmation-page">
      <section className="confirmation-card">
        {/* Success Header */}
        <div className="confirmation-success-section">
          <div className="confirmation-success-icon">
            <i className="bi bi-check-lg"></i>
          </div>

          <span className="confirmation-success-label">
            ORDER PLACED SUCCESSFULLY
          </span>

          <h1>Thank You for Your Order!</h1>

          <p className="confirmation-subtitle">
            Your LaptopHub order has been confirmed.
            We appreciate your purchase.
          </p>
        </div>

        {/* Order Information */}
        <div className="confirmation-order-overview">
          <div className="confirmation-overview-item">
            <span>Order ID</span>
            <strong>{order.id || "Not available"}</strong>
          </div>

          <div className="confirmation-overview-item">
            <span>Order Date</span>
            <strong>{formatDate(orderDate)}</strong>
          </div>

          <div className="confirmation-overview-item">
            <span>Order Status</span>
            <strong className="confirmation-status">
              <i className="bi bi-check-circle-fill"></i>
              {order.orderStatus || "Confirmed"}
            </strong>
          </div>
        </div>

        {/* Order Products */}
        <section className="confirmation-section">
          <div className="confirmation-section-heading">
            <span className="confirmation-section-icon">
              <i className="bi bi-bag-check"></i>
            </span>

            <div>
              <h2>Order Items</h2>
              <p>
                {items.length} product{items.length !== 1 ? "s" : ""} in
                this order
              </p>
            </div>
          </div>

          {items.length === 0 ? (
            <p className="confirmation-no-items">
              No product details are available for this order.
            </p>
          ) : (
            <div className="confirmation-products">
              {items.map((item, index) => {
                const quantity = Number(item.quantity || 1);
                const lineTotal = Number(item.price || 0) * quantity;

                return (
                  <div
                    className="confirmation-product"
                    key={`${item.id ?? "product"}-${index}`}
                  >
                    <div className="confirmation-product-image">
                      <img
                        src={
                          item.image ||
                          "https://placehold.co/150x120?text=Laptop"
                        }
                        alt={item.name || "Laptop"}
                      />
                    </div>

                    <div className="confirmation-product-info">
                      <strong>{item.name || "Laptop"}</strong>

                      <span>{item.brand || "LaptopHub Product"}</span>

                      <small>Quantity: {quantity}</small>

                      <small>
                        Unit Price: {formatPrice(item.price)}
                      </small>
                    </div>

                    <strong className="confirmation-product-total">
                      {formatPrice(lineTotal)}
                    </strong>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Price Breakdown */}
        <section className="confirmation-section">
          <div className="confirmation-section-heading">
            <span className="confirmation-section-icon">
              <i className="bi bi-receipt"></i>
            </span>

            <div>
              <h2>Payment Summary</h2>
              <p>Breakdown of your order amount</p>
            </div>
          </div>

          <div className="confirmation-price-breakdown">
            <div>
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <div>
              <span>Discount</span>
              <strong className="confirmation-discount">
                -{formatPrice(discount)}
              </strong>
            </div>

            <div>
              <span>Delivery Charges</span>
              <strong>
                {deliveryCharge === 0
                  ? "FREE"
                  : formatPrice(deliveryCharge)}
              </strong>
            </div>

            <div className="confirmation-grand-total">
              <span>Grand Total</span>
              <strong>{formatPrice(orderTotal)}</strong>
            </div>
          </div>
        </section>

        {/* Delivery Address */}
        <section className="confirmation-section">
          <div className="confirmation-section-heading">
            <span className="confirmation-section-icon">
              <i className="bi bi-geo-alt"></i>
            </span>

            <div>
              <h2>Delivery Information</h2>
              <p>Address and contact details for this order</p>
            </div>
          </div>

          <div className="confirmation-info-card">
            <div className="confirmation-info-row">
              <span>Customer Name</span>
              <strong>{customer.fullName || "Not provided"}</strong>
            </div>

            <div className="confirmation-info-row">
              <span>Phone Number</span>
              <strong>{customer.phone || "Not provided"}</strong>
            </div>

            <div className="confirmation-info-row">
              <span>Email Address</span>
              <strong>{customer.email || "Not provided"}</strong>
            </div>

            <div className="confirmation-address-block">
              <span>Delivery Address</span>

              <p>
                {address.address || "Address not available"}
                <br />

                {[address.city, address.state]
                  .filter(Boolean)
                  .join(", ")}

                {address.pincode ? ` - ${address.pincode}` : ""}
              </p>

              {address.landmark && (
                <p>
                  <strong>Landmark:</strong> {address.landmark}
                </p>
              )}
            </div>

            {order.instructions && (
              <div className="confirmation-address-block">
                <span>Delivery Instructions</span>
                <p>{order.instructions}</p>
              </div>
            )}
          </div>
        </section>

        {/* Delivery and Payment */}
        <div className="confirmation-extra-grid">
          <div className="confirmation-extra-card">
            <span className="confirmation-extra-icon">
              <i className="bi bi-truck"></i>
            </span>

            <div>
              <span>Delivery Option</span>
              <strong>
                {order.deliveryOption || "Standard Delivery"}
              </strong>
            </div>
          </div>

          <div className="confirmation-extra-card">
            <span className="confirmation-extra-icon">
              <i className="bi bi-credit-card"></i>
            </span>

            <div>
              <span>Payment Method</span>
              <strong>
                {order.paymentMethod || "Not specified"}
              </strong>
            </div>
          </div>
        </div>

        {/* Confirmation Message */}
        <div className="confirmation-message">
          <i className="bi bi-info-circle"></i>

          <p>
            This is a frontend demonstration. No real payment or delivery
            booking has been processed. Your order details are saved in
            this browser.
          </p>
        </div>

        {/* Actions */}
        <div className="confirmation-actions no-print">
          <button
            type="button"
            className="confirmation-print-btn"
            onClick={handlePrint}
          >
            <i className="bi bi-printer"></i>
            Print Receipt
          </button>

          <Link to="/orders" className="confirmation-primary-btn">
            <i className="bi bi-box-seam"></i>
            View My Orders
          </Link>

          <Link to="/products" className="confirmation-secondary-btn">
            Continue Shopping
          </Link>
        </div>
      </section>
    </main>
  );
}

export default OrderConfirmation;
