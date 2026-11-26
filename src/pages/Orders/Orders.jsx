
import { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import StoreContext from "../../context/StoreContext";
import "./Orders.css";
import "./OrdersEnhancement.css";
import "./OrdersDetails.css";

const TRACKING_STEPS = [
  {
    status: "Confirmed",
    title: "Order Confirmed",
    description: "Your order has been successfully placed.",
    icon: "bi-check-circle",
  },
  {
    status: "Processing",
    title: "Processing",
    description: "Your laptop is being prepared for dispatch.",
    icon: "bi-box-seam",
  },
  {
    status: "Shipped",
    title: "Shipped",
    description: "Your order has been handed over for delivery.",
    icon: "bi-truck",
  },
  {
    status: "Delivered",
    title: "Delivered",
    description: "Your order has reached its destination.",
    icon: "bi-house-check",
  },
];

const FILTERS = [
  "All",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function readJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
}

function formatDate(dateValue) {
  if (!dateValue) return "Date unavailable";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getStatusClass(status) {
  return String(status || "Confirmed")
    .toLowerCase()
    .replace(/\s+/g, "-");
}

function getTrackingIndex(status) {
  return TRACKING_STEPS.findIndex(
    (step) =>
      step.status.toLowerCase() ===
      String(status || "Confirmed").toLowerCase()
  );
}

function getOrderSubtotal(order) {
  if (order.subtotal !== undefined && order.subtotal !== null) {
    return Number(order.subtotal) || 0;
  }

  return (order.items || []).reduce(
    (total, item) =>
      total +
      Number(item.price || 0) * Number(item.quantity || 1),
    0
  );
}

function getOrderAmounts(order) {
  const subtotal = getOrderSubtotal(order);
  const discount = Number(order.discount || 0);
  const deliveryCharge = Number(order.deliveryCharge || 0);

  const total =
    order.total !== undefined && order.total !== null
      ? Number(order.total)
      : Math.max(0, subtotal - discount + deliveryCharge);

  return { subtotal, discount, deliveryCharge, total };
}

function getFullAddress(address = {}) {
  return [
    address.address,
    address.landmark,
    address.city,
    address.state,
    address.pincode,
  ]
    .filter(Boolean)
    .join(", ");
}

function Orders() {
  const store = useContext(StoreContext);

  const contextUser = store?.user || null;
  const contextOrders = store?.orders || [];
  const addToCart = store?.addToCart;

  const [currentUser, setCurrentUser] = useState(
    () => contextUser || readJSON("laptophub_user", null)
  );

  const [orders, setOrders] = useState([]);
  const [trackingOrderId, setTrackingOrderId] = useState(null);
  const [detailsOrderId, setDetailsOrderId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("newest");
  const [reorderingId, setReorderingId] = useState(null);
  const [printOrder, setPrintOrder] = useState(null);

  useEffect(() => {
    const loggedInUser =
      contextUser || readJSON("laptophub_user", null);

    setCurrentUser(loggedInUser);

    if (!loggedInUser?.email) {
      setOrders([]);
      return;
    }

    const savedOrders = Array.isArray(contextOrders)
      ? contextOrders
      : readJSON("laptophub_orders", []);

    const userOrders = savedOrders.filter(
      (order) =>
        order.customer?.email?.toLowerCase() ===
        loggedInUser.email.toLowerCase()
    );

    setOrders(userOrders);
  }, [contextUser, contextOrders]);

  // Open the browser print dialog after the receipt is rendered.
  useEffect(() => {
    if (!printOrder) return;

    const timer = window.setTimeout(() => {
      window.print();
    }, 300);

    const handleAfterPrint = () => setPrintOrder(null);

    window.addEventListener("afterprint", handleAfterPrint);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [printOrder]);

  const summary = useMemo(() => {
    const countStatus = (status) =>
      orders.filter(
        (order) =>
          String(order.orderStatus || "Confirmed").toLowerCase() ===
          status.toLowerCase()
      ).length;

    return {
      total: orders.length,
      confirmed: countStatus("Confirmed"),
      shipped: countStatus("Shipped"),
      delivered: countStatus("Delivered"),
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    const result = orders.filter((order) => {
      const status = order.orderStatus || "Confirmed";

      const matchesFilter =
        activeFilter === "All" ||
        status.toLowerCase() === activeFilter.toLowerCase();

      const productNames = (order.items || [])
        .map((item) => item.name || "")
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !search ||
        String(order.id || "").toLowerCase().includes(search) ||
        productNames.includes(search);

      return matchesFilter && matchesSearch;
    });

    return [...result].sort((a, b) => {
      const dateA = new Date(
        a.createdAt || a.orderDate || 0
      ).getTime();

      const dateB = new Date(
        b.createdAt || b.orderDate || 0
      ).getTime();

      return sortOrder === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });
  }, [orders, searchTerm, activeFilter, sortOrder]);

  const toggleTracking = (orderId) => {
    setTrackingOrderId((current) =>
      current === orderId ? null : orderId
    );
  };

  const toggleDetails = (orderId) => {
    setDetailsOrderId((current) =>
      current === orderId ? null : orderId
    );
  };

  const handleBuyAgain = (order) => {
    if (!addToCart) return;

    const items = order.items || [];

    if (items.length === 0) return;

    setReorderingId(order.id);

    items.forEach((item) => {
      addToCart(item, Number(item.quantity || 1));
    });

    window.setTimeout(() => {
      setReorderingId(null);
    }, 600);
  };

  const handlePrintReceipt = (order) => {
    setPrintOrder(order);
  };

  if (!currentUser) {
    return (
      <main className="container py-5 orders-page">
        <div className="orders-empty">
          <div className="orders-empty-icon">
            <i className="bi bi-person-lock"></i>
          </div>

          <h1>My Orders</h1>
          <p>Please log in to view your order history.</p>

          <Link to="/login" className="orders-primary-btn">
            Login to Your Account
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container py-5 orders-page">
      <div className="orders-heading">
        <div>
          <p className="orders-eyebrow">YOUR ACCOUNT</p>
          <h1>My Orders</h1>
          <p>View your purchases and track your deliveries.</p>
        </div>

        <Link to="/products" className="orders-shop-btn">
          <i className="bi bi-laptop"></i>
          Continue Shopping
        </Link>
      </div>

      <section className="orders-summary-grid">
        <div className="orders-summary orders-summary-total">
          <div className="orders-summary-icon">
            <i className="bi bi-box-seam"></i>
          </div>
          <div>
            <span>Total Orders</span>
            <strong>{summary.total}</strong>
          </div>
        </div>

        <div className="orders-summary">
          <div className="orders-summary-icon confirmed-icon">
            <i className="bi bi-check-circle"></i>
          </div>
          <div>
            <span>Confirmed</span>
            <strong>{summary.confirmed}</strong>
          </div>
        </div>

        <div className="orders-summary">
          <div className="orders-summary-icon shipped-icon">
            <i className="bi bi-truck"></i>
          </div>
          <div>
            <span>Shipped</span>
            <strong>{summary.shipped}</strong>
          </div>
        </div>

        <div className="orders-summary">
          <div className="orders-summary-icon delivered-icon">
            <i className="bi bi-house-check"></i>
          </div>
          <div>
            <span>Delivered</span>
            <strong>{summary.delivered}</strong>
          </div>
        </div>
      </section>

      {orders.length > 0 && (
        <section className="orders-toolbar">
          <div className="orders-search">
            <i className="bi bi-search"></i>
            <input
              type="search"
              placeholder="Search by order ID or laptop name..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-label="Search orders"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            )}
          </div>

          <div className="orders-sort">
            <label htmlFor="orders-sort-select">Sort by</label>
            <select
              id="orders-sort-select"
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </section>
      )}

      {orders.length > 0 && (
        <div className="orders-filter-list">
          {FILTERS.map((filter) => {
            const count =
              filter === "All"
                ? orders.length
                : orders.filter(
                    (order) =>
                      String(order.orderStatus || "Confirmed").toLowerCase() ===
                      filter.toLowerCase()
                  ).length;

            return (
              <button
                type="button"
                key={filter}
                className={`orders-filter-btn ${
                  activeFilter === filter ? "active" : ""
                }`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
                <span>{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="orders-empty">
          <div className="orders-empty-icon">
            <i className="bi bi-bag-x"></i>
          </div>

          <h2>No Orders Yet</h2>
          <p>
            You haven't placed any orders using this account.
            Your purchases will appear here.
          </p>

          <Link to="/products" className="orders-primary-btn">
            Explore Laptops
          </Link>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="orders-empty orders-no-results">
          <div className="orders-empty-icon">
            <i className="bi bi-search"></i>
          </div>

          <h2>No Matching Orders</h2>
          <p>
            No orders match your current search or status filter.
          </p>

          <button
            type="button"
            className="orders-primary-btn"
            onClick={() => {
              setSearchTerm("");
              setActiveFilter("All");
            }}
          >
            Clear Search and Filters
          </button>
        </div>
      ) : (
        <>
          <div className="orders-results-heading">
            <h2>Your Purchases</h2>
            <span>
              Showing {filteredOrders.length} of {orders.length} orders
            </span>
          </div>

          <div className="orders-list">
            {filteredOrders.map((order) => {
              const status = order.orderStatus || "Confirmed";
              const statusClass = getStatusClass(status);
              const trackingIndex = getTrackingIndex(status);
              const isCancelled =
                status.toLowerCase() === "cancelled";
              const isTracking = trackingOrderId === order.id;
              const isDetailsOpen = detailsOrderId === order.id;
              const amounts = getOrderAmounts(order);
              const address = getFullAddress(order.deliveryAddress);

              return (
                <article className="order-card" key={order.id}>
                  <div className="order-card-header">
                    <div className="order-header-details">
                      <div>
                        <span className="order-label">ORDER ID</span>
                        <strong>{order.id || "Unavailable"}</strong>
                      </div>

                      <div>
                        <span className="order-label">ORDER DATE</span>
                        <strong>
                          {formatDate(
                            order.createdAt || order.orderDate
                          )}
                        </strong>
                      </div>

                      <div>
                        <span className="order-label">TOTAL</span>
                        <strong>{formatPrice(amounts.total)}</strong>
                      </div>
                    </div>

                    <span className={`order-status ${statusClass}`}>
                      <i className="bi bi-circle-fill"></i>
                      {status}
                    </span>
                  </div>

                  <div className="order-products">
                    {(order.items || []).map((item, index) => (
                      <div
                        className="order-product"
                        key={`${order.id}-${item.id}-${index}`}
                      >
                        <img
                          src={
                            item.image ||
                            "https://placehold.co/140x110?text=Laptop"
                          }
                          alt={item.name || "Laptop"}
                        />

                        <div className="order-product-info">
                          <h3>{item.name || "Laptop"}</h3>
                          <p>
                            Quantity: {Number(item.quantity || 1)}
                          </p>
                          <strong>
                            {formatPrice(
                              Number(item.price || 0) *
                                Number(item.quantity || 1)
                            )}
                          </strong>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="order-card-footer">
                    <div>
                      <span>Payment Method</span>
                      <strong>
                        {order.paymentMethod || "Not specified"}
                      </strong>
                    </div>

                    <div>
                      <span>Delivery Address</span>
                      <strong>
                        {order.deliveryAddress?.city || "Not specified"}
                        {order.deliveryAddress?.state
                          ? `, ${order.deliveryAddress.state}`
                          : ""}
                      </strong>
                    </div>
                  </div>

                  <div className="order-enhanced-actions">
                    <button
                      type="button"
                      className="order-detail-btn"
                      onClick={() => toggleDetails(order.id)}
                      aria-expanded={isDetailsOpen}
                    >
                      <i className="bi bi-receipt"></i>
                      {isDetailsOpen ? "Hide Details" : "View Details"}
                    </button>

                    <button
                      type="button"
                      className="order-track-btn"
                      onClick={() => toggleTracking(order.id)}
                      aria-expanded={isTracking}
                    >
                      <i className="bi bi-geo-alt"></i>
                      {isTracking ? "Hide Tracking" : "Track Order"}
                      <i
                        className={`bi ${
                          isTracking
                            ? "bi-chevron-up"
                            : "bi-chevron-down"
                        }`}
                      ></i>
                    </button>

                    <button
                      type="button"
                      className="order-buy-again-btn"
                      onClick={() => handleBuyAgain(order)}
                      disabled={reorderingId === order.id}
                    >
                      <i className="bi bi-arrow-repeat"></i>
                      {reorderingId === order.id
                        ? "Adding..."
                        : "Buy Again"}
                    </button>
                  </div>

                  {isDetailsOpen && (
                    <section className="order-details-panel">
                      <div className="order-details-heading">
                        <div>
                          <span>ORDER INFORMATION</span>
                          <h3>Order Details</h3>
                        </div>

                        <button
                          type="button"
                          className="order-print-btn"
                          onClick={() => handlePrintReceipt(order)}
                        >
                          <i className="bi bi-printer"></i>
                          Print Receipt
                        </button>
                      </div>

                      <div className="order-details-grid">
                        <div className="order-detail-box">
                          <h4>
                            <i className="bi bi-person"></i>
                            Customer Information
                          </h4>
                          <p>
                            <strong>Name:</strong>{" "}
                            {order.customer?.fullName || "Not provided"}
                          </p>
                          <p>
                            <strong>Email:</strong>{" "}
                            {order.customer?.email || "Not provided"}
                          </p>
                          <p>
                            <strong>Phone:</strong>{" "}
                            {order.customer?.phone || "Not provided"}
                          </p>
                        </div>

                        <div className="order-detail-box">
                          <h4>
                            <i className="bi bi-geo-alt"></i>
                            Delivery Information
                          </h4>
                          <p>{address || "Address not available"}</p>
                          {order.instructions && (
                            <p>
                              <strong>Instructions:</strong>{" "}
                              {order.instructions}
                            </p>
                          )}
                          <p>
                            <strong>Delivery:</strong>{" "}
                            {order.deliveryOption || "Standard"}
                          </p>
                        </div>

                        <div className="order-detail-box">
                          <h4>
                            <i className="bi bi-credit-card"></i>
                            Payment Information
                          </h4>
                          <p>
                            <strong>Method:</strong>{" "}
                            {order.paymentMethod || "Not specified"}
                          </p>
                          <p>
                            <strong>Status:</strong>{" "}
                            {status}
                          </p>
                        </div>
                      </div>

                      <div className="order-detail-items">
                        <h4>Purchased Items</h4>

                        {(order.items || []).map((item, index) => (
                          <div
                            className="order-detail-item"
                            key={`${order.id}-detail-${item.id}-${index}`}
                          >
                            <div>
                              <strong>{item.name || "Laptop"}</strong>
                              <span>
                                {formatPrice(item.price)} ×{" "}
                                {Number(item.quantity || 1)}
                              </span>
                            </div>
                            <strong>
                              {formatPrice(
                                Number(item.price || 0) *
                                  Number(item.quantity || 1)
                              )}
                            </strong>
                          </div>
                        ))}
                      </div>

                      <div className="order-detail-totals">
                        <div>
                          <span>Subtotal</span>
                          <strong>{formatPrice(amounts.subtotal)}</strong>
                        </div>
                        <div>
                          <span>Discount</span>
                          <strong className="order-discount">
                            - {formatPrice(amounts.discount)}
                          </strong>
                        </div>
                        <div>
                          <span>Delivery Charge</span>
                          <strong>
                            {amounts.deliveryCharge === 0
                              ? "Free"
                              : formatPrice(amounts.deliveryCharge)}
                          </strong>
                        </div>
                        <div className="order-grand-total">
                          <span>Order Total</span>
                          <strong>{formatPrice(amounts.total)}</strong>
                        </div>
                      </div>
                    </section>
                  )}

                  {isTracking && (
                    <div className="order-tracking-panel">
                      <div className="tracking-heading">
                        <div>
                          <span>DELIVERY UPDATES</span>
                          <h3>Order Tracking</h3>
                        </div>

                        <span className={`tracking-status ${statusClass}`}>
                          {status}
                        </span>
                      </div>

                      {isCancelled ? (
                        <div className="tracking-cancelled">
                          <div className="tracking-cancelled-icon">
                            <i className="bi bi-x-circle"></i>
                          </div>

                          <div>
                            <h4>Order Cancelled</h4>
                            <p>
                              This order has been marked as cancelled.
                              Please contact LaptopHub support if you
                              need assistance.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="tracking-timeline">
                          {TRACKING_STEPS.map((step, index) => {
                            const completed =
                              trackingIndex >= index &&
                              trackingIndex !== -1;

                            const active = trackingIndex === index;

                            return (
                              <div
                                className={`tracking-step ${
                                  completed ? "completed" : ""
                                } ${active ? "active" : ""}`}
                                key={step.status}
                              >
                                <div className="tracking-step-marker">
                                  <i
                                    className={`bi ${
                                      completed
                                        ? "bi-check-lg"
                                        : step.icon
                                    }`}
                                  ></i>
                                </div>

                                <div className="tracking-step-content">
                                  <h4>{step.title}</h4>
                                  <p>{step.description}</p>

                                  {active && (
                                    <span className="tracking-current-label">
                                      CURRENT STATUS
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="tracking-information">
                        <div>
                          <i className="bi bi-calendar-check"></i>
                          <span>
                            Order placed:{" "}
                            <strong>
                              {formatDate(
                                order.createdAt || order.orderDate
                              )}
                            </strong>
                          </span>
                        </div>

                        <div>
                          <i className="bi bi-info-circle"></i>
                          <span>
                            Tracking status is updated by the
                            LaptopHub administrator.
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </>
      )}

      {printOrder && (
        <div className="order-receipt-print">
          <div className="receipt-header">
            <div>
              <h1>LaptopHub</h1>
              <p>Laptops for Work • Study • Gaming</p>
            </div>
            <div className="receipt-title">
              <h2>ORDER RECEIPT</h2>
              <span>{printOrder.id}</span>
            </div>
          </div>

          <div className="receipt-meta">
            <div>
              <strong>Order Date</strong>
              <span>
                {formatDate(
                  printOrder.createdAt || printOrder.orderDate
                )}
              </span>
            </div>
            <div>
              <strong>Order Status</strong>
              <span>{printOrder.orderStatus || "Confirmed"}</span>
            </div>
          </div>

          <div className="receipt-columns">
            <div>
              <h3>Customer</h3>
              <p>{printOrder.customer?.fullName || "Not provided"}</p>
              <p>{printOrder.customer?.email || ""}</p>
              <p>{printOrder.customer?.phone || ""}</p>
            </div>
            <div>
              <h3>Delivery Address</h3>
              <p>
                {getFullAddress(printOrder.deliveryAddress) ||
                  "Address not available"}
              </p>
            </div>
          </div>

          <table className="receipt-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {(printOrder.items || []).map((item, index) => (
                <tr key={`${printOrder.id}-receipt-${item.id}-${index}`}>
                  <td>{item.name || "Laptop"}</td>
                  <td>{Number(item.quantity || 1)}</td>
                  <td>{formatPrice(item.price)}</td>
                  <td>
                    {formatPrice(
                      Number(item.price || 0) *
                        Number(item.quantity || 1)
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="receipt-total-area">
            <div>
              <span>Subtotal</span>
              <strong>
                {formatPrice(getOrderAmounts(printOrder).subtotal)}
              </strong>
            </div>
            <div>
              <span>Discount</span>
              <strong>
                - {formatPrice(getOrderAmounts(printOrder).discount)}
              </strong>
            </div>
            <div>
              <span>Delivery Charge</span>
              <strong>
                {getOrderAmounts(printOrder).deliveryCharge === 0
                  ? "Free"
                  : formatPrice(
                      getOrderAmounts(printOrder).deliveryCharge
                    )}
              </strong>
            </div>
            <div className="receipt-final-total">
              <span>Total Paid / Payable</span>
              <strong>
                {formatPrice(getOrderAmounts(printOrder).total)}
              </strong>
            </div>
          </div>

          <div className="receipt-footer">
            <p>
              Payment Method: {printOrder.paymentMethod || "Not specified"}
            </p>
            <strong>Thank you for shopping with LaptopHub!</strong>
          </div>
        </div>
      )}
    </main>
  );
}

export default Orders;
