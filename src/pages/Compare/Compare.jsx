
import { Link } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import "./Compare.css";

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
}

function getSpec(product, key) {
  const value = product?.specs?.[key];

  if (value === undefined || value === null || value === "") {
    return "Not specified";
  }

  return value;
}

function Compare() {
  const {
    compare,
    removeFromCompare,
    clearCompare,
    addToCart,
  } = useStore();

  const specifications = [
    { label: "Brand", key: "brand" },
    { label: "Category", key: "category" },
    { label: "Processor", key: "processor" },
    { label: "RAM", key: "ram" },
    { label: "Storage", key: "storage" },
    { label: "Display", key: "display" },
    { label: "Graphics", key: "graphics" },
    { label: "Operating System", key: "operatingSystem" },
    { label: "Battery", key: "battery" },
    { label: "Weight", key: "weight" },
  ];

  const prices = compare
    .map((product) => Number(product.price))
    .filter((price) => Number.isFinite(price) && price > 0);

  const ratings = compare
    .map((product) => Number(product.rating))
    .filter((rating) => Number.isFinite(rating) && rating > 0);

  const lowestPrice =
    prices.length > 0 ? Math.min(...prices) : null;

  const highestRating =
    ratings.length > 0 ? Math.max(...ratings) : null;

  const handleAddToCart = (product) => {
    addToCart(product, 1);
  };

  const isBestPrice = (product) =>
    lowestPrice !== null &&
    Number(product.price) === lowestPrice;

  const isBestRating = (product) =>
    highestRating !== null &&
    Number(product.rating) === highestRating;

  return (
    <main className="container py-5 compare-page">
      {/* Heading */}
      <div className="compare-heading">
        <div>
          <span className="compare-eyebrow">
            MAKE THE RIGHT CHOICE
          </span>

          <h1>Compare Laptops</h1>

          <p>
            Compare specifications, prices and ratings to find
            the laptop that suits your needs.
          </p>
        </div>

        <span className="compare-count">
          {compare.length} / 4 Laptops
        </span>
      </div>

      {compare.length === 0 ? (
        <div className="compare-empty">
          <div className="compare-empty-icon">
            <i className="bi bi-arrow-left-right"></i>
          </div>

          <h2>No Laptops to Compare</h2>

          <p>
            Add laptops to your comparison list to compare their
            specifications side by side.
          </p>

          <Link
            to="/products"
            className="compare-primary-btn"
          >
            Explore Laptops
          </Link>
        </div>
      ) : (
        <>
          {/* Toolbar */}
          <div className="compare-toolbar">
            <div>
              <p>
                You can compare up to 4 laptops at a time.
              </p>

              <div className="compare-legend">
                <span>
                  <i className="bi bi-check-circle-fill"></i>
                  Lowest price
                </span>

                <span>
                  <i className="bi bi-star-fill"></i>
                  Highest rating
                </span>
              </div>
            </div>

            <button
              type="button"
              className="compare-clear-btn"
              onClick={clearCompare}
            >
              <i className="bi bi-trash"></i>
              Clear All
            </button>
          </div>

          {/* Comparison Table */}
          <div className="compare-table-wrapper">
            <table className="compare-table">
              <thead>
                <tr>
                  <th className="compare-label-column">
                    Laptop Details
                  </th>

                  {compare.map((product) => (
                    <th
                      key={product.id}
                      className="compare-product-column"
                    >
                      <div className="compare-product-card">
                        <button
                          type="button"
                          className="compare-remove-btn"
                          onClick={() =>
                            removeFromCompare(product.id)
                          }
                          aria-label={`Remove ${product.name}`}
                          title="Remove laptop"
                        >
                          <i className="bi bi-x-lg"></i>
                        </button>

                        <Link
                          to={`/products/${product.id}`}
                          className="compare-image-link"
                        >
                          <img
                            src={
                              product.image ||
                              "https://placehold.co/300x220?text=Laptop"
                            }
                            alt={product.name}
                          />
                        </Link>

                        <h3>{product.name}</h3>

                        <strong className="compare-product-price">
                          {formatPrice(product.price)}
                        </strong>

                        <div className="compare-product-badges">
                          {isBestPrice(product) && (
                            <span className="best-price-badge">
                              <i className="bi bi-check-circle-fill"></i>
                              Best Price
                            </span>
                          )}

                          {isBestRating(product) && (
                            <span className="best-rating-badge">
                              <i className="bi bi-star-fill"></i>
                              Top Rated
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          className="compare-cart-btn"
                          onClick={() => handleAddToCart(product)}
                        >
                          <i className="bi bi-cart-plus"></i>
                          Add to Cart
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {/* Price comparison */}
                <tr className="compare-highlight-row">
                  <th>Price</th>

                  {compare.map((product) => (
                    <td
                      key={product.id}
                      className={
                        isBestPrice(product)
                          ? "compare-best-value"
                          : ""
                      }
                    >
                      <strong>
                        {formatPrice(product.price)}
                      </strong>

                      {isBestPrice(product) && (
                        <span className="compare-cell-badge">
                          Lowest
                        </span>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Rating comparison */}
                <tr className="compare-highlight-row">
                  <th>Customer Rating</th>

                  {compare.map((product) => (
                    <td
                      key={product.id}
                      className={
                        isBestRating(product)
                          ? "compare-best-rating"
                          : ""
                      }
                    >
                      <span className="compare-rating-value">
                        <i className="bi bi-star-fill"></i>
                        {product.rating
                          ? `${product.rating} / 5`
                          : "Not rated"}
                      </span>

                      {isBestRating(product) && (
                        <span className="compare-cell-badge">
                          Highest
                        </span>
                      )}

                      {product.reviews > 0 && (
                        <small className="compare-review-count">
                          {product.reviews} reviews
                        </small>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Other specifications */}
                {specifications.map((specification) => (
                  <tr key={specification.key}>
                    <th>{specification.label}</th>

                    {compare.map((product) => {
                      const value =
                        specification.key === "brand" ||
                        specification.key === "category"
                          ? product[specification.key]
                          : getSpec(product, specification.key);

                      return (
                        <td key={product.id}>
                          {value || "Not specified"}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {/* Product actions */}
                <tr>
                  <th>Product Details</th>

                  {compare.map((product) => (
                    <td key={product.id}>
                      <Link
                        to={`/products/${product.id}`}
                        className="compare-details-link"
                      >
                        View Details
                        <i className="bi bi-arrow-right"></i>
                      </Link>
                    </td>
                  ))}
                </tr>

                <tr>
                  <th>Remove</th>

                  {compare.map((product) => (
                    <td key={product.id}>
                      <button
                        type="button"
                        className="compare-remove-text"
                        onClick={() =>
                          removeFromCompare(product.id)
                        }
                      >
                        <i className="bi bi-trash"></i>
                        Remove
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="compare-bottom-link">
        <Link to="/products">
          <i className="bi bi-arrow-left"></i>
          Browse More Laptops
        </Link>
      </div>
    </main>
  );
}

export default Compare;
