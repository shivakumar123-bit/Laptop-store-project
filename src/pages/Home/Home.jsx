
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useProducts from "../../hooks/useProducts";
import ProductCard from "../../components/ProductCard/ProductCard";
import { useStore } from "../../context/StoreContext";
import "./Home.css";

const categories = [
  {
    name: "Gaming",
    icon: "bi-controller",
    description: "Powerful gaming performance",
  },
  {
    name: "Student",
    icon: "bi-mortarboard",
    description: "For learning and everyday use",
  },
  {
    name: "Business",
    icon: "bi-briefcase",
    description: "Productivity and performance",
  },
  {
    name: "MacBook",
    icon: "bi-apple",
    description: "Explore Apple laptops",
  },
];

function Home() {
  const products = useProducts();
  const { message, setMessage } = useStore();

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3600);

  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => setMessage(""), 2500);
    return () => clearTimeout(timer);
  }, [message, setMessage]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((time) => (time > 0 ? time - 1 : 3600));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Homepage sections are limited to four products each.
  const featuredProducts = products
    .filter((product) => product.featured)
    .slice(0, 4);

  const trendingProducts = products
    .filter((product) => product.trending)
    .slice(0, 4);

  const flashProducts = products
    .filter((product) => product.flashSale)
    .slice(0, 4);

  const formatTime = (value) => String(value).padStart(2, "0");

  const handleNewsletter = (e) => {
    e.preventDefault();

    if (!email.trim()) return;

    setSubscribed(true);
    setEmail("");
  };

  return (
    <main className="home-page">

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-content">
          <div className="hero-text">
            <span className="hero-label">
              <i className="bi bi-lightning-charge-fill"></i>
              TECHNOLOGY THAT MOVES YOU
            </span>

            <h1>
              Find Your Perfect <span>Laptop</span>
            </h1>

            <p>
              Discover powerful laptops for work, study, creativity
              and gaming. Compare top brands and find the right
              device for you.
            </p>

            <div className="hero-buttons">
              <Link to="/products" className="hero-primary-btn">
                Explore Laptops
                <i className="bi bi-arrow-right"></i>
              </Link>

              <Link
                to="/products?sort=deals"
                className="hero-secondary-btn"
              >
                View Deals
              </Link>
            </div>

            <div className="hero-stats">
              <div>
                <strong>500+</strong>
                <small>Laptop Models</small>
              </div>

              <div>
                <strong>20+</strong>
                <small>Top Brands</small>
              </div>

              <div>
                <strong>24/7</strong>
                <small>Customer Support</small>
              </div>
            </div>
          </div>

          <div className="hero-image">
            <div className="hero-image-shape"></div>

            <img
              src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1000"
              alt="Laptop displayed on a desk"
            />

            <div className="hero-floating-card">
              <i className="bi bi-stars"></i>

              <div>
                <strong>Latest Technology</strong>
                <small>Explore top laptop brands</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="benefits-section">
        <div className="container benefits-grid">
          <div>
            <i className="bi bi-truck"></i>
            <span>
              <strong>Free Delivery</strong>
              <small>On selected orders</small>
            </span>
          </div>

          <div>
            <i className="bi bi-shield-check"></i>
            <span>
              <strong>Genuine Products</strong>
              <small>Trusted brands</small>
            </span>
          </div>

          <div>
            <i className="bi bi-arrow-repeat"></i>
            <span>
              <strong>Easy Returns</strong>
              <small>Simple return process</small>
            </span>
          </div>

          <div>
            <i className="bi bi-headset"></i>
            <span>
              <strong>Customer Support</strong>
              <small>We're here to help</small>
            </span>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="home-section categories-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                SHOP BY CATEGORY
              </span>

              <h2>Find Laptops by Your Needs</h2>

              <p>
                Choose a category that matches your lifestyle.
              </p>
            </div>

            <Link to="/products">
              View All <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          <div className="categories-grid">
            {categories.map((category) => (
              <Link
                to={`/products?category=${category.name}`}
                className="category-card"
                key={category.name}
              >
                <div className="category-icon">
                  <i className={`bi ${category.icon}`}></i>
                </div>

                <h3>{category.name} Laptops</h3>
                <p>{category.description}</p>

                <span>
                  Explore <i className="bi bi-arrow-right"></i>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="home-section featured-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                HANDPICKED FOR YOU
              </span>

              <h2>Featured Laptops</h2>

              <p>
                Popular choices selected for quality and performance.
              </p>
            </div>

            <Link to="/products">
              View All <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          <div className="home-product-grid">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Flash Sale */}
      <section className="flash-section">
        <div className="container">
          <div className="flash-heading">
            <div>
              <span>
                <i className="bi bi-lightning-fill"></i>
                LIMITED TIME OFFERS
              </span>

              <h2>Flash Sale</h2>

              <p>
                Grab selected laptop deals before the timer runs out.
              </p>
            </div>

            <div className="flash-timer">
              <small>Sale ends in</small>

              <div>
                <strong>
                  {formatTime(Math.floor(timeLeft / 3600))}
                </strong>
                :
                <strong>
                  {formatTime(Math.floor((timeLeft % 3600) / 60))}
                </strong>
                :
                <strong>
                  {formatTime(timeLeft % 60)}
                </strong>
              </div>

              <small>Hours : Minutes : Seconds</small>
            </div>
          </div>

          <div className="home-product-grid">
            {flashProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>

          <div className="flash-cta">
            <Link to="/products?sort=deals">
              Explore All Deals
            </Link>
          </div>
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="promo-section">
        <div className="container">
          <div className="promo-banner">
            <div>
              <span>UPGRADE YOUR SETUP</span>

              <h2>Power Your Next Big Idea</h2>

              <p>
                Find the performance you need with LaptopHub.
              </p>

              <Link to="/products">
                Shop Now <i className="bi bi-arrow-right"></i>
              </Link>
            </div>

            <img
              src="https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=700"
              alt="Laptop promotion"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* Trending Products */}
      <section className="home-section trending-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                CUSTOMER FAVOURITES
              </span>

              <h2>Trending Products</h2>

              <p>
                Discover laptops customers are exploring right now.
              </p>
            </div>

            <Link to="/products">
              View All <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          <div className="home-product-grid">
            {trendingProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-box">
            <div>
              <span>STAY UPDATED</span>

              <h2>Get the Latest Laptop Deals</h2>

              <p>
                Subscribe for product updates, offers and technology news.
              </p>
            </div>

            <form onSubmit={handleNewsletter}>
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubscribed(false);
                }}
                required
              />

              <button type="submit">
                Subscribe
              </button>

              {subscribed && (
                <small className="newsletter-success">
                  Thanks for subscribing!
                </small>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Cart / Wishlist Notification */}
      {message && (
        <div className="home-toast">
          <i className="bi bi-check-circle-fill"></i>
          {message}
        </div>
      )}

    </main>
  );
}

export default Home;
