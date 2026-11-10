import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import products from "../../data/products";
import ProductCard from "../../components/ProductCard/ProductCard";
import Loader from "../../components/Loader/Loader";
import { useStore } from "../../context/StoreContext";
import "./Products.css";

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(
    searchParams.get("category") || "All"
  );
  const [sort, setSort] = useState(searchParams.get("sort") || "default");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const { message, setMessage } = useStore();

  const itemsPerPage = 6;

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "All");
    setSort(searchParams.get("sort") || "default");
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);

    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => setMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [message, setMessage]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (category !== "All") {
      result = result.filter((product) => product.category === category);
    }

    if (search.trim()) {
      result = result.filter((product) =>
        `${product.name} ${product.brand} ${product.category}`
          .toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sort === "deals") {
      result.sort(
        (a, b) =>
          (b.oldPrice - b.price) - (a.oldPrice - a.price)
      );
    }

    return result;
  }, [category, search, sort]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (page - 1) * itemsPerPage;

  const visibleProducts = filteredProducts.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const updateURL = (nextSearch, nextCategory, nextSort) => {
    const params = {};

    if (nextSearch.trim()) params.search = nextSearch.trim();
    if (nextCategory !== "All") params.category = nextCategory;
    if (nextSort !== "default") params.sort = nextSort;

    setSearchParams(params);
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
    updateURL(value, category, sort);
  };

  const handleCategory = (value) => {
    setCategory(value);
    setPage(1);
    updateURL(search, value, sort);
  };

  const handleSort = (value) => {
    setSort(value);
    setPage(1);
    updateURL(search, category, value);
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSort("default");
    setPage(1);
    setSearchParams({});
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
            <span className="section-eyebrow">EXPLORE OUR COLLECTION</span>
            <h1>Find Your Perfect Laptop</h1>
            <p>Compare specifications, discover deals and choose your laptop.</p>
          </div>

          <span className="products-count">
            {filteredProducts.length} Products
          </span>
        </div>

        <div className="products-layout">
          <aside className="products-sidebar">
            <h3>Categories</h3>

            {["All", "Gaming", "Student", "Business", "MacBook"].map((item) => (
              <button
                key={item}
                className={category === item ? "selected" : ""}
                onClick={() => handleCategory(item)}
              >
                <span>{item === "All" ? "All Laptops" : `${item} Laptops`}</span>
                <i className="bi bi-chevron-right"></i>
              </button>
            ))}

            <div className="sidebar-note">
              <i className="bi bi-info-circle"></i>
              <p>Use the filters to find laptops that match your needs.</p>
            </div>
          </aside>

          <section className="products-main">
            <div className="products-toolbar">
              <div className="products-search">
                <i className="bi bi-search"></i>
                <input
                  type="search"
                  placeholder="Search laptops or brands..."
                  value={search}
                  onChange={(e) => handleSearch(e.target.value)}
                />
              </div>

              <select
                value={sort}
                onChange={(e) => handleSort(e.target.value)}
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
              <span>Showing {filteredProducts.length} results</span>

              {(category !== "All" || search || sort !== "default") && (
                <button onClick={clearFilters}>Clear all filters ×</button>
              )}
            </div>

            {loading ? (
              <Loader />
            ) : visibleProducts.length > 0 ? (
              <>
                <div className="products-grid">
                  {visibleProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="products-pagination">
                    <button
                      disabled={page === 1}
                      onClick={() => setPage((current) => current - 1)}
                    >
                      <i className="bi bi-chevron-left"></i> Previous
                    </button>

                    {Array.from({ length: totalPages }, (_, index) => (
                      <button
                        key={index}
                        className={page === index + 1 ? "active" : ""}
                        onClick={() => setPage(index + 1)}
                      >
                        {index + 1}
                      </button>
                    ))}

                    <button
                      disabled={page === totalPages}
                      onClick={() => setPage((current) => current + 1)}
                    >
                      Next <i className="bi bi-chevron-right"></i>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="products-empty">
                <i className="bi bi-search"></i>
                <h2>No Products Found</h2>
                <p>
                  We couldn't find laptops matching your search.
                  Try changing your search or category.
                </p>
                <button onClick={clearFilters}>Clear Filters</button>
              </div>
            )}
          </section>
        </div>
      </div>

      {message && (
        <div className="products-toast">
          <i className="bi bi-check-circle-fill"></i> {message}
        </div>
      )}
    </main>
  );
}

export default Products;