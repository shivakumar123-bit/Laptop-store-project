
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import "./Checkout.css";
import "./CheckoutEnhancement.css";
import "./CheckoutCoupon.css";

const COUPON_STORAGE_KEY = "laptophub_coupons";

const PROFILE_KEY = (email) =>
  `laptophub_profile_${String(email || "").toLowerCase()}`;

const EMPTY_FORM = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  landmark: "",
  paymentMethod: "Cash on Delivery",
  deliveryOption: "Standard Delivery",
  instructions: "",
};

const PAYMENT_METHODS = [
  {
    value: "Cash on Delivery",
    icon: "bi-cash-coin",
    description: "Pay when your order arrives.",
  },
  {
    value: "UPI",
    icon: "bi-phone",
    description: "UPI payment option (UI demonstration).",
  },
  {
    value: "Credit / Debit Card",
    icon: "bi-credit-card-2-front",
    description: "Card payment option (UI demonstration).",
  },
  {
    value: "Net Banking",
    icon: "bi-bank",
    description: "Net banking option (UI demonstration).",
  },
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

function readCoupons() {
  try {
    const saved = localStorage.getItem(COUPON_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getCouponDate(value) {
  if (!value) return null;

  const date = new Date(`${value}T00:00:00`);

  return Number.isNaN(date.getTime()) ? null : date;
}

function calculateCouponDiscount(coupon, amount) {
  if (!coupon || amount <= 0) return 0;

  let value =
    coupon.discountType === "percentage"
      ? amount * (Number(coupon.discountValue || 0) / 100)
      : Number(coupon.discountValue || 0);

  if (
    coupon.maxDiscount !== null &&
    coupon.maxDiscount !== undefined &&
    coupon.maxDiscount !== ""
  ) {
    value = Math.min(value, Number(coupon.maxDiscount));
  }

  return Math.max(0, Math.min(amount, value));
}

function getUserProfile(user) {
  if (!user?.email) {
    return { avatar: "", addresses: [] };
  }

  return readJSON(PROFILE_KEY(user.email), {
    avatar: "",
    addresses: [],
  });
}

function addressToForm(address) {
  return {
    fullName: address.fullName || "",
    phone: address.phone || "",
    address: address.address || "",
    city: address.city || "",
    state: address.state || "",
    pincode: address.pincode || "",
    landmark: address.landmark || "",
  };
}

function getStockQuantity(product) {
  return Math.max(0, Number(product.stockQuantity ?? 10));
}

function Checkout() {
  const navigate = useNavigate();

  const { cart, placeOrder, user, setMessage } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMessage, setCouponMessage] = useState("");
  const [couponMessageType, setCouponMessageType] = useState("info");

  const cartItems = Array.isArray(cart) ? cart : [];

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [useNewAddress, setUseNewAddress] = useState(false);

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Load customer details and saved Profile addresses.
  useEffect(() => {
    const loggedInUser = user || readJSON("laptophub_user", null);

    if (!loggedInUser) return;

    const profile = getUserProfile(loggedInUser);
    const addresses = Array.isArray(profile.addresses)
      ? profile.addresses
      : [];

    setSavedAddresses(addresses);

    const defaultAddress =
      addresses.find((address) => address.isDefault) || addresses[0];

    setFormData((previous) => ({
      ...previous,
      fullName: loggedInUser.name || previous.fullName,
      email: loggedInUser.email || previous.email,
      phone: loggedInUser.phone || previous.phone,
      ...(defaultAddress ? addressToForm(defaultAddress) : {}),
    }));

    if (defaultAddress) {
      setSelectedAddressId(defaultAddress.id);
      setUseNewAddress(false);
    } else {
      setSelectedAddressId("");
      setUseNewAddress(true);
    }
  }, [user]);

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (total, item) =>
          total + Number(item.price || 0) * Number(item.quantity || 1),
        0
      ),
    [cartItems]
  );

  // Existing LaptopHub order discount.
  const automaticDiscount = subtotal >= 50000 ? subtotal * 0.05 : 0;

  // Coupon discount is calculated after the existing order discount.
  const couponDiscount = appliedCoupon
    ? calculateCouponDiscount(
        appliedCoupon,
        Math.max(0, subtotal - automaticDiscount)
      )
    : 0;

  const discount = automaticDiscount + couponDiscount;

  const standardDeliveryCharge =
    subtotal === 0 || subtotal >= 50000 ? 0 : 499;

  const expressExtraCharge = 199;

  const deliveryCharge =
    formData.deliveryOption === "Express Delivery"
      ? standardDeliveryCharge + expressExtraCharge
      : standardDeliveryCharge;

  const total = Math.max(0, subtotal - discount + deliveryCharge);

  const totalItems = cartItems.reduce(
    (count, item) => count + Number(item.quantity || 1),
    0
  );

  // Check each cart item's requested quantity against its available stock.
  const stockIssues = cartItems.filter((item) => {
    const availableStock = getStockQuantity(item);
    const requestedQuantity = Number(item.quantity || 1);

    return (
      availableStock <= 0 ||
      requestedQuantity > availableStock
    );
  });

  // Validate and apply an Admin-created coupon.
  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();

    if (!code) {
      setCouponMessage("Please enter a coupon code.");
      setCouponMessageType("error");
      return;
    }

    const coupons = readCoupons();

    const coupon = coupons.find(
      (item) =>
        String(item.code || "").trim().toUpperCase() === code
    );

    if (!coupon) {
      setCouponMessage("This coupon code does not exist.");
      setCouponMessageType("error");
      setAppliedCoupon(null);
      return;
    }

    if (coupon.status !== "Active") {
      setCouponMessage("This coupon is currently inactive.");
      setCouponMessageType("error");
      setAppliedCoupon(null);
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = getCouponDate(coupon.startDate);
    const expiryDate = getCouponDate(coupon.expiryDate);

    if (startDate && today < startDate) {
      setCouponMessage("This coupon is not active yet.");
      setCouponMessageType("error");
      setAppliedCoupon(null);
      return;
    }

    if (expiryDate && today > expiryDate) {
      setCouponMessage("This coupon has expired.");
      setCouponMessageType("error");
      setAppliedCoupon(null);
      return;
    }

    const usageLimit =
      coupon.usageLimit === "" || coupon.usageLimit == null
        ? null
        : Number(coupon.usageLimit);

    if (
      usageLimit !== null &&
      Number(coupon.usedCount || 0) >= usageLimit
    ) {
      setCouponMessage("This coupon has reached its usage limit.");
      setCouponMessageType("error");
      setAppliedCoupon(null);
      return;
    }

    if (subtotal < Number(coupon.minOrderValue || 0)) {
      setCouponMessage(
        `Minimum order value for this coupon is ${formatPrice(
          coupon.minOrderValue
        )}.`
      );
      setCouponMessageType("error");
      setAppliedCoupon(null);
      return;
    }

    if (Number(coupon.discountValue || 0) <= 0) {
      setCouponMessage("This coupon does not have a valid discount.");
      setCouponMessageType("error");
      setAppliedCoupon(null);
      return;
    }

    setAppliedCoupon(coupon);
    setCouponInput(code);
    setCouponMessage(`Coupon ${code} applied successfully.`);
    setCouponMessageType("success");
  };

  // Remove an applied coupon.
  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponMessage("Coupon removed.");
    setCouponMessageType("info");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    const nextValue =
      name === "phone" || name === "pincode"
        ? value.replace(/\D/g, "")
        : value;

    setFormData((previous) => ({
      ...previous,
      [name]: nextValue,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const handleSavedAddressSelect = (address) => {
    setSelectedAddressId(address.id);
    setUseNewAddress(false);

    setFormData((previous) => ({
      ...previous,
      ...addressToForm(address),
    }));

    setErrors({});
  };

  const handleNewAddress = () => {
    setSelectedAddressId("");
    setUseNewAddress(true);

    setFormData((previous) => ({
      ...previous,
      address: "",
      city: "",
      state: "",
      pincode: "",
      landmark: "",
    }));

    setErrors({});
  };

  const validateForm = () => {
    const newErrors = {};

    if (formData.fullName.trim().length < 2) {
      newErrors.fullName = "Please enter your full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone =
        "Enter a valid 10-digit Indian mobile number.";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Please enter your delivery address.";
    }

    if (!formData.city.trim()) {
      newErrors.city = "Please enter your city.";
    }

    if (!formData.state.trim()) {
      newErrors.state = "Please enter your state.";
    }

    if (!/^[1-9]\d{5}$/.test(formData.pincode)) {
      newErrors.pincode = "Enter a valid 6-digit PIN code.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = (event) => {
    event.preventDefault();

    if (cartItems.length === 0 || submitting) return;

    if (stockIssues.length > 0) {
      setMessage?.(
        "Please resolve the stock issues before placing your order"
      );

      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSubmitting(true);

    const orderDetails = {
      customer: {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      },

      deliveryAddress: {
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        pincode: formData.pincode.trim(),
        landmark: formData.landmark.trim(),
      },

      paymentMethod: formData.paymentMethod,
      deliveryOption: formData.deliveryOption,
      instructions: formData.instructions.trim(),

      items: cartItems.map((item) => ({
        ...item,
        quantity: Number(item.quantity || 1),
      })),

      subtotal,
      discount,
      automaticDiscount,

      coupon: appliedCoupon
        ? {
            id: appliedCoupon.id,
            code: appliedCoupon.code,
            discountType: appliedCoupon.discountType,
            discountValue: Number(
              appliedCoupon.discountValue || 0
            ),
            discountAmount: couponDiscount,
          }
        : null,

      deliveryCharge,
      total,
      totalItems,
      orderDate: new Date().toISOString(),
    };

    try {
      const order = placeOrder(orderDetails);

      if (!order) {
        throw new Error("Unable to create the order.");
      }

      // Update coupon usage only after the order has been created.
      if (appliedCoupon && couponDiscount > 0) {
        const latestCoupons = readCoupons();

        const updatedCoupons = latestCoupons.map((coupon) =>
          coupon.id === appliedCoupon.id
            ? {
                ...coupon,
                usedCount: Number(coupon.usedCount || 0) + 1,
                totalDiscountGiven:
                  Number(coupon.totalDiscountGiven || 0) +
                  couponDiscount,
              }
            : coupon
        );

        try {
          localStorage.setItem(
            COUPON_STORAGE_KEY,
            JSON.stringify(updatedCoupons)
          );
        } catch (storageError) {
          console.error(
            "Could not update coupon usage:",
            storageError
          );
        }
      }

      navigate("/order-confirmation", {
        state: { order },
      });
    } catch (error) {
      console.error("Order placement failed:", error);

      setErrors({
        submit: "Unable to place your order. Please try again.",
      });

      setSubmitting(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <main className="checkout-page container py-5">
        <div className="checkout-empty">
          <i className="bi bi-cart-x"></i>
          <h2>Your Cart Is Empty</h2>
          <p>Add some laptops before proceeding to checkout.</p>

          <Link to="/products" className="checkout-primary-btn">
            Explore Laptops
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page container py-5">
      <div className="checkout-heading">
        <div>
          <span className="checkout-eyebrow">LAPTOPHUB CHECKOUT</span>
          <h1>Checkout</h1>
          <p>Review your order and complete your delivery details.</p>
        </div>

        <Link to="/cart" className="checkout-edit-cart">
          <i className="bi bi-pencil-square"></i>
          Edit Cart
        </Link>
      </div>

      <div className="checkout-progress">
        <div className="checkout-step completed">
          <span><i className="bi bi-check-lg"></i></span>
          <small>Cart</small>
        </div>

        <div className="checkout-progress-line completed-line"></div>

        <div className="checkout-step active">
          <span>2</span>
          <small>Checkout</small>
        </div>

        <div className="checkout-progress-line"></div>

        <div className="checkout-step">
          <span>3</span>
          <small>Confirmation</small>
        </div>
      </div>

      {stockIssues.length > 0 && (
        <div className="checkout-stock-alert" role="alert">
          <i className="bi bi-exclamation-triangle-fill"></i>

          <div>
            <strong>Stock update required</strong>
            <p>
              Please return to your cart and adjust or remove these products:
            </p>

            <ul>
              {stockIssues.map((item) => {
                const stock = getStockQuantity(item);

                return (
                  <li key={item.id}>
                    {item.name}:{" "}
                    {stock <= 0
                      ? "Out of stock"
                      : `Only ${stock} available`}
                  </li>
                );
              })}
            </ul>

            <Link to="/cart">Review Cart</Link>
          </div>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} noValidate>
        <div className="row g-4">
          <div className="col-lg-8">
            {/* Customer Information */}
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-section-icon">
                  <i className="bi bi-person"></i>
                </span>

                <div>
                  <h2>Customer Information</h2>
                  <p>Your contact details for order updates.</p>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="fullName">Full Name *</label>
                  <input
                    id="fullName"
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    className={errors.fullName ? "input-error" : ""}
                  />

                  {errors.fullName && (
                    <small className="checkout-error">
                      {errors.fullName}
                    </small>
                  )}
                </div>

                <div className="col-md-6">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    autoComplete="email"
                    className={errors.email ? "input-error" : ""}
                  />

                  {errors.email && (
                    <small className="checkout-error">
                      {errors.email}
                    </small>
                  )}
                </div>

                <div className="col-md-6">
                  <label htmlFor="phone">Mobile Number *</label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    maxLength="10"
                    inputMode="numeric"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    autoComplete="tel"
                    className={errors.phone ? "input-error" : ""}
                  />

                  {errors.phone && (
                    <small className="checkout-error">
                      {errors.phone}
                    </small>
                  )}
                </div>
              </div>
            </section>

            {/* Delivery Address */}
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-section-icon">
                  <i className="bi bi-geo-alt"></i>
                </span>

                <div>
                  <h2>Delivery Address</h2>
                  <p>Select a saved address or add a new one.</p>
                </div>
              </div>

              {savedAddresses.length > 0 && (
                <div className="saved-addresses">
                  {savedAddresses.map((address) => (
                    <label
                      key={address.id}
                      className={`saved-address-card ${
                        selectedAddressId === address.id && !useNewAddress
                          ? "selected"
                          : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="savedAddress"
                        checked={
                          selectedAddressId === address.id &&
                          !useNewAddress
                        }
                        onChange={() =>
                          handleSavedAddressSelect(address)
                        }
                      />

                      <span className="saved-address-content">
                        <span className="saved-address-top">
                          <strong>{address.fullName}</strong>

                          <span className="saved-address-type">
                            {address.type || "Home"}
                          </span>

                          {address.isDefault && (
                            <span className="saved-default">
                              Default
                            </span>
                          )}
                        </span>

                        <span>{address.address}</span>

                        <span>
                          {address.city}, {address.state} - {address.pincode}
                        </span>

                        <span>Phone: {address.phone}</span>
                      </span>

                      <i className="bi bi-check-circle-fill saved-address-check"></i>
                    </label>
                  ))}
                </div>
              )}

              <button
                type="button"
                className={`checkout-new-address-btn ${
                  useNewAddress ? "selected" : ""
                }`}
                onClick={handleNewAddress}
              >
                <i className="bi bi-plus-circle"></i>
                Add a New Delivery Address
              </button>

              {(useNewAddress || savedAddresses.length === 0) && (
                <div className="row g-3 checkout-new-address-form">
                  <div className="col-12">
                    <label htmlFor="address">Full Address *</label>

                    <textarea
                      id="address"
                      name="address"
                      rows="3"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="House number, street, area"
                      autoComplete="street-address"
                      className={errors.address ? "input-error" : ""}
                    ></textarea>

                    {errors.address && (
                      <small className="checkout-error">
                        {errors.address}
                      </small>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="city">City *</label>

                    <input
                      id="city"
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                      autoComplete="address-level2"
                      className={errors.city ? "input-error" : ""}
                    />

                    {errors.city && (
                      <small className="checkout-error">
                        {errors.city}
                      </small>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="state">State *</label>

                    <input
                      id="state"
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="Enter state"
                      autoComplete="address-level1"
                      className={errors.state ? "input-error" : ""}
                    />

                    {errors.state && (
                      <small className="checkout-error">
                        {errors.state}
                      </small>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="pincode">PIN Code *</label>

                    <input
                      id="pincode"
                      type="text"
                      name="pincode"
                      maxLength="6"
                      inputMode="numeric"
                      value={formData.pincode}
                      onChange={handleChange}
                      placeholder="6-digit PIN code"
                      autoComplete="postal-code"
                      className={errors.pincode ? "input-error" : ""}
                    />

                    {errors.pincode && (
                      <small className="checkout-error">
                        {errors.pincode}
                      </small>
                    )}
                  </div>

                  <div className="col-md-6">
                    <label htmlFor="landmark">Landmark (Optional)</label>

                    <input
                      id="landmark"
                      type="text"
                      name="landmark"
                      value={formData.landmark}
                      onChange={handleChange}
                      placeholder="Nearby landmark"
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Delivery Options */}
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-section-icon">
                  <i className="bi bi-truck"></i>
                </span>

                <div>
                  <h2>Delivery Options</h2>
                  <p>Choose how you want your laptop delivered.</p>
                </div>
              </div>

              <div className="checkout-option-grid">
                <label
                  className={`checkout-option-card ${
                    formData.deliveryOption === "Standard Delivery"
                      ? "selected"
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="deliveryOption"
                    value="Standard Delivery"
                    checked={
                      formData.deliveryOption === "Standard Delivery"
                    }
                    onChange={handleChange}
                  />

                  <span className="checkout-option-icon">
                    <i className="bi bi-truck"></i>
                  </span>

                  <span className="checkout-option-content">
                    <strong>Standard Delivery</strong>
                    <small>Estimated 4–7 business days</small>
                    <b>
                      {standardDeliveryCharge === 0
                        ? "FREE"
                        : formatPrice(standardDeliveryCharge)}
                    </b>
                  </span>
                </label>

                <label
                  className={`checkout-option-card ${
                    formData.deliveryOption === "Express Delivery"
                      ? "selected"
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="deliveryOption"
                    value="Express Delivery"
                    checked={
                      formData.deliveryOption === "Express Delivery"
                    }
                    onChange={handleChange}
                  />

                  <span className="checkout-option-icon">
                    <i className="bi bi-lightning-charge"></i>
                  </span>

                  <span className="checkout-option-content">
                    <strong>Express Delivery</strong>
                    <small>Estimated 1–3 business days</small>
                    <b>
                      {formatPrice(
                        standardDeliveryCharge + expressExtraCharge
                      )}
                    </b>
                  </span>
                </label>
              </div>
            </section>

            {/* Payment Method */}
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-section-icon">
                  <i className="bi bi-credit-card"></i>
                </span>

                <div>
                  <h2>Payment Method</h2>
                  <p>Select your preferred payment method.</p>
                </div>
              </div>

              <div className="checkout-payment-grid">
                {PAYMENT_METHODS.map((method) => (
                  <label
                    key={method.value}
                    className={`checkout-payment-card ${
                      formData.paymentMethod === method.value
                        ? "selected"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.value}
                      checked={formData.paymentMethod === method.value}
                      onChange={handleChange}
                    />

                    <span className="checkout-payment-icon">
                      <i className={`bi ${method.icon}`}></i>
                    </span>

                    <span className="checkout-payment-content">
                      <strong>{method.value}</strong>
                      <small>{method.description}</small>
                    </span>

                    <i className="bi bi-check-circle-fill checkout-payment-check"></i>
                  </label>
                ))}
              </div>

              <p className="checkout-payment-notice">
                <i className="bi bi-info-circle"></i>
                Payment options are UI demonstrations. No real payment
                is processed.
              </p>
            </section>

            {/* Order Instructions */}
            <section className="checkout-section">
              <div className="checkout-section-heading">
                <span className="checkout-section-icon">
                  <i className="bi bi-chat-left-text"></i>
                </span>

                <div>
                  <h2>Additional Instructions</h2>
                  <p>Optional notes for your delivery.</p>
                </div>
              </div>

              <textarea
                name="instructions"
                rows="3"
                value={formData.instructions}
                onChange={handleChange}
                placeholder="Add delivery instructions (optional)"
              ></textarea>
            </section>
          </div>

          {/* Order Summary */}
          <div className="col-lg-4">
            <aside className="checkout-summary">
              <h2>Order Summary</h2>

              {/* Coupon Entry */}
              <section
                className="checkout-coupon-box"
                aria-label="Apply coupon"
              >
                <label htmlFor="checkoutCoupon">
                  Have a coupon code?
                </label>

                <div className="checkout-coupon-controls">
                  <input
                    id="checkoutCoupon"
                    type="text"
                    value={couponInput}
                    onChange={(event) =>
                      setCouponInput(event.target.value.toUpperCase())
                    }
                    placeholder="Enter coupon code"
                    disabled={Boolean(appliedCoupon)}
                    maxLength={30}
                  />

                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="checkout-coupon-remove"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="checkout-coupon-apply"
                    >
                      Apply
                    </button>
                  )}
                </div>

                {couponMessage && (
                  <p
                    className={`checkout-coupon-message ${couponMessageType}`}
                    role="status"
                  >
                    {couponMessage}
                  </p>
                )}

                {appliedCoupon && (
                  <p className="checkout-coupon-applied">
                    <i className="bi bi-check-circle-fill"></i>
                    {appliedCoupon.code} is applied
                  </p>
                )}
              </section>

              <div className="checkout-products">
                {cartItems.map((item) => {
                  const stock = getStockQuantity(item);

                  return (
                    <div className="checkout-product" key={item.id}>
                      <img
                        src={
                          item.image ||
                          "https://placehold.co/150x120?text=Laptop"
                        }
                        alt={item.name || "Laptop"}
                      />

                      <div className="checkout-product-info">
                        <strong>{item.name}</strong>

                        <small>
                          Quantity: {item.quantity || 1}
                        </small>

                        <small
                          className={`checkout-product-stock ${
                            stock <= 0
                              ? "out"
                              : stock <= 5
                                ? "low"
                                : "in"
                          }`}
                        >
                          {stock <= 0
                            ? "Out of stock"
                            : stock <= 5
                              ? `Only ${stock} left`
                              : "In stock"}
                        </small>

                        <span>
                          {formatPrice(
                            Number(item.price || 0) *
                              Number(item.quantity || 1)
                          )}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="checkout-summary-divider"></div>

              <div className="checkout-summary-row">
                <span>Subtotal ({totalItems} items)</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>

              {automaticDiscount > 0 && (
                <div className="checkout-summary-row">
                  <span>Order discount</span>
                  <strong className="checkout-saved">
                    -{formatPrice(automaticDiscount)}
                  </strong>
                </div>
              )}

              {appliedCoupon && couponDiscount > 0 && (
                <div className="checkout-summary-row">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <strong className="checkout-saved">
                    -{formatPrice(couponDiscount)}
                  </strong>
                </div>
              )}

              <div className="checkout-summary-row">
                <span>{formData.deliveryOption}</span>

                <strong>
                  {deliveryCharge === 0
                    ? "FREE"
                    : formatPrice(deliveryCharge)}
                </strong>
              </div>

              <div className="checkout-summary-divider"></div>

              <div className="checkout-grand-total">
                <span>Total Amount</span>
                <strong>{formatPrice(total)}</strong>
              </div>

              {errors.submit && (
                <p className="checkout-error checkout-submit-error">
                  {errors.submit}
                </p>
              )}

              <button
                type="submit"
                className="checkout-place-order"
                disabled={submitting || stockIssues.length > 0}
              >
                {submitting
                  ? "Placing Order..."
                  : stockIssues.length > 0
                    ? "Resolve Stock Issues"
                    : "Place Order"}
                <i className="bi bi-arrow-right"></i>
              </button>

              <Link to="/cart" className="checkout-back-cart">
                <i className="bi bi-arrow-left"></i>
                Back to Cart
              </Link>

              <div className="checkout-secure-note">
                <i className="bi bi-shield-check"></i>
                Your order details are saved securely in this demo.
              </div>
            </aside>
          </div>
        </div>
      </form>
    </main>
  );
}

export default Checkout;
