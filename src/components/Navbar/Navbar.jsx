
import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import useProducts from "../../hooks/useProducts";
import "./Navbar.css";
import "./NavbarSearch.css";

const RECENT_SEARCHES_KEY = "laptophub_recent_searches";

function getProductSearchText(product) {
  return [
    product.name,
    product.brand,
    product.category,
    product.description,
    JSON.stringify(product.specs || {}),
    ...(Array.isArray(product.features) ? product.features : []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function readRecentSearches() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(RECENT_SEARCHES_KEY) || "[]"
    );

    return Array.isArray(saved) ? saved.slice(0, 5) : [];
  } catch {
    return [];
  }
}

function Navbar() {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileAvatar, setProfileAvatar] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState(
    readRecentSearches
  );

  const products = useProducts();

  const {
    cartCount,
    wishlist,
    user,
    isAuthenticated,
    logout,
  } = useStore();

  const navigate = useNavigate();

  const suggestions = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return [];

    return products
      .filter((product) =>
        getProductSearchText(product).includes(keyword)
      )
      .slice(0, 6);
  }, [products, search]);

  useEffect(() => {
    const loadProfileAvatar = () => {
      if (!user?.email) {
        setProfileAvatar("");
        return;
      }

      try {
        const storageKey = `laptophub_profile_${String(
          user.email
        ).toLowerCase()}`;

        const savedProfile = JSON.parse(
          localStorage.getItem(storageKey) || "{}"
        );

        setProfileAvatar(savedProfile.avatar || "");
      } catch (error) {
        console.error("Unable to load profile picture:", error);
        setProfileAvatar("");
      }
    };

    loadProfileAvatar();

    window.addEventListener(
      "laptophub:profile-updated",
      loadProfileAvatar
    );
    window.addEventListener("storage", loadProfileAvatar);

    return () => {
      window.removeEventListener(
        "laptophub:profile-updated",
        loadProfileAvatar
      );
      window.removeEventListener("storage", loadProfileAvatar);
    };
  }, [user?.email]);

  const closeMenus = () => {
    setMenuOpen(false);
    setCategoryOpen(false);
    setProfileOpen(false);
    setSuggestionsOpen(false);
  };

  const saveRecentSearch = (term) => {
    const cleanedTerm = term.trim();

    if (!cleanedTerm) return;

    const updated = [
      cleanedTerm,
      ...recentSearches.filter(
        (item) => item.toLowerCase() !== cleanedTerm.toLowerCase()
      ),
    ].slice(0, 5);

    setRecentSearches(updated);

    localStorage.setItem(
      RECENT_SEARCHES_KEY,
      JSON.stringify(updated)
    );
  };

  const performSearch = (term) => {
    const cleanedTerm = term.trim();

    if (!cleanedTerm) return;

    saveRecentSearch(cleanedTerm);
    setSearch(cleanedTerm);
    closeMenus();

    navigate(`/products?search=${encodeURIComponent(cleanedTerm)}`);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    performSearch(search);
  };

  const selectProduct = (product) => {
    saveRecentSearch(product.name);
    setSearch("");
    closeMenus();
    navigate(`/products/${product.id}`);
  };

  const goToCategory = (category) => {
    navigate(
      `/products?category=${encodeURIComponent(category)}`
    );
    closeMenus();
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  };

  const handleLogout = () => {
    logout();
    closeMenus();
    navigate("/");
  };

  return (
    <header className="site-header">
      <div className="container">
        <div className="navbar-main">
          <Link
            to="/"
            className="brand-logo"
            onClick={closeMenus}
          >
            <span className="brand-icon">
              <i className="bi bi-laptop"></i>
            </span>
            Laptop<span>Hub</span>
          </Link>

          {/* Live Search */}
          <div className="navbar-search-wrapper">
            <form
              className="navbar-search"
              onSubmit={handleSearch}
            >
              <i className="bi bi-search"></i>

              <input
                type="search"
                placeholder="Search laptops, brands, specs..."
                value={search}
                onFocus={() => setSuggestionsOpen(true)}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setSuggestionsOpen(true);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setSuggestionsOpen(false);
                  }
                }}
                aria-label="Search laptops"
                aria-expanded={suggestionsOpen}
              />

              {search && (
                <button
                  type="button"
                  className="navbar-search-clear"
                  onClick={() => {
                    setSearch("");
                    setSuggestionsOpen(true);
                  }}
                  aria-label="Clear search"
                >
                  <i className="bi bi-x-circle"></i>
                </button>
              )}

              <button type="submit">Search</button>
            </form>

            {suggestionsOpen && (
              <div className="navbar-search-dropdown">
                {search.trim() ? (
                  <>
                    <div className="search-dropdown-heading">
                      <span>Matching laptops</span>
                      <small>{suggestions.length} found</small>
                    </div>

                    {suggestions.length > 0 ? (
                      suggestions.map((product) => (
                        <button
                          type="button"
                          className="search-suggestion"
                          key={product.id}
                          onClick={() => selectProduct(product)}
                        >
                          <img
                            src={
                              product.image ||
                              "https://placehold.co/80x80?text=Laptop"
                            }
                            alt=""
                          />

                          <span className="search-suggestion-info">
                            <strong>{product.name}</strong>
                            <small>
                              {product.brand} · {product.category}
                            </small>
                          </span>

                          <i className="bi bi-arrow-up-left"></i>
                        </button>
                      ))
                    ) : (
                      <div className="search-no-results">
                        <i className="bi bi-search"></i>
                        <p>No matching laptops found.</p>

                        <button
                          type="button"
                          onClick={() => performSearch(search)}
                        >
                          Search all products
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      className="search-view-all"
                      onClick={() => performSearch(search)}
                    >
                      View all search results
                      <i className="bi bi-arrow-right"></i>
                    </button>
                  </>
                ) : (
                  recentSearches.length > 0 && (
                    <>
                      <div className="search-dropdown-heading">
                        <span>Recent searches</span>

                        <button
                          type="button"
                          onClick={clearRecentSearches}
                        >
                          Clear
                        </button>
                      </div>

                      {recentSearches.map((term, index) => (
                        <button
                          type="button"
                          className="recent-search-item"
                          key={`${term}-${index}`}
                          onClick={() => performSearch(term)}
                        >
                          <i className="bi bi-clock-history"></i>
                          <span>{term}</span>
                          <i className="bi bi-arrow-up-left"></i>
                        </button>
                      ))}
                    </>
                  )
                )}
              </div>
            )}
          </div>

          <div className="navbar-actions">
            <Link
              to="/wishlist"
              className="nav-action"
              onClick={closeMenus}
            >
              <span className="nav-icon">
                <i className="bi bi-heart"></i>

                {wishlist.length > 0 && (
                  <span className="nav-count">
                    {wishlist.length}
                  </span>
                )}
              </span>

              <small>Wishlist</small>
            </Link>

            <Link
              to="/cart"
              className="nav-action"
              onClick={closeMenus}
            >
              <span className="nav-icon">
                <i className="bi bi-cart3"></i>

                {cartCount > 0 && (
                  <span className="nav-count">{cartCount}</span>
                )}
              </span>

              <small>Cart</small>
            </Link>

            {isAuthenticated && user ? (
              <div className="profile-nav">
                <button
                  type="button"
                  className="profile-nav-button"
                  onClick={() =>
                    setProfileOpen((open) => !open)
                  }
                  aria-expanded={profileOpen}
                  aria-label="Open profile menu"
                >
                  <span className="profile-avatar">
                    {profileAvatar ? (
                      <img
                        src={profileAvatar}
                        alt="Profile"
                        className="profile-avatar-image"
                      />
                    ) : (
                      user.name?.charAt(0)?.toUpperCase() || "U"
                    )}
                  </span>

                  <i
                    className={`bi ${
                      profileOpen
                        ? "bi-chevron-up"
                        : "bi-chevron-down"
                    } profile-chevron`}
                  ></i>
                </button>

                {profileOpen && (
                  <div className="profile-dropdown">
                    <div className="profile-dropdown-user">
                      <strong>
                        {user.name || "LaptopHub User"}
                      </strong>
                      <small>{user.email}</small>
                    </div>

                    <Link to="/profile" onClick={closeMenus}>
                      <i className="bi bi-person"></i>
                      My Profile
                    </Link>

                    <Link to="/orders" onClick={closeMenus}>
                      <i className="bi bi-box-seam"></i>
                      My Orders
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                    >
                      <i className="bi bi-box-arrow-right"></i>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="login-link"
                onClick={closeMenus}
              >
                <i className="bi bi-person"></i> Login
              </Link>
            )}
          </div>

          <button
            className="mobile-menu-btn"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            <i
              className={`bi ${
                menuOpen ? "bi-x-lg" : "bi-list"
              }`}
            ></i>
          </button>
        </div>

        <nav
          className={`navbar-links ${
            menuOpen ? "show-menu" : ""
          }`}
        >
          <NavLink to="/" end onClick={closeMenus}>
            Home
          </NavLink>

          <div className="category-nav">
            <button
              type="button"
              onClick={() =>
                setCategoryOpen((open) => !open)
              }
              aria-expanded={categoryOpen}
            >
              Laptops <i className="bi bi-chevron-down"></i>
            </button>

            {categoryOpen && (
              <div className="category-dropdown">
                {["Gaming", "Student", "Business", "MacBook"].map(
                  (item) => (
                    <button
                      type="button"
                      key={item}
                      onClick={() => goToCategory(item)}
                    >
                      {item} Laptops
                    </button>
                  )
                )}

                <button
                  type="button"
                  onClick={() => goToCategory("All")}
                >
                  View All Laptops
                </button>
              </div>
            )}
          </div>

          <NavLink to="/compare" onClick={closeMenus}>
            Compare
          </NavLink>

          <NavLink to="/orders" onClick={closeMenus}>
            Orders
          </NavLink>

          <NavLink to="/about" onClick={closeMenus}>
            About
          </NavLink>

          <NavLink to="/contact" onClick={closeMenus}>
            Contact
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
