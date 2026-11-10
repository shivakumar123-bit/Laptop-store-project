import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import "./Navbar.css";

function Navbar() {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);

  const { cartCount, wishlist } = useStore();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();

    if (search.trim()) {
      navigate(`/products?search=${encodeURIComponent(search.trim())}`);
      setMenuOpen(false);
    }
  };

  const goToCategory = (category) => {
    navigate(`/products?category=${encodeURIComponent(category)}`);
    setCategoryOpen(false);
    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="container">
        <div className="navbar-main">
          <Link to="/" className="brand-logo">
            <span className="brand-icon">
              <i className="bi bi-laptop"></i>
            </span>
            Laptop<span>Hub</span>
          </Link>

          <form className="navbar-search" onSubmit={handleSearch}>
            <i className="bi bi-search"></i>
            <input
              type="search"
              placeholder="Search laptops, brands, specs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>

          <div className="navbar-actions">
            <Link to="/wishlist" className="nav-action">
              <span className="nav-icon">
                <i className="bi bi-heart"></i>
                {wishlist.length > 0 && (
                  <span className="nav-count">{wishlist.length}</span>
                )}
              </span>
              <small>Wishlist</small>
            </Link>

            <Link to="/cart" className="nav-action">
              <span className="nav-icon">
                <i className="bi bi-cart3"></i>
                {cartCount > 0 && (
                  <span className="nav-count">{cartCount}</span>
                )}
              </span>
              <small>Cart</small>
            </Link>

            <Link to="/login" className="login-link">
              <i className="bi bi-person"></i> Login
            </Link>
          </div>

          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            <i className={`bi ${menuOpen ? "bi-x-lg" : "bi-list"}`}></i>
          </button>
        </div>

        <nav className={`navbar-links ${menuOpen ? "show-menu" : ""}`}>
          <NavLink to="/" end onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>

          <div className="category-nav">
            <button
              type="button"
              onClick={() => setCategoryOpen(!categoryOpen)}
              aria-expanded={categoryOpen}
            >
              Laptops <i className="bi bi-chevron-down"></i>
            </button>

            {categoryOpen && (
              <div className="category-dropdown">
                {["Gaming", "Student", "Business", "MacBook"].map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => goToCategory(item)}
                  >
                    {item} Laptops
                  </button>
                ))}
                <button type="button" onClick={() => goToCategory("All")}>
                  View All Laptops
                </button>
              </div>
            )}
          </div>

          <NavLink to="/products?category=Gaming" onClick={() => setMenuOpen(false)}>
            Gaming
          </NavLink>
          <NavLink to="/products?category=Student" onClick={() => setMenuOpen(false)}>
            Student
          </NavLink>
          <NavLink to="/products?category=Business" onClick={() => setMenuOpen(false)}>
            Business
          </NavLink>
          <NavLink to="/compare" onClick={() => setMenuOpen(false)}>
            Compare
          </NavLink>
          <NavLink to="/products?sort=deals" onClick={() => setMenuOpen(false)}>
            Deals
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;