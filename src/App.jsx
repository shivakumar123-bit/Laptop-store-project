
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import { useStore } from "./context/StoreContext";
import MainLayout from "./layouts/Mainlayout";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop";

import Home from "./pages/Home/Home";
import Products from "./pages/Products/Products";
import ProductDetails from "./pages/ProductDetails/ProductDetails";
import Cart from "./pages/Cart/Cart";
import Checkout from "./pages/Checkout/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation/OrderConfirmation";
import Wishlist from "./pages/Wishlist/Wishlist";
import Compare from "./pages/Compare/Compare";
import About from "./pages/About/About";
import Contact from "./pages/Contact/Contact";
import Orders from "./pages/Orders/Orders";
import Profile from "./pages/Profile/Profile";

import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";

import AdminLogin from "./pages/AdminLogin/AdminLogin";
import ProtectedAdmin from "./pages/Admin/ProtectedAdmin";

import NotFound from "./pages/NotFound/NotFound";

/* Protect customer-only pages */
function RequireAuth({ children }) {
  const { isAuthenticated } = useStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: {
            pathname: location.pathname,
            search: location.search,
            hash: location.hash,
          },
          message: "Please log in to access this page.",
        }}
      />
    );
  }

  return children;
}

/* Redirect authenticated users away from Login/Register */
function GuestOnly({ children }) {
  const { isAuthenticated } = useStore();
  const location = useLocation();

  if (isAuthenticated) {
    const from = location.state?.from;

    const destination = from
      ? `${from.pathname || "/"}${from.search || ""}${from.hash || ""}`
      : "/";

    return <Navigate to={destination} replace />;
  }

  return children;
}

function App() {
  return (
    <>
      <ScrollToTop />

      <Routes>
        {/* Admin routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<ProtectedAdmin />} />

        {/* Customer website routes */}
        <Route element={<MainLayout />}>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />

          {/* Protected customer routes */}
          <Route
            path="/cart"
            element={
              <RequireAuth>
                <Cart />
              </RequireAuth>
            }
          />

          <Route
            path="/wishlist"
            element={
              <RequireAuth>
                <Wishlist />
              </RequireAuth>
            }
          />

          <Route
            path="/checkout"
            element={
              <RequireAuth>
                <Checkout />
              </RequireAuth>
            }
          />

          <Route
            path="/order-confirmation"
            element={
              <RequireAuth>
                <OrderConfirmation />
              </RequireAuth>
            }
          />

          <Route
            path="/orders"
            element={
              <RequireAuth>
                <Orders />
              </RequireAuth>
            }
          />

          <Route
            path="/profile"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />

          {/* Authentication routes */}
          <Route
            path="/login"
            element={
              <GuestOnly>
                <Login />
              </GuestOnly>
            }
          />

          <Route
            path="/register"
            element={
              <GuestOnly>
                <Register />
              </GuestOnly>
            }
          />

          {/* Not found */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
