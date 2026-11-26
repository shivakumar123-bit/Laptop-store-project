
import React, { useEffect, useMemo, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import { getProducts } from "../../data/products";
import ProductCard from "../../components/ProductCard/ProductCard";
import { useStore } from "../../context/StoreContext";

import "./ProductDetails.css";

const FALLBACK_IMAGE =
  "https://placehold.co/800x600?text=Laptop";

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
}

function formatLabel(value) {
  return String(value)
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());
}

function getGalleryImages(product) {
  const images = [
    ...(Array.isArray(product.images) ? product.images : []),
    ...(Array.isArray(product.gallery) ? product.gallery : []),
    product.image,
  ];

  return [
    ...new Set(
      images.filter(
        (image) =>
          typeof image === "string" && image.trim()
      )
    ),
  ];
}

function getSpecificationEntries(specifications) {
  if (Array.isArray(specifications)) {
    return specifications
      .map((item, index) => {
        if (
          item &&
          typeof item === "object" &&
          !Array.isArray(item)
        ) {
          const entries = Object.entries(item);

          return entries.length
            ? entries.map(([key, value]) => [key, value])
            : [[`Specification ${index + 1}`, "—"]];
        }

        return [[`Specification ${index + 1}`, item]];
      })
      .flat();
  }

  if (
    specifications &&
    typeof specifications === "object"
  ) {
    return Object.entries(specifications);
  }

  return [];
}

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState(() => getProducts());
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");
  const [activeImage, setActiveImage] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [pincode, setPincode] = useState("");
  const [deliveryMessage, setDeliveryMessage] = useState("");
  const [deliveryMessageType, setDeliveryMessageType] =
    useState("");

  const store = useStore() || {};

  const addToCart = store.addToCart;
  const toggleWishlist = store.toggleWishlist;
  const isWishlisted = store.isWishlisted;
  const toggleCompare = store.toggleCompare;

  /* Refresh products when admin updates the catalogue */

  useEffect(() => {
    const refreshProducts = () => {
      setProducts(getProducts());
    };

    window.addEventListener(
      "laptophub:products-updated",
      refreshProducts
    );

    window.addEventListener("storage", refreshProducts);

    return () => {
      window.removeEventListener(
        "laptophub:products-updated",
        refreshProducts
      );

      window.removeEventListener(
        "storage",
        refreshProducts
      );
    };
  }, []);

  /* Reset product page state when product changes */

  useEffect(() => {
    setQuantity(1);
    setActiveTab("description");
    setActiveImage(0);
    setIsZoomOpen(false);
    setPincode("");
    setDeliveryMessage("");
    setDeliveryMessageType("");

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [id]);

  /* Find current product */

  const product = useMemo(
    () =>
      products.find(
        (item) => String(item.id) === String(id)
      ),
    [products, id]
  );

  /* Product gallery */

  const galleryImages = useMemo(
    () => (product ? getGalleryImages(product) : []),
    [product]
  );

  const imageToShow =
    galleryImages[activeImage] ||
    product?.image ||
    FALLBACK_IMAGE;

  /* Product specifications */

  const specifications = product?.specs || {};

  const specificationEntries = getSpecificationEntries(
    specifications
  );

  const features = Array.isArray(product?.features)
    ? product.features
    : [];

  /* Discount calculation */

  const discount =
    product && Number(product.oldPrice) > Number(product.price)
      ? Math.round(
          ((Number(product.oldPrice) -
            Number(product.price)) /
            Number(product.oldPrice)) *
            100
        )
      : 0;

  /* Stock information */

  const hasStockInformation =
    product &&
    product.stockQuantity !== undefined &&
    product.stockQuantity !== null &&
    product.stockQuantity !== "";

  const stockQuantity = hasStockInformation
    ? Math.max(0, Number(product.stockQuantity) || 0)
    : null;

  const isOutOfStock =
    hasStockInformation && stockQuantity <= 0;

  const isLowStock =
    hasStockInformation &&
    stockQuantity > 0 &&
    stockQuantity <= 5;

  const maxQuantity = hasStockInformation
    ? Math.max(1, Math.min(10, stockQuantity))
    : 10;

  /* Wishlist state */

  const wishlisted = Boolean(
    product && isWishlisted?.(product.id)
  );

  /* Related products */

  const relatedProducts = useMemo(() => {
    if (!product) return [];

    const otherProducts = products.filter(
      (item) => String(item.id) !== String(product.id)
    );

    const sameCategory = otherProducts.filter(
      (item) =>
        item.category &&
        product.category &&
        item.category.toLowerCase() ===
          product.category.toLowerCase()
    );

    const remainingProducts = otherProducts.filter(
      (item) => !sameCategory.includes(item)
    );

    return [...sameCategory, ...remainingProducts].slice(
      0,
      4
    );
  }, [products, product]);

  /* Add to cart */

  const handleAddToCart = () => {
    if (!product || isOutOfStock) return;

    addToCart?.(product, quantity);
  };

  /* Buy Now */

  const handleBuyNow = () => {
    if (!product || isOutOfStock) return;

    addToCart?.(product, quantity);

    navigate("/checkout");
  };

  /* Wishlist */

  const handleWishlist = () => {
    if (!product) return;

    toggleWishlist?.(product);
  };

  /* Compare */

  const handleCompare = () => {
    if (!product) return;

    toggleCompare?.(product);
  };

  /* Quantity */

  const handleQuantityChange = (nextQuantity) => {
    setQuantity(
      Math.max(1, Math.min(maxQuantity, nextQuantity))
    );
  };

  /* Delivery PIN code validation */

  const handleDeliveryCheck = (event) => {
    event.preventDefault();

    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      setDeliveryMessage(
        "Enter a valid 6-digit Indian PIN code."
      );

      setDeliveryMessageType("error");
      return;
    }

    setDeliveryMessage(
      "PIN code accepted. Final delivery availability and estimate will be confirmed at checkout."
    );

    setDeliveryMessageType("success");
  };

  /* Close image zoom using Escape */

  useEffect(() => {
    if (!isZoomOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsZoomOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [isZoomOpen]);

  /* Product not found */

  if (!product) {
    return (
      <main className="container product-details-page pd-page-shell">
        <div className="pd-not-found">
          <i className="bi bi-laptop"></i>

          <h1>Product Not Found</h1>

          <p>
            Sorry, we couldn't find the laptop you're looking
            for.
          </p>

          <Link to="/products" className="pd-primary-btn">
            Browse All Laptops
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container product-details-page pd-page-shell">

      {/* Breadcrumb */}

      <nav
        className="pd-breadcrumb"
        aria-label="Breadcrumb"
      >
        <Link to="/">Home</Link>

        <i
          className="bi bi-chevron-right"
          aria-hidden="true"
        ></i>

        <Link to="/products">Laptops</Link>

        <i
          className="bi bi-chevron-right"
          aria-hidden="true"
        ></i>

        <span aria-current="page">{product.name}</span>
      </nav>

      {/* Main Product Section */}

      <section className="pd-main">

        {/* Product Gallery */}

        <div className="pd-gallery-section">
          <div className="pd-image-section">

            {product.badge && (
              <span className="pd-badge">
                {product.badge}
              </span>
            )}

            <button
              type="button"
              className="pd-zoom-trigger"
              onClick={() => setIsZoomOpen(true)}
              aria-label="Zoom product image"
            >
              <i className="bi bi-zoom-in"></i>
            </button>

            <img
              className="pd-main-image"
              src={imageToShow}
              alt={product.name}
              onError={(event) => {
                event.currentTarget.src = FALLBACK_IMAGE;
              }}
            />
          </div>

          {galleryImages.length > 1 && (
            <div
              className="pd-thumbnail-list"
              aria-label="Product images"
            >
              {galleryImages.map((image, index) => (
                <button
                  type="button"
                  key={`${image}-${index}`}
                  className={`pd-thumbnail ${
                    activeImage === index ? "active" : ""
                  }`}
                  onClick={() => setActiveImage(index)}
                  aria-label={`View product image ${index + 1}`}
                  aria-pressed={activeImage === index}
                >
                  <img
                    src={image}
                    alt={`${product.name} view ${index + 1}`}
                    onError={(event) => {
                      event.currentTarget.src =
                        FALLBACK_IMAGE;
                    }}
                  />
                </button>
              ))}
            </div>
          )}

          <p className="pd-gallery-hint">
            <i className="bi bi-search"></i>
            Select an image or use the zoom button to view it
            larger.
          </p>
        </div>

        {/* Product Information */}

        <div className="pd-info-section">
          <p className="pd-brand">
            {product.brand || "LaptopHub"}
          </p>

          <h1>{product.name}</h1>

          <div className="pd-rating">
            <span>
              <i className="bi bi-star-fill"></i>
              {product.rating || "New"}
            </span>

            <span className="pd-review-count">
              ({product.reviews || 0} reviews)
            </span>
          </div>

          {/* Price */}

          <div className="pd-price-section">
            <strong>{formatPrice(product.price)}</strong>

            {discount > 0 && (
              <>
                <del>{formatPrice(product.oldPrice)}</del>

                <span className="pd-discount">
                  {discount}% OFF
                </span>
              </>
            )}
          </div>

          <p className="pd-short-description">
            {product.description ||
              "Explore this laptop and its features, specifications, and performance."}
          </p>

          {/* Stock Availability */}

          <div className="pd-stock-section">
            {isOutOfStock ? (
              <span className="pd-stock-status out">
                <i className="bi bi-x-circle-fill"></i>
                Currently Out of Stock
              </span>
            ) : isLowStock ? (
              <span className="pd-stock-status low">
                <i className="bi bi-exclamation-circle-fill"></i>
                Only {stockQuantity} left in stock
              </span>
            ) : hasStockInformation ? (
              <span className="pd-stock-status in">
                <i className="bi bi-check-circle-fill"></i>
                In Stock
              </span>
            ) : (
              <span className="pd-stock-status unknown">
                <i className="bi bi-info-circle"></i>
                Stock availability not specified
              </span>
            )}
          </div>

          {/* Key Highlights */}

          <div className="pd-highlights">
            <h2>Key Highlights</h2>

            <ul>
              <li>
                <i className="bi bi-cpu"></i>

                <span>
                  {specifications.processor ||
                    "Processor information unavailable"}
                </span>
              </li>

              <li>
                <i className="bi bi-memory"></i>

                <span>
                  {specifications.ram ||
                    "RAM information unavailable"}
                </span>
              </li>

              <li>
                <i className="bi bi-device-hdd"></i>

                <span>
                  {specifications.storage ||
                    "Storage information unavailable"}
                </span>
              </li>

              <li>
                <i className="bi bi-display"></i>

                <span>
                  {specifications.display ||
                    "Display information unavailable"}
                </span>
              </li>
            </ul>
          </div>

          {/* Quantity */}

          <div className="pd-quantity">
            <span>Quantity:</span>

            <div className="pd-quantity-control">
              <button
                type="button"
                onClick={() =>
                  handleQuantityChange(quantity - 1)
                }
                disabled={quantity <= 1 || isOutOfStock}
                aria-label="Decrease quantity"
              >
                <i className="bi bi-dash"></i>
              </button>

              <span aria-live="polite">{quantity}</span>

              <button
                type="button"
                onClick={() =>
                  handleQuantityChange(quantity + 1)
                }
                disabled={
                  quantity >= maxQuantity || isOutOfStock
                }
                aria-label="Increase quantity"
              >
                <i className="bi bi-plus"></i>
              </button>
            </div>

            {hasStockInformation && (
              <small>
                Maximum {maxQuantity} per order
              </small>
            )}
          </div>

          {/* Product Actions */}

          <div className="pd-actions">

            <button
              type="button"
              className="pd-add-cart"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
            >
              <i className="bi bi-cart-plus"></i>

              {isOutOfStock
                ? "Out of Stock"
                : "Add to Cart"}
            </button>

            <button
              type="button"
              className="pd-buy-now"
              onClick={handleBuyNow}
              disabled={isOutOfStock}
            >
              <i className="bi bi-lightning-fill"></i>

              {isOutOfStock ? "Unavailable" : "Buy Now"}
            </button>

            <button
              type="button"
              className={`pd-wishlist ${
                wishlisted ? "active" : ""
              }`}
              onClick={handleWishlist}
              aria-label={
                wishlisted
                  ? "Remove from wishlist"
                  : "Add to wishlist"
              }
              aria-pressed={wishlisted}
            >
              <i
                className={`bi ${
                  wishlisted
                    ? "bi-heart-fill"
                    : "bi-heart"
                }`}
              ></i>
            </button>

            <button
              type="button"
              className="pd-compare"
              onClick={handleCompare}
              aria-label="Add to compare"
              title="Compare"
            >
              <i className="bi bi-arrow-left-right"></i>
            </button>

          </div>

          {/* Delivery PIN Code */}

          <div className="pd-delivery-check">
            <h2>
              <i className="bi bi-truck"></i>
              Check Delivery Information
            </h2>

            <p>
              Enter your PIN code to continue with delivery
              information.
            </p>

            <form
              className="pd-pincode-form"
              onSubmit={handleDeliveryCheck}
            >
              <input
                type="text"
                inputMode="numeric"
                maxLength="6"
                placeholder="Enter 6-digit PIN code"
                value={pincode}
                onChange={(event) => {
                  setPincode(
                    event.target.value
                      .replace(/\D/g, "")
                      .slice(0, 6)
                  );

                  setDeliveryMessage("");
                  setDeliveryMessageType("");
                }}
                aria-label="Delivery PIN code"
              />

              <button type="submit">Check</button>
            </form>

            {deliveryMessage && (
              <p
                className={`pd-delivery-message ${deliveryMessageType}`}
                role="status"
              >
                {deliveryMessage}
              </p>
            )}
          </div>

          {/* Delivery Information */}

          <div className="pd-delivery-info">
            <p>
              <i className="bi bi-truck"></i>
              Delivery details confirmed during checkout
            </p>

            <p>
              <i className="bi bi-shield-check"></i>
              Check warranty information for this product
            </p>

            <p>
              <i className="bi bi-arrow-repeat"></i>
              Review return and replacement terms at checkout
            </p>
          </div>
        </div>
      </section>

      {/* Product Information Tabs */}

      <section className="pd-details-section">
        <div
          className="pd-tabs"
          role="tablist"
          aria-label="Product information"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "description"}
            className={
              activeTab === "description" ? "active" : ""
            }
            onClick={() => setActiveTab("description")}
          >
            Description
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "specifications"}
            className={
              activeTab === "specifications" ? "active" : ""
            }
            onClick={() => setActiveTab("specifications")}
          >
            Specifications
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "reviews"}
            className={
              activeTab === "reviews" ? "active" : ""
            }
            onClick={() => setActiveTab("reviews")}
          >
            Reviews
          </button>
        </div>

        <div className="pd-tab-content">

          {/* Description */}

          {activeTab === "description" && (
            <div>
              <h2>About {product.name}</h2>

              <p>
                {product.description ||
                  "Product description will be updated soon."}
              </p>

              {features.length > 0 && (
                <>
                  <h3>Features</h3>

                  <ul className="pd-feature-list">
                    {features.map((feature, index) => (
                      <li key={`${feature}-${index}`}>
                        {typeof feature === "string"
                          ? feature
                          : JSON.stringify(feature)}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}

          {/* Specifications */}

          {activeTab === "specifications" && (
            <div>
              <h2>Technical Specifications</h2>

              {specificationEntries.length > 0 ? (
                <div className="pd-spec-table">
                  {specificationEntries.map(
                    ([key, value]) => (
                      <div
                        className="pd-spec-row"
                        key={String(key)}
                      >
                        <strong>{formatLabel(key)}</strong>

                        <span>
                          {typeof value === "object" &&
                          value !== null
                            ? JSON.stringify(value)
                            : String(value ?? "—")}
                        </span>
                      </div>
                    )
                  )}
                </div>
              ) : (
                <p>
                  Specifications will be updated soon.
                </p>
              )}
            </div>
          )}

          {/* Reviews */}

          {activeTab === "reviews" && (
            <div>
              <h2>Customer Reviews</h2>

              <div className="pd-review-summary">
                <strong>
                  {product.rating || "New"} / 5
                </strong>

                <span>
                  <i className="bi bi-star-fill"></i>
                  Customer rating
                </span>

                <p>
                  Based on {product.reviews || 0} customer
                  reviews.
                </p>
              </div>

              <p className="pd-review-note">
                Individual customer reviews will be available
                when review functionality is connected to the
                backend.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}

      {relatedProducts.length > 0 && (
        <section className="pd-related-section">
          <div className="pd-section-heading">
            <div>
              <h2>Related Products</h2>

              <p>
                Explore more laptops you may be interested in.
              </p>
            </div>

            <Link to="/products">View All</Link>
          </div>

          <div className="row g-4">
            {relatedProducts.map((item) => (
              <div
                className="col-12 col-sm-6 col-lg-3"
                key={item.id}
              >
                <ProductCard product={item} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Image Zoom Modal */}

      {isZoomOpen && (
        <div
          className="pd-zoom-overlay"
          role="presentation"
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="pd-zoom-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`${product.name} enlarged image`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="pd-zoom-close"
              onClick={() => setIsZoomOpen(false)}
              aria-label="Close image zoom"
            >
              <i className="bi bi-x-lg"></i>
            </button>

            <img
              src={imageToShow}
              alt={`${product.name} enlarged view`}
              onError={(event) => {
                event.currentTarget.src = FALLBACK_IMAGE;
              }}
            />

            <p>{product.name}</p>
          </div>
        </div>
      )}
    </main>
  );
}

export default ProductDetails;
