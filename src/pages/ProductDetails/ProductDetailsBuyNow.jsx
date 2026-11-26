import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getProducts } from "../../data/products";
import { useStore } from "../../context/StoreContext";
import "./ProductDetailsBuyNow.css";

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
}

function ProductDetailsBuyNow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, setMessage } = useStore();

  const [products, setProducts] = useState(() => getProducts());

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

      window.removeEventListener("storage", refreshProducts);
    };
  }, []);

  const product = useMemo(
    () =>
      products.find(
        (item) => String(item.id) === String(id)
      ),
    [products, id]
  );

  if (!product) return null;

  const hasStockInformation =
    product.stockQuantity !== undefined &&
    product.stockQuantity !== null &&
    product.stockQuantity !== "";

  const isOutOfStock =
    hasStockInformation &&
    Number(product.stockQuantity) <= 0;

  const handleBuyNow = () => {
    if (isOutOfStock) {
      setMessage?.("This laptop is currently out of stock.");
      return;
    }

    addToCart?.(product, 1);
    navigate("/checkout");
  };

  return (
    <div className="pd-buy-now-bar">
      <div className="pd-buy-now-product">
        <img
          src={
            product.image ||
            "https://placehold.co/100x100?text=Laptop"
          }
          alt={product.name || "Laptop"}
        />

        <div>
          <strong>{product.name}</strong>
          <span>{formatPrice(product.price)}</span>
        </div>
      </div>

      <button
        type="button"
        className="pd-buy-now-button"
        onClick={handleBuyNow}
        disabled={isOutOfStock}
      >
        <i className="bi bi-lightning-fill"></i>
        {isOutOfStock ? "Out of Stock" : "Buy Now"}
      </button>
    </div>
  );
}

export default ProductDetailsBuyNow;