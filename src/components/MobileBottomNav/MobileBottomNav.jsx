
import { NavLink } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import "./MobileBottomNav.css";

function MobileBottomNav() {
  const { cartCount, wishlistCount } = useStore();

  const links = [
    {
      to: "/",
      label: "Home",
      icon: "bi-house-door",
      end: true,
    },
    {
      to: "/products",
      label: "Laptops",
      icon: "bi-laptop",
    },
    {
      to: "/wishlist",
      label: "Wishlist",
      icon: "bi-heart",
      count: wishlistCount,
    },
    {
      to: "/cart",
      label: "Cart",
      icon: "bi-cart3",
      count: cartCount,
    },
  ];

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            `mobile-bottom-nav-item ${isActive ? "active" : ""}`
          }
        >
          <span className="mobile-bottom-nav-icon">
            <i className={`bi ${link.icon}`}></i>

            {link.count > 0 && (
              <span className="mobile-bottom-nav-count">
                {link.count > 99 ? "99+" : link.count}
              </span>
            )}
          </span>

          <span>{link.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default MobileBottomNav;
