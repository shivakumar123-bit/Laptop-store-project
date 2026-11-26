
import React, { memo, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import laptopPlaceholder from "../../assets/laptop-placeholder.svg";
import "./ProductCard.css";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatPrice(price) {
  return priceFormatter.format(Number(price) || 0);
}

function ProductCard({ product }) {
  const navigate = useNavigate();

  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
    toggleCompare,
  } = useStore();

  const wishlisted = Boolean(isWishlisted?.(product?.id));

  const hasStockInformation =
    product?.stockQuantity !== undefined &&
    product?.stockQuantity !== null &&
    product?.stockQuantity !== "";

  const isOutOfStock =
    hasStockInformation &&
    Number(product.stockQuantity) <= 0;

  const handleAddToCart = useCallback(() => {
    if (!product || isOutOfStock) return;

    addToCart(product, 1);
  }, [addToCart, isOutOfStock, product]);

  const handleBuyNow = useCallback(() => {
    if (!product || isOutOfStock) return;

    addToCart(product, 1);
    navigate("/checkout");
  }, [addToCart, isOutOfStock, navigate, product]);

  const handleWishlist = useCallback(() => {
    if (product) {
      toggleWishlist(product);
    }
  }, [product, toggleWishlist]);

  const handleCompare = useCallback(() => {
    if (product) {
      toggleCompare(product);
    }
  }, [product, toggleCompare]);

  const handleImageError = useCallback((event) => {
    const image = event.currentTarget;

    // Prevent the fallback from triggering an endless error loop.
    image.onerror = null;
    image.src = laptopPlaceholder;
  }, []);

  if (!product) return null;

  return (
    <article className="product-card">
      <div className="product-card-image">
        {product.badge && (
          <span className="product-card-badge">
            {product.badge}
          </span>
        )}

        <Link
          to={`/products/${product.id}`}
          className="product-card-image-link"
        >
          <img
            src={product.image || laptopPlaceholder}
            alt={product.name || "Laptop"}
            loading="lazy"
            decoding="async"
            onError={handleImageError}
          />
        </Link>

        <button
          type="button"
          className={`product-wishlist-btn ${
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
              wishlisted ? "bi-heart-fill" : "bi-heart"
            }`}
          ></i>
        </button>
      </div>

      <div className="product-card-body">
        <p className="product-card-brand">
          {product.brand || "Laptop"}
        </p>

        <Link
          to={`/products/${product.id}`}
          className="product-card-title"
        >
          {product.name}
        </Link>

        <div className="product-card-rating">
          <i className="bi bi-star-fill"></i>
          <span>{product.rating || "New"}</span>
          <small>({product.reviews || 0} reviews)</small>
        </div>

        <div className="product-card-prices">
          <strong>{formatPrice(product.price)}</strong>

          {Number(product.oldPrice) > Number(product.price) && (
            <del>{formatPrice(product.oldPrice)}</del>
          )}
        </div>

        {isOutOfStock && (
          <span className="product-stock-out">
            Currently Out of Stock
          </span>
        )}

        <div className="product-card-actions">
          <button
            type="button"
            className="product-add-cart"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
          >
            <i className="bi bi-cart-plus"></i>
            Add to Cart
          </button>

          <button
            type="button"
            className="product-compare-btn"
            onClick={handleCompare}
            aria-label="Add to compare"
            title="Compare"
          >
            <i className="bi bi-arrow-left-right"></i>
          </button>
        </div>

        <button
          type="button"
          className="product-buy-now"
          onClick={handleBuyNow}
          disabled={isOutOfStock}
        >
          <i className="bi bi-lightning-fill"></i>
          {isOutOfStock ? "Unavailable" : "Buy Now"}
        </button>

        <Link
          to={`/products/${product.id}`}
          className="product-view-details"
        >
          View Details <i className="bi bi-arrow-right"></i>
        </Link>
      </div>
    </article>
  );
}

export default memo(ProductCard);
