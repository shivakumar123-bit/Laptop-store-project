
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import "./Wishlist.css";
import "./WishlistEnhancement.css";

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
}

function getStockInfo(product) {
  if (
    product.stockQuantity === undefined ||
    product.stockQuantity === null ||
    product.stockQuantity === ""
  ) {
    return {
      label: "Stock information unavailable",
      className: "unknown",
      available: true,
      quantity: null,
    };
  }

  const stock = Math.max(0, Number(product.stockQuantity) || 0);

  if (stock === 0) {
    return {
      label: "Out of Stock",
      className: "out",
      available: false,
      quantity: 0,
    };
  }

  if (stock <= 5) {
    return {
      label: `Only ${stock} left`,
      className: "low",
      available: true,
      quantity: stock,
    };
  }

  return {
    label: "In Stock",
    className: "in",
    available: true,
    quantity: stock,
  };
}

function Wishlist() {
  const {
    wishlist = [],
    addToCart,
    removeFromWishlist,
    setMessage,
  } = useStore();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [sortBy, setSortBy] = useState("recent");
  const [maxPrice, setMaxPrice] = useState(0);

  const brands = useMemo(() => {
    return [
      "All",
      ...new Set(
        wishlist
          .map((product) => product.brand)
          .filter(Boolean)
          .sort((a, b) => a.localeCompare(b))
      ),
    ];
  }, [wishlist]);

  const highestPrice = useMemo(() => {
    return Math.max(
      0,
      ...wishlist.map((product) => Number(product.price) || 0)
    );
  }, [wishlist]);

  const effectiveMaxPrice =
    maxPrice === 0 ? highestPrice : maxPrice;

  const availableCount = wishlist.filter(
    (product) => getStockInfo(product).available
  ).length;

  const filteredProducts = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    const result = wishlist.filter((product) => {
      const matchesSearch =
        !search ||
        String(product.name || "").toLowerCase().includes(search) ||
        String(product.brand || "").toLowerCase().includes(search);

      const matchesBrand =
        selectedBrand === "All" ||
        product.brand === selectedBrand;

      const matchesPrice =
        (Number(product.price) || 0) <= effectiveMaxPrice;

      return matchesSearch && matchesBrand && matchesPrice;
    });

    return [...result].sort((a, b) => {
      if (sortBy === "price-low") {
        return Number(a.price || 0) - Number(b.price || 0);
      }

      if (sortBy === "price-high") {
        return Number(b.price || 0) - Number(a.price || 0);
      }

      if (sortBy === "name") {
        return String(a.name || "").localeCompare(
          String(b.name || "")
        );
      }

      if (sortBy === "discount") {
        const discountA =
          a.oldPrice > a.price
            ? (a.oldPrice - a.price) / a.oldPrice
            : 0;

        const discountB =
          b.oldPrice > b.price
            ? (b.oldPrice - b.price) / b.oldPrice
            : 0;

        return discountB - discountA;
      }

      return 0;
    });
  }, [
    wishlist,
    searchTerm,
    selectedBrand,
    effectiveMaxPrice,
    sortBy,
  ]);

  const handleMoveToCart = (product) => {
    const stock = getStockInfo(product);

    if (!stock.available) {
      setMessage?.(`${product.name} is currently out of stock`);
      return;
    }

    addToCart(product, 1);
    removeFromWishlist(product.id);
    setMessage?.(`${product.name} moved to your cart`);
  };

  const handleMoveAllToCart = () => {
    const availableProducts = wishlist.filter(
      (product) => getStockInfo(product).available
    );

    if (availableProducts.length === 0) {
      setMessage?.("No available products to move to cart");
      return;
    }

    availableProducts.forEach((product) => {
      addToCart(product, 1);
      removeFromWishlist(product.id);
    });

    setMessage?.(
      `${availableProducts.length} products moved to your cart`
    );
  };

  const handleRemove = (product) => {
    removeFromWishlist(product.id);
    setMessage?.(`${product.name} removed from wishlist`);
  };

  const handleClearWishlist = () => {
    if (wishlist.length === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove all products from your wishlist?"
    );

    if (!confirmed) return;

    wishlist.forEach((product) => {
      removeFromWishlist(product.id);
    });

    setMessage?.("Wishlist cleared");
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedBrand("All");
    setSortBy("recent");
    setMaxPrice(0);
  };

  return (
    <main className="container py-5 wishlist-page">
      <div className="wishlist-heading">
        <div>
          <span className="wishlist-eyebrow">YOUR COLLECTION</span>
          <h1>My Wishlist</h1>
          <p>Keep your favourite laptops saved in one place.</p>
        </div>

        <div className="wishlist-count">
          <i className="bi bi-heart-fill"></i>
          <span>
            {wishlist.length} {wishlist.length === 1 ? "Item" : "Items"}
          </span>
        </div>
      </div>

      {wishlist.length === 0 ? (
        <div className="wishlist-empty">
          <div className="wishlist-empty-icon">
            <i className="bi bi-heart"></i>
          </div>

          <h2>Your Wishlist is Empty</h2>

          <p>
            You haven't saved any laptops yet. Explore our collection
            and add your favourite laptops here.
          </p>

          <Link to="/products" className="wishlist-shop-btn">
            <i className="bi bi-laptop"></i>
            Explore Laptops
          </Link>
        </div>
      ) : (
        <>
          <section className="wishlist-summary">
            <div className="wishlist-summary-item">
              <span className="wishlist-summary-icon">
                <i className="bi bi-heart-fill"></i>
              </span>
              <div>
                <strong>{wishlist.length}</strong>
                <span>Saved Laptops</span>
              </div>
            </div>

            <div className="wishlist-summary-item">
              <span className="wishlist-summary-icon available">
                <i className="bi bi-check-circle-fill"></i>
              </span>
              <div>
                <strong>{availableCount}</strong>
                <span>Available Now</span>
              </div>
            </div>

            <Link to="/products" className="wishlist-continue">
              Continue Shopping
              <i className="bi bi-arrow-right"></i>
            </Link>
          </section>

          <section className="wishlist-management">
            <div className="wishlist-management-heading">
              <div>
                <h2>Manage Your Wishlist</h2>
                <p>
                  Search, filter, and organize your saved laptops.
                </p>
              </div>

              <div className="wishlist-management-actions">
                <button
                  type="button"
                  className="wishlist-move-all-btn"
                  onClick={handleMoveAllToCart}
                  disabled={availableCount === 0}
                >
                  <i className="bi bi-cart-plus"></i>
                  Move Available to Cart
                </button>

                <button
                  type="button"
                  className="wishlist-clear-btn"
                  onClick={handleClearWishlist}
                >
                  <i className="bi bi-trash3"></i>
                  Clear Wishlist
                </button>
              </div>
            </div>

            <div className="wishlist-filters">
              <div className="wishlist-search">
                <i className="bi bi-search"></i>
                <input
                  type="search"
                  placeholder="Search laptop or brand..."
                  value={searchTerm}
                  onChange={(event) =>
                    setSearchTerm(event.target.value)
                  }
                  aria-label="Search wishlist"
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

              <select
                value={selectedBrand}
                onChange={(event) =>
                  setSelectedBrand(event.target.value)
                }
                aria-label="Filter by brand"
              >
                {brands.map((brand) => (
                  <option value={brand} key={brand}>
                    {brand === "All" ? "All Brands" : brand}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                aria-label="Sort wishlist"
              >
                <option value="recent">Recently Added</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="discount">Biggest Discount</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>

            {highestPrice > 0 && (
              <div className="wishlist-price-filter">
                <div>
                  <label htmlFor="wishlist-price-range">
                    Maximum Price
                  </label>
                  <strong>
                    {formatPrice(effectiveMaxPrice)}
                  </strong>
                </div>

                <input
                  id="wishlist-price-range"
                  type="range"
                  min="0"
                  max={highestPrice}
                  step={Math.max(1, Math.round(highestPrice / 100))}
                  value={effectiveMaxPrice}
                  onChange={(event) =>
                    setMaxPrice(Number(event.target.value))
                  }
                />

                <div className="wishlist-price-range-labels">
                  <span>₹0</span>
                  <span>{formatPrice(highestPrice)}</span>
                </div>
              </div>
            )}

            <div className="wishlist-results-row">
              <span>
                Showing <strong>{filteredProducts.length}</strong> of{" "}
                <strong>{wishlist.length}</strong> saved laptops
              </span>

              <button type="button" onClick={clearFilters}>
                <i className="bi bi-arrow-counterclockwise"></i>
                Reset Filters
              </button>
            </div>
          </section>

          {filteredProducts.length === 0 ? (
            <div className="wishlist-filter-empty">
              <i className="bi bi-search"></i>
              <h3>No matching laptops found</h3>
              <p>
                Try changing your search term, brand, or price range.
              </p>
              <button
                type="button"
                className="wishlist-shop-btn"
                onClick={clearFilters}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="wishlist-grid">
              {filteredProducts.map((product) => {
                const stockInfo = getStockInfo(product);

                const discount =
                  Number(product.oldPrice) > Number(product.price)
                    ? Math.round(
                        ((Number(product.oldPrice) -
                          Number(product.price)) /
                          Number(product.oldPrice)) *
                          100
                      )
                    : 0;

                return (
                  <article className="wishlist-card" key={product.id}>
                    <div className="wishlist-card-image">
                      {discount > 0 && (
                        <span className="wishlist-discount">
                          {discount}% OFF
                        </span>
                      )}

                      <button
                        type="button"
                        className="wishlist-remove-btn"
                        onClick={() => handleRemove(product)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        title="Remove from Wishlist"
                      >
                        <i className="bi bi-trash3"></i>
                      </button>

                      <Link
                        to={`/products/${product.id}`}
                        className="wishlist-image-link"
                      >
                        <img
                          src={
                            product.image ||
                            "https://placehold.co/600x400?text=Laptop"
                          }
                          alt={product.name || "Laptop"}
                          loading="lazy"
                        />
                      </Link>
                    </div>

                    <div className="wishlist-card-body">
                      <span className="wishlist-brand">
                        {product.brand || "Laptop"}
                      </span>

                      <Link
                        to={`/products/${product.id}`}
                        className="wishlist-product-name"
                      >
                        {product.name || "Laptop"}
                      </Link>

                      <div className="wishlist-rating">
                        <i className="bi bi-star-fill"></i>
                        <strong>{product.rating || "New"}</strong>
                        <span>({product.reviews || 0} reviews)</span>
                      </div>

                      <div className="wishlist-price">
                        <strong>{formatPrice(product.price)}</strong>

                        {Number(product.oldPrice) >
                          Number(product.price) && (
                          <del>{formatPrice(product.oldPrice)}</del>
                        )}
                      </div>

                      <div
                        className={`wishlist-stock ${stockInfo.className}`}
                      >
                        <span className="wishlist-stock-dot"></span>
                        {stockInfo.label}
                      </div>

                      <div className="wishlist-card-actions">
                        <button
                          type="button"
                          className="wishlist-cart-btn"
                          onClick={() => handleMoveToCart(product)}
                          disabled={!stockInfo.available}
                        >
                          <i className="bi bi-cart-plus"></i>
                          {stockInfo.available
                            ? "Move to Cart"
                            : "Out of Stock"}
                        </button>

                        <Link
                          to={`/products/${product.id}`}
                          className="wishlist-view-btn"
                          aria-label={`View ${product.name}`}
                          title="View Details"
                        >
                          <i className="bi bi-eye"></i>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </main>
  );
}

export default Wishlist;
