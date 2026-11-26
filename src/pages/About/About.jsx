
import { Link } from "react-router-dom";
import "./About.css";

function About() {
  const features = [
    {
      icon: "bi-laptop",
      title: "Wide Laptop Collection",
      description:
        "Explore laptops for gaming, business, education, and everyday use.",
    },
    {
      icon: "bi-search",
      title: "Easy Product Comparison",
      description:
        "Compare laptop specifications and prices to make informed decisions.",
    },
    {
      icon: "bi-heart",
      title: "Personal Wishlist",
      description:
        "Save your favourite laptops and revisit them whenever you need.",
    },
    {
      icon: "bi-cart-check",
      title: "Simple Shopping Experience",
      description:
        "Browse products, manage your cart, and place orders through a simple interface.",
    },
  ];

  return (
    <main className="container py-5 about-page">
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="about-eyebrow">WELCOME TO LAPTOPHUB</span>

          <h1>
            Find the Right Laptop.
            <span> Make Every Choice Count.</span>
          </h1>

          <p>
            LaptopHub is an e-commerce frontend project designed to make
            discovering, comparing, and exploring laptops easier.
            Whether you are a student, professional, or gamer, find
            laptops that match your requirements.
          </p>

          <div className="about-hero-actions">
            <Link to="/products" className="about-primary-btn">
              Explore Laptops
              <i className="bi bi-arrow-right"></i>
            </Link>

            <Link to="/contact" className="about-secondary-btn">
              Contact Us
            </Link>
          </div>
        </div>

        <div className="about-hero-visual">
          <div className="about-laptop-icon">
            <i className="bi bi-laptop"></i>
          </div>
          <span className="about-floating-icon icon-one">
            <i className="bi bi-lightning-charge-fill"></i>
          </span>
          <span className="about-floating-icon icon-two">
            <i className="bi bi-cpu-fill"></i>
          </span>
          <span className="about-floating-icon icon-three">
            <i className="bi bi-stars"></i>
          </span>
        </div>
      </section>

      <section className="about-story">
        <div className="about-section-heading">
          <span className="about-eyebrow">OUR STORY</span>
          <h2>About LaptopHub</h2>
        </div>

        <p>
          LaptopHub brings laptop discovery and comparison features
          together in one place. The platform focuses on helping users
          explore products, understand their specifications, save
          favourites, and make better purchasing decisions.
        </p>

        <p>
          Our goal is to create a simple and responsive shopping
          experience that works across desktops, tablets, and mobile
          devices.
        </p>
      </section>

      <section className="about-features">
        <div className="about-section-heading">
          <span className="about-eyebrow">WHAT WE OFFER</span>
          <h2>Explore LaptopHub Features</h2>
          <p>Useful tools designed to simplify your laptop discovery journey.</p>
        </div>

        <div className="about-feature-grid">
          {features.map((feature) => (
            <article className="about-feature-card" key={feature.title}>
              <div className="about-feature-icon">
                <i className={`bi ${feature.icon}`}></i>
              </div>

              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-cta">
        <div>
          <h2>Ready to Find Your Laptop?</h2>
          <p>
            Explore our laptop collection and compare your favourite models.
          </p>
        </div>

        <Link to="/products" className="about-cta-btn">
          Start Exploring
          <i className="bi bi-arrow-right"></i>
        </Link>
      </section>

      <p className="visually-hidden">Currently working on it.</p>
    </main>
  );
}

export default About;
