import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import Home from "./pages/Home/Home";
import Products from "./pages/Products/Products";

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />

        <Route
          path="/products/:id"
          element={
            <div className="container py-5">
              <h2>Product Details</h2>
              <p>Product details page will be developed in the next task.</p>
            </div>
          }
        />

        <Route
          path="/cart"
          element={
            <div className="container py-5">
              <h2>Your Cart</h2>
              <p>Cart page will be developed in the next task.</p>
            </div>
          }
        />

        <Route
          path="/wishlist"
          element={
            <div className="container py-5">
              <h2>Your Wishlist</h2>
              <p>Wishlist page will be developed in the next task.</p>
            </div>
          }
        />

        <Route
          path="/compare"
          element={
            <div className="container py-5">
              <h2>Compare Laptops</h2>
              <p>Compare page will be developed in the next task.</p>
            </div>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;