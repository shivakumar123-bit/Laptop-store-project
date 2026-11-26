import React, { memo, useCallback, useMemo, useState } from "react";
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
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const { addToCart, toggleWishlist, isWishlisted, toggleCompare } = useStore();

  const wishlisted = Boolean(isWishlisted?.(product?.id));
  const hasStockInformation =
    product?.stockQuantity !== undefined &&
    product?.stockQuantity !== null &&
    product?.stockQuantity !== "";
  const isOutOfStock = hasStockInformation && Number(product.stockQuantity) <= 0;
  const stockLabel = !hasStockInformation
    ? ""
    : isOutOfStock
      ? "Out of Stock"
      : Number(product.stockQuantity) <= 5
        ? "Only a few left"
        : "In Stock";

  const discount = useMemo(() => {
    const oldPrice = Number(product?.oldPrice);
    const price = Number(product?.price);
    if (!oldPrice || oldPrice <= price || price < 0) return 0;
    return Math.round(((oldPrice - price) / oldPrice) * 100);
  }, [product?.oldPrice, product?.price]);

  const specs = useMemo(() => {
    const source = product?.specs || {};
    return [
      source.display || source.displaySize || source.displayType || source.displayResolution || source.display,
      source.ram,
      source.storage,
    ].filter(Boolean).slice(0, 3);
  }, [product?.specs]);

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
    if (product) toggleWishlist(product);
  }, [product, toggleWishlist]);

  const handleCompare = useCallback(() => {
    if (product) toggleCompare(product);
  }, [product, toggleCompare]);

  const handleImageError = useCallback((event) => {
    const image = event.currentTarget;
    image.onerror = null;
    image.src = laptopPlaceholder;
  }, []);

  if (!product) return null;

  return (
    <>
      <article className="product-card">
        <div className="product-card-image">
          <div className="product-card-badges">
            {discount > 0 && <span className="product-discount-badge">-{discount}%</span>}
            {product.badge && <span className="product-card-badge">{product.badge}</span>}
          </div>

          <Link to={`/products/${product.id}`} className="product-card-image-link" tabIndex={-1}>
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
            className={`product-wishlist-btn ${wishlisted ? "active" : ""}`}
            onClick={handleWishlist}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wishlisted}
          >
            <i className={`bi ${wishlisted ? "bi-heart-fill" : "bi-heart"}`} />
          </button>

          <button
            type="button"
            className="product-quick-view-btn"
            onClick={() => setQuickViewOpen(true)}
          >
            <i className="bi bi-eye" /> Quick View
          </button>
        </div>

        <div className="product-card-body">
          <p className="product-card-brand">{product.brand || "Laptop"}</p>
          <Link to={`/products/${product.id}`} className="product-card-title">
            {product.name}
          </Link>

          <div className="product-card-rating" aria-label={`Rated ${product.rating || "New"} out of 5`}>
            <span className="product-rating-stars" aria-hidden="true">★★★★★</span>
            <strong>{product.rating || "New"}</strong>
            <small>({product.reviews || 0} reviews)</small>
          </div>

          <div className="product-card-prices">
            <strong>{formatPrice(product.price)}</strong>
            {Number(product.oldPrice) > Number(product.price) && <del>{formatPrice(product.oldPrice)}</del>}
            {discount > 0 && <span className="product-save-label">Save {discount}%</span>}
          </div>

          {specs.length > 0 && (
            <div className="product-card-specs" aria-label="Laptop specifications">
              {specs.map((spec, index) => (
                <span key={`${spec}-${index}`}>
                  <i className={`bi ${index === 0 ? "bi-display" : index === 1 ? "bi-memory" : "bi-device-ssd"}`} />
                  {spec}
                </span>
              ))}
            </div>
          )}

          {stockLabel && (
            <span className={`product-stock-label ${isOutOfStock ? "out" : Number(product.stockQuantity) <= 5 ? "low" : "in"}`}>
              <i className="bi bi-circle-fill" /> {stockLabel}
            </span>
          )}
          {isOutOfStock && <span className="product-stock-out">Currently Out of Stock</span>}

          <div className="product-card-actions">
            <button type="button" className="product-add-cart" onClick={handleAddToCart} disabled={isOutOfStock}>
              <i className="bi bi-cart-plus" /> Add to Cart
            </button>
            <button type="button" className="product-buy-now" onClick={handleBuyNow} disabled={isOutOfStock}>
              <i className="bi bi-lightning-fill" /> {isOutOfStock ? "Unavailable" : "Buy Now"}
            </button>
            <button
              type="button"
              className="product-compare-btn"
              onClick={handleCompare}
              aria-label="Add to compare"
              title="Compare"
            >
              <i className="bi bi-arrow-left-right" />
            </button>
          </div>
        </div>
      </article>

      {quickViewOpen && (
        <div className="product-quick-view-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setQuickViewOpen(false);
        }}>
          <section className="product-quick-view-modal" role="dialog" aria-modal="true" aria-labelledby={`quick-view-title-${product.id}`}>
            <button type="button" className="product-quick-view-close" onClick={() => setQuickViewOpen(false)} aria-label="Close quick view">
              <i className="bi bi-x-lg" />
            </button>
            <div className="product-quick-view-image">
              <img src={product.image || laptopPlaceholder} alt={product.name || "Laptop"} onError={handleImageError} />
            </div>
            <div className="product-quick-view-content">
              <p className="product-card-brand">{product.brand || "Laptop"}</p>
              <h2 id={`quick-view-title-${product.id}`}>{product.name}</h2>
              <div className="product-card-rating"><span className="product-rating-stars">★★★★★</span><strong>{product.rating || "New"}</strong><small>({product.reviews || 0} reviews)</small></div>
              <div className="product-card-prices"><strong>{formatPrice(product.price)}</strong>{Number(product.oldPrice) > Number(product.price) && <del>{formatPrice(product.oldPrice)}</del>}</div>
              <p className="product-quick-view-description">{product.description || "Explore the details and specifications of this laptop."}</p>
              {specs.length > 0 && <div className="product-card-specs">{specs.map((spec, index) => <span key={`${spec}-${index}`}>{spec}</span>)}</div>}
              <button type="button" className="product-add-cart" onClick={handleAddToCart} disabled={isOutOfStock}><i className="bi bi-cart-plus" /> Add to Cart</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

export default memo(ProductCard);
