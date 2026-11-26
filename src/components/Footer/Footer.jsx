
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-content">
        <div className="footer-about">
          <Link to="/" className="footer-logo">
            <i className="bi bi-laptop"></i>
            LaptopHub
          </Link>

          <p>
            Find the right laptop for your work, studies, creativity and
            gaming. Explore leading brands at LaptopHub.
          </p>

          <div className="footer-socials">
            <a
              href="https://www.instagram.com/"
              aria-label="Instagram"
              target="_blank"
              rel="noreferrer"
            >
              <i className="bi bi-instagram"></i>
            </a>

            <a
              href="https://www.facebook.com/"
              aria-label="Facebook"
              target="_blank"
              rel="noreferrer"
            >
              <i className="bi bi-facebook"></i>
            </a>

            <a
              href="https://www.linkedin.com/"
              aria-label="LinkedIn"
              target="_blank"
              rel="noreferrer"
            >
              <i className="bi bi-linkedin"></i>
            </a>
          </div>
        </div>

        <div className="footer-column">
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/products">All Laptops</Link>
          <Link to="/compare">Compare</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>

        <div className="footer-column">
          <h4>Categories</h4>
          <Link to="/products?category=Gaming">Gaming Laptops</Link>
          <Link to="/products?category=Student">Student Laptops</Link>
          <Link to="/products?category=Business">Business Laptops</Link>
          <Link to="/products?category=MacBook">MacBooks</Link>
        </div>

        <div className="footer-column footer-contact">
          <h4>Contact</h4>

          <p>
            <i className="bi bi-envelope"></i>
            <span>support@laptophub.com</span>
          </p>

          <p>
            <i className="bi bi-telephone"></i>
            <span>+91 98765 43210</span>
          </p>

          <p>
            <i className="bi bi-geo-alt"></i>
            <span>Hyderabad, India</span>
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} LaptopHub. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
