import { Link } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import "./ProductCard.css";

function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();

  const discount = Math.round(
    ((product.oldPrice - product.price) / product.oldPrice) * 100
  );

  const wished = isWishlisted(product.id);

  return (
    <article className="product-card">
      <div className="product-image">
        <span className="product-badge">{product.badge}</span>

        <button
          className={`wishlist-btn ${wished ? "wish-active" : ""}`}
          onClick={() => toggleWishlist(product)}
          aria-label="Toggle wishlist"
        >
          <i className={wished ? "bi bi-heart-fill" : "bi bi-heart"}></i>
        </button>

        <Link to={`/products/${product.id}`}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>
      </div>

      <div className="product-info">
        <small className="product-brand">{product.brand}</small>

        <h3>
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>

        <p className="product-specs">{product.specs}</p>

        <div className="product-rating">
          <i className="bi bi-star-fill"></i>
          <strong>{product.rating}</strong>
          <small>({product.reviews} reviews)</small>
        </div>

        <div className="product-pricing">
          <strong>₹{product.price.toLocaleString("en-IN")}</strong>
          <del>₹{product.oldPrice.toLocaleString("en-IN")}</del>
          <span>{discount}% OFF</span>
        </div>

        <button
          className="add-cart-btn"
          onClick={() => addToCart(product)}
        >
          <i className="bi bi-cart-plus"></i> Add to Cart
        </button>
      </div>
    </article>
  );
}

export default ProductCard;