
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import useProducts from "../../hooks/useProducts";
import ProductCard from "../../components/ProductCard/ProductCard";
import Loader from "../../components/Loader/Loader";
import { useStore } from "../../context/StoreContext";
import "./Products.css";

const categories = [
  "All",
  "Gaming",
  "Student",
  "Business",
  "MacBook",
  "Ultrabook",
];

const ITEMS_PER_PAGE = 6;

const getSearchableText = (product) => {
  const specs =
    typeof product.specs === "string"
      ? product.specs
      : JSON.stringify(product.specs || {});

  const features = Array.isArray(product.features)
    ? product.features.join(" ")
    : product.features || "";

  return [
    product.name,
    product.brand,
    product.category,
    product.description,
    specs,
    features,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
};

function Products() {
  const products = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  const productPrices = products
    .map((product) => Number(product.price))
    .filter((price) => Number.isFinite(price) && price > 0);

  const priceFloor = productPrices.length
    ? Math.floor(Math.min(...productPrices) / 1000) * 1000
    : 0;

  const priceCeiling = productPrices.length
    ? Math.ceil(Math.max(...productPrices) / 1000) * 1000
    : 200000;

  const [search, setSearch] = useState(
    searchParams.get("search") || ""
  );
  const [category, setCategory] = useState(
    searchParams.get("category") || "All"
  );
  const [sort, setSort] = useState(
    searchParams.get("sort") || "default"
  );
  const [minRating, setMinRating] = useState(
    searchParams.get("rating") || "all"
  );
  const [selectedBrand, setSelectedBrand] = useState(
    searchParams.get("brand") || "all"
  );
  const [minPrice, setMinPrice] = useState(
    searchParams.get("minPrice") || ""
  );
  const [maxPrice, setMaxPrice] = useState(
    searchParams.get("maxPrice") || ""
  );

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const { message, setMessage } = useStore();

  // Available brands are generated from the current catalogue.
  const brands = useMemo(() => {
    return [
      ...new Set(
        products
          .map((product) => product.brand)
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b));
  }, [products]);

  const effectiveMinPrice =
    minPrice === "" ? priceFloor : Number(minPrice);

  const effectiveMaxPrice =
    maxPrice === "" ? priceCeiling : Number(maxPrice);

  // Synchronize filters with browser URL changes.
  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "All");
    setSort(searchParams.get("sort") || "default");
    setMinRating(searchParams.get("rating") || "all");
    setSelectedBrand(searchParams.get("brand") || "all");
    setMinPrice(searchParams.get("minPrice") || "");
    setMaxPrice(searchParams.get("maxPrice") || "");
    setPage(1);
  }, [searchParams]);

  // Initial loading animation.
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(timer);
  }, []);

  // Clear store notification after 2.5 seconds.
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => setMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [message, setMessage]);

  // Write current filters to the URL.
  const updateURL = (filters) => {
    const params = {};

    if (filters.search.trim()) {
      params.search = filters.search.trim();
    }

    if (filters.category !== "All") {
      params.category = filters.category;
    }

    if (filters.sort !== "default") {
      params.sort = filters.sort;
    }

    if (filters.minRating !== "all") {
      params.rating = filters.minRating;
    }

    if (filters.selectedBrand !== "all") {
      params.brand = filters.selectedBrand;
    }

    if (filters.minPrice !== "") {
      params.minPrice = filters.minPrice;
    }

    if (filters.maxPrice !== "") {
      params.maxPrice = filters.maxPrice;
    }

    setSearchParams(params);
  };

  const getCurrentFilters = () => ({
    search,
    category,
    sort,
    minRating,
    selectedBrand,
    minPrice,
    maxPrice,
  });

  const updateFilter = (key, value) => {
    const next = {
      ...getCurrentFilters(),
      [key]: value,
    };

    if (key === "search") setSearch(value);
    if (key === "category") setCategory(value);
    if (key === "sort") setSort(value);
    if (key === "minRating") setMinRating(value);
    if (key === "selectedBrand") setSelectedBrand(value);
    if (key === "minPrice") setMinPrice(value);
    if (key === "maxPrice") setMaxPrice(value);

    setPage(1);
    updateURL(next);
  };

  // Apply all selected filters.
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (category !== "All") {
      result = result.filter((product) => {
        const productCategory = String(product.category || "")
          .replace(/\s+laptop$/i, "")
          .trim();

        return (
          productCategory.toLowerCase() ===
          category.toLowerCase()
        );
      });
    }

    if (search.trim()) {
      const keyword = search.trim().toLowerCase();

      result = result.filter((product) =>
        getSearchableText(product).includes(keyword)
      );
    }

    if (selectedBrand !== "all") {
      result = result.filter(
        (product) =>
          String(product.brand || "").toLowerCase() ===
          selectedBrand.toLowerCase()
      );
    }

    result = result.filter((product) => {
      const price = Number(product.price);

      return (
        price >= effectiveMinPrice &&
        price <= effectiveMaxPrice
      );
    });

    if (minRating !== "all") {
      result = result.filter(
        (product) =>
          Number(product.rating) >= Number(minRating)
      );
    }

    if (sort === "low") {
      result.sort(
        (a, b) => Number(a.price) - Number(b.price)
      );
    } else if (sort === "high") {
      result.sort(
        (a, b) => Number(b.price) - Number(a.price)
      );
    } else if (sort === "rating") {
      result.sort(
        (a, b) => Number(b.rating) - Number(a.rating)
      );
    } else if (sort === "deals") {
      result.sort((a, b) => {
        const discountA =
          Number(a.oldPrice || 0) - Number(a.price || 0);
        const discountB =
          Number(b.oldPrice || 0) - Number(b.price || 0);

        return discountB - discountA;
      });
    }

    return result;
  }, [
    products,
    category,
    search,
    selectedBrand,
    effectiveMinPrice,
    effectiveMaxPrice,
    minRating,
    sort,
  ]);

  // Active filters count.
  const activeFilterCount = [
    search.trim() !== "",
    category !== "All",
    selectedBrand !== "all",
    minRating !== "all",
    minPrice !== "",
    maxPrice !== "",
  ].filter(Boolean).length;

  const hasActiveFilters = activeFilterCount > 0;

  // Pagination.
  const totalPages = Math.ceil(
    filteredProducts.length / ITEMS_PER_PAGE
  );

  const startIndex = (page - 1) * ITEMS_PER_PAGE;

  const visibleProducts = filteredProducts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("default");
    setMinRating("all");
    setSelectedBrand("all");
    setMinPrice("");
    setMaxPrice("");
    setPage(1);
    setSearchParams({});
  };

  const formatPrice = (price) =>
    `₹${Number(price).toLocaleString("en-IN")}`;

  const handleMinPriceChange = (value) => {
    const nextMin = Number(value);

    if (nextMin > effectiveMaxPrice) {
      const next = {
        ...getCurrentFilters(),
        minPrice: String(effectiveMaxPrice),
        maxPrice: String(nextMin),
      };

      setMinPrice(String(effectiveMaxPrice));
      setMaxPrice(String(nextMin));
      setPage(1);
      updateURL(next);
      return;
    }

    updateFilter("minPrice", String(nextMin));
  };

  const handleMaxPriceChange = (value) => {
    const nextMax = Number(value);

    if (nextMax < effectiveMinPrice) {
      const next = {
        ...getCurrentFilters(),
        minPrice: String(nextMax),
        maxPrice: String(effectiveMinPrice),
      };

      setMinPrice(String(nextMax));
      setMaxPrice(String(effectiveMinPrice));
      setPage(1);
      updateURL(next);
      return;
    }

    updateFilter("maxPrice", String(nextMax));
  };

  return (
    <main className="products-page">
      <div className="container">
        <div className="products-breadcrumb">
          <Link to="/">Home</Link>
          <i className="bi bi-chevron-right"></i>
          <span>Laptops</span>
        </div>

        <div className="products-heading">
          <div>
            <span className="section-eyebrow">
              EXPLORE OUR COLLECTION
            </span>

            <h1>Find Your Perfect Laptop</h1>

            <p>
              Compare specifications, discover deals and choose
              the laptop that matches your needs.
            </p>
          </div>

          <span className="products-count">
            {filteredProducts.length} Products
          </span>
        </div>

        <div className="products-layout">
          {/* Filter Sidebar */}
          <aside className="products-sidebar">
            <div className="sidebar-title">
              <h3>
                Filters
                {activeFilterCount > 0 && (
                  <span className="filter-count">
                    {activeFilterCount}
                  </span>
                )}
              </h3>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                >
                  Reset
                </button>
              )}
            </div>

            {/* Categories */}
            <div className="filter-group">
              <h4>Categories</h4>

              {categories.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={`category-filter ${
                    category === item ? "selected" : ""
                  }`}
                  onClick={() =>
                    updateFilter("category", item)
                  }
                >
                  <span>
                    {item === "All"
                      ? "All Laptops"
                      : `${item} Laptops`}
                  </span>

                  {category === item && (
                    <i className="bi bi-check-circle-fill"></i>
                  )}
                </button>
              ))}
            </div>

            {/* Brand filters */}
            <div className="filter-group">
              <h4>Brands</h4>

              <label className="brand-filter">
                <input
                  type="radio"
                  name="brand"
                  checked={selectedBrand === "all"}
                  onChange={() =>
                    updateFilter("selectedBrand", "all")
                  }
                />
                <span>All Brands</span>
              </label>

              {brands.map((brand) => (
                <label
                  className="brand-filter"
                  key={brand}
                >
                  <input
                    type="radio"
                    name="brand"
                    checked={selectedBrand === brand}
                    onChange={() =>
                      updateFilter("selectedBrand", brand)
                    }
                  />
                  <span>{brand}</span>
                </label>
              ))}
            </div>

            {/* Price range */}
            <div className="filter-group">
              <h4>Price Range</h4>

              <div className="price-range-values">
                <span>{formatPrice(effectiveMinPrice)}</span>
                <span>{formatPrice(effectiveMaxPrice)}</span>
              </div>

              <div className="price-slider-control">
                <label htmlFor="min-price-slider">
                  Minimum price
                </label>
                <input
                  id="min-price-slider"
                  type="range"
                  min={priceFloor}
                  max={priceCeiling}
                  step="1000"
                  value={effectiveMinPrice}
                  onChange={(e) =>
                    handleMinPriceChange(e.target.value)
                  }
                />

                <label htmlFor="max-price-slider">
                  Maximum price
                </label>
                <input
                  id="max-price-slider"
                  type="range"
                  min={priceFloor}
                  max={priceCeiling}
                  step="1000"
                  value={effectiveMaxPrice}
                  onChange={(e) =>
                    handleMaxPriceChange(e.target.value)
                  }
                />
              </div>

              <button
                type="button"
                className="reset-price-button"
                onClick={() => {
                  const next = {
                    ...getCurrentFilters(),
                    minPrice: "",
                    maxPrice: "",
                  };

                  setMinPrice("");
                  setMaxPrice("");
                  setPage(1);
                  updateURL(next);
                }}
              >
                Reset price range
              </button>
            </div>

            {/* Rating */}
            <div className="filter-group">
              <h4>Minimum Rating</h4>

              <select
                value={minRating}
                onChange={(e) =>
                  updateFilter("minRating", e.target.value)
                }
                aria-label="Filter by minimum rating"
              >
                <option value="all">All Ratings</option>
                <option value="4">4 Stars & Above</option>
                <option value="4.5">4.5 Stars & Above</option>
                <option value="4.8">4.8 Stars & Above</option>
              </select>
            </div>

            <div className="sidebar-note">
              <i className="bi bi-info-circle"></i>
              <p>
                Combine brand, price, category and rating filters
                to find the right laptop.
              </p>
            </div>
          </aside>

          {/* Product Listing */}
          <section className="products-main">
            <div className="products-toolbar">
              <div className="products-search">
                <i className="bi bi-search"></i>

                <input
                  type="search"
                  placeholder="Search laptops or brands..."
                  value={search}
                  onChange={(e) =>
                    updateFilter("search", e.target.value)
                  }
                  aria-label="Search laptops or brands"
                />

                {search && (
                  <button
                    type="button"
                    className="products-search-clear"
                    onClick={() => updateFilter("search", "")}
                    aria-label="Clear search"
                  >
                    <i className="bi bi-x-circle"></i>
                  </button>
                )}
              </div>

              <select
                value={sort}
                onChange={(e) =>
                  updateFilter("sort", e.target.value)
                }
                aria-label="Sort products"
              >
                <option value="default">Recommended</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
                <option value="deals">Best Deals</option>
              </select>
            </div>

            <div className="active-filters">
              <span>
                Showing {filteredProducts.length} results
              </span>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                >
                  Clear all filters ×
                </button>
              )}
            </div>

            {loading ? (
              <Loader />
            ) : visibleProducts.length > 0 ? (
              <>
                <div className="products-grid">
                  {visibleProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="products-pagination">
                    <button
                      type="button"
                      disabled={page === 1}
                      onClick={() =>
                        setPage((current) => current - 1)
                      }
                    >
                      <i className="bi bi-chevron-left"></i>
                      Previous
                    </button>

                    {Array.from(
                      { length: totalPages },
                      (_, index) => (
                        <button
                          type="button"
                          key={index}
                          className={
                            page === index + 1 ? "active" : ""
                          }
                          onClick={() =>
                            setPage(index + 1)
                          }
                        >
                          {index + 1}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      disabled={page === totalPages}
                      onClick={() =>
                        setPage((current) => current + 1)
                      }
                    >
                      Next
                      <i className="bi bi-chevron-right"></i>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="products-empty">
                <i className="bi bi-search"></i>
                <h2>No Products Found</h2>
                <p>
                  We couldn't find laptops matching your search
                  and filters. Try changing your selections.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      {message && (
        <div className="products-toast">
          <i className="bi bi-check-circle-fill"></i>
          {message}
        </div>
      )}
    </main>
  );
}

export default Products;
