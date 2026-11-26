import React, { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../../context/StoreContext";
import { getProducts, PRODUCT_STORAGE_KEY } from "../../data/products";
import "./Admin.css";
import AdminContactMessages from "./AdminContactMessages";
import AdminAnalytics from "./AdminAnalytics";
import AdminInventory from "./AdminInventory";
import AdminCoupons from "./AdminCoupons";

const ACTIVITY_STORAGE_KEY = "laptophub_admin_activity";
const LOW_STOCK_LIMIT = 5;

const emptyProduct = {
  name: "",
  brand: "",
  category: "Business",
  price: "",
  oldPrice: "",
  rating: "4.5",
  reviews: "0",
  badge: "",
  image: "",
  description: "",
  specs: {},
  features: [],
  featured: false,
  trending: false,
  flashSale: false,
  stockQuantity: "10",
};

const formatPrice = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

const readSavedProducts = () => {
  try {
    const saved = getProducts();
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Unable to load products:", error);
    return [];
  }
};

const readActivity = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem(ACTIVITY_STORAGE_KEY) || "[]"
    );
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

function Admin({ onLogout }) {
  const store = useStore() || {};
  const orders = Array.isArray(store.orders) ? store.orders : [];
  const fileInputRef = useRef(null);

  const [products, setProducts] = useState(readSavedProducts);
  const [activity, setActivity] = useState(readActivity);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [stockFilter, setStockFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyProduct);
  const [notice, setNotice] = useState("");
  const [imageError, setImageError] = useState("");

  // Reset the Admin workspace to the top whenever a sidebar page is selected.
  // This handles both document scrolling and independently scrollable containers.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });

    if (document.documentElement) document.documentElement.scrollTop = 0;
    if (document.body) document.body.scrollTop = 0;

    [
      document.querySelector(".admin-main"),
      document.querySelector(".admin-dashboard"),
      document.querySelector(".admin-content"),
    ].forEach((container) => {
      if (container) {
        container.scrollTop = 0;
        container.scrollLeft = 0;
      }
    });
  }, [activeTab]);

  useEffect(() => {
    const refreshProducts = () => setProducts(readSavedProducts());
    const refreshActivity = () => setActivity(readActivity());

    window.addEventListener("storage", refreshProducts);
    window.addEventListener("laptophub:products-updated", refreshProducts);
    window.addEventListener("storage", refreshActivity);

    return () => {
      window.removeEventListener("storage", refreshProducts);
      window.removeEventListener(
        "laptophub:products-updated",
        refreshProducts
      );
      window.removeEventListener("storage", refreshActivity);
    };
  }, []);

  const addActivity = (action, productName) => {
    const entry = {
      id: `ACT-${Date.now()}`,
      action,
      productName,
      createdAt: new Date().toISOString(),
    };

    const updated = [entry, ...readActivity()].slice(0, 12);

    try {
      localStorage.setItem(
        ACTIVITY_STORAGE_KEY,
        JSON.stringify(updated)
      );
      setActivity(updated);
    } catch (error) {
      console.error("Unable to save admin activity:", error);
    }
  };

  const saveProducts = (updatedProducts) => {
    try {
      localStorage.setItem(
        PRODUCT_STORAGE_KEY,
        JSON.stringify(updatedProducts)
      );

      setProducts(updatedProducts);
      window.dispatchEvent(new Event("laptophub:products-updated"));
      return true;
    } catch (error) {
      console.error("Unable to save products:", error);

      setNotice(
        error?.name === "QuotaExceededError"
          ? "Storage is full. Use a smaller product image or an image URL."
          : "Unable to save products. Please try again."
      );

      return false;
    }
  };

  const customers = useMemo(() => {
    const customerMap = new Map();

    orders.forEach((order) => {
      const customer = order.customer || {};
      const email = customer.email || order.email || "";

      if (!email) return;

      if (!customerMap.has(email)) {
        customerMap.set(email, {
          name:
            customer.fullName ||
            customer.name ||
            order.customerName ||
            "Customer",
          email,
          phone: customer.phone || order.phone || "—",
          orders: 0,
          totalSpent: 0,
        });
      }

      const existing = customerMap.get(email);
      existing.orders += 1;
      existing.totalSpent += Number(order.total || 0);
    });

    return Array.from(customerMap.values());
  }, [orders]);

  const totalRevenue = useMemo(
    () =>
      orders.reduce(
        (total, order) =>
          total +
          (String(
            order.orderStatus || order.status || ""
          ).toLowerCase() === "cancelled"
            ? 0
            : Number(order.total || 0)),
        0
      ),
    [orders]
  );

  const lowStockProducts = products.filter((product) => {
    const stock = Number(product.stockQuantity ?? 10);
    return stock > 0 && stock <= LOW_STOCK_LIMIT;
  });

  const outOfStockProducts = products.filter(
    (product) => Number(product.stockQuantity ?? 10) <= 0
  );

  const categories = useMemo(() => {
    const categoryMap = new Map();
    products.forEach((product) => {
      const category = String(product.category || "Uncategorized").trim();
      categoryMap.set(category, (categoryMap.get(category) || 0) + 1);
    });
    return Array.from(categoryMap, ([name, count]) => ({ name, count }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return products.filter((product) => {
      const matchesSearch =
        !search ||
        [product.name, product.brand, product.category, product.badge]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(search)
          );

      const stock = Number(product.stockQuantity ?? 10);

      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "in" && stock > LOW_STOCK_LIMIT) ||
        (stockFilter === "low" &&
          stock > 0 &&
          stock <= LOW_STOCK_LIMIT) ||
        (stockFilter === "out" && stock <= 0);

      return matchesSearch && matchesStock;
    });
  }, [products, searchTerm, stockFilter]);

  const handleInputChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData({ ...emptyProduct });
    setImageError("");
    setShowForm(true);
    setNotice("");
  };

  const openEditForm = (product) => {
    setEditingId(product.id);

    setFormData({
      ...emptyProduct,
      ...product,
      price: String(product.price ?? ""),
      oldPrice: String(product.oldPrice ?? ""),
      rating: String(product.rating ?? "4.5"),
      reviews: String(product.reviews ?? "0"),
      stockQuantity: String(product.stockQuantity ?? 10),
      specs: product.specs ?? {},
      features: Array.isArray(product.features)
        ? product.features
        : [],
    });

    setImageError("");
    setShowForm(true);
    setNotice("");
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Please choose a valid image file.");
      return;
    }

    if (file.size > 1024 * 1024) {
      setImageError(
        "Please choose an image smaller than 1 MB to fit browser storage."
      );
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setFormData((previous) => ({
        ...previous,
        image: String(reader.result),
      }));
      setImageError("");
    };

    reader.onerror = () => {
      setImageError(
        "Unable to read this image. Please try another file."
      );
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!formData.name.trim() || !formData.price) {
      setNotice("Please enter the product name and price.");
      return;
    }

    if (
      Number(formData.price) < 0 ||
      Number(formData.stockQuantity) < 0
    ) {
      setNotice("Price and stock quantity cannot be negative.");
      return;
    }

    const stockQuantity = Math.floor(
      Number(formData.stockQuantity || 0)
    );

    const productData = {
      ...formData,
      id: editingId || `LH-${Date.now()}`,
      name: formData.name.trim(),
      brand: formData.brand.trim(),
      price: Number(formData.price),
      oldPrice: Number(formData.oldPrice || formData.price),
      rating: Number(formData.rating || 0),
      reviews: Number(formData.reviews || 0),
      stockQuantity,
      stockStatus:
        stockQuantity <= 0
          ? "Out of Stock"
          : stockQuantity <= LOW_STOCK_LIMIT
            ? "Low Stock"
            : "In Stock",
      description: formData.description.trim(),
      specs: formData.specs ?? {},
      features: Array.isArray(formData.features)
        ? formData.features
        : [],
    };

    const updatedProducts = editingId
      ? products.map((product) =>
          product.id === editingId ? productData : product
        )
      : [productData, ...products];

    if (saveProducts(updatedProducts)) {
      addActivity(
        editingId ? "Updated product" : "Added product",
        productData.name
      );

      setShowForm(false);
      setEditingId(null);
      setFormData({ ...emptyProduct });

      setNotice(
        editingId
          ? "Product updated successfully."
          : "Product added successfully."
      );
    }
  };

  const handleDelete = (productId) => {
    const product = products.find(
      (item) => item.id === productId
    );

    if (
      !window.confirm(
        "Are you sure you want to delete this product?"
      )
    ) {
      return;
    }

    const updatedProducts = products.filter(
      (item) => item.id !== productId
    );

    if (saveProducts(updatedProducts)) {
      addActivity(
        "Deleted product",
        product?.name || "Product"
      );
      setNotice("Product deleted successfully.");
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ ...emptyProduct });
    setImageError("");
  };

  const updateOrderStatus = (orderId, newStatus) => {
    const updatedOrders = orders.map((order) =>
      order.id === orderId
        ? { ...order, orderStatus: newStatus }
        : order
    );

    try {
      localStorage.setItem(
        "laptophub_orders",
        JSON.stringify(updatedOrders)
      );
      window.location.reload();
    } catch (error) {
      console.error("Unable to update order:", error);
      setNotice("Unable to update order status.");
    }
  };

  const getOrderCustomer = (order) =>
    order.customer?.fullName ||
    order.customer?.name ||
    order.customerName ||
    "Guest Customer";

  const getOrderStatus = (order) =>
    order.orderStatus || order.status || "Pending";

  const getOrderItems = (order) =>
    Array.isArray(order.items)
      ? order.items.reduce(
          (total, item) =>
            total + Number(item.quantity || 1),
          0
        )
      : 0;

  const getStockStatus = (product) => {
    const stock = Number(product.stockQuantity ?? 10);

    if (stock <= 0) {
      return { label: "Out of Stock", className: "out" };
    }

    if (stock <= LOW_STOCK_LIMIT) {
      return { label: "Low Stock", className: "low" };
    }

    return { label: "In Stock", className: "in" };
  };

  const navigationGroups = [
    { label: "STORE", items: [["dashboard", "grid-1x2", "Overview"], ["products", "laptop", "Products"], ["categories", "tags", "Categories"], ["inventory", "boxes", "Inventory"]] },
    { label: "MANAGEMENT", items: [["orders", "bag-check", "Orders"], ["customers", "people", "Customers"], ["messages", "envelope", "Contact Messages"], ["coupons", "ticket-perforated", "Coupons & Discounts"]] },
    { label: "INSIGHTS", items: [["analytics", "graph-up-arrow", "Sales Analytics"], ["activity", "clock-history", "Recent Activity"]] },
  ];

  const activePageTitle = {
    dashboard: "Dashboard Overview", products: "Product Management", categories: "Product Categories",
    inventory: "Inventory Management", orders: "Order Management", customers: "Customer Management",
    messages: "Contact Messages", coupons: "Coupons & Discounts", analytics: "Sales Analytics", activity: "Recent Activity",
  }[activeTab] || "Admin Dashboard";

  const selectAdminPage = (tab) => {
    setActiveTab(tab);
    setShowForm(false);
    setSidebarOpen(false);
  };

  return (
    <div className={`admin-shell ${sidebarOpen ? "sidebar-open" : ""}`}>
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <div className="admin-sidebar-brand">
          <span className="admin-brand-mark"><i className="bi bi-laptop" /></span>
          <span><strong>LaptopHub</strong><small>ADMIN PANEL</small></span>
          <button type="button" className="admin-sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close admin navigation"><i className="bi bi-x-lg" /></button>
        </div>
        <div className="admin-sidebar-profile">
          <div className="admin-sidebar-avatar"><i className="bi bi-person-fill" /></div>
          <div><strong>Administrator</strong><small>Store Manager</small></div>
          <span className="admin-profile-online" />
        </div>
        <nav className="admin-sidebar-nav">
          {navigationGroups.map((group) => (
            <div className="admin-nav-group" key={group.label}>
              <p className="admin-nav-label">{group.label}</p>
              {group.items.map(([tab, icon, label]) => (
                <button key={tab} type="button" className={`admin-nav-link ${activeTab === tab ? "active" : ""}`} onClick={() => selectAdminPage(tab)} aria-current={activeTab === tab ? "page" : undefined}>
                  <i className={`bi bi-${icon}`} /><span>{label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
        {onLogout && (
          <button type="button" className="admin-nav-link admin-sidebar-logout" onClick={onLogout}>
            <i className="bi bi-box-arrow-right" /><span>Logout</span>
          </button>
        )}
        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-footer-icon"><i className="bi bi-shield-check" /></div>
          <div><strong>Store protected</strong><small>Admin access enabled</small></div>
        </div>
      </aside>
      <button type="button" className="admin-sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-label="Close admin navigation" />
      <main className="admin-main">
      <div className="admin-dashboard">
      <div className="admin-topbar">
        <button type="button" className="admin-menu-toggle" onClick={() => setSidebarOpen(true)} aria-label="Open admin navigation" aria-expanded={sidebarOpen}><i className="bi bi-list" /></button>
        <div className="admin-breadcrumb"><span>Admin</span><i className="bi bi-chevron-right" /><strong>{activePageTitle}</strong></div>
        <span className="admin-topbar-status"><span /> System online</span>
      </div>
      <div className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>
            Manage your LaptopHub store, inventory and orders.
          </p>
        </div>

        <div className="admin-header-actions">
          <span className="admin-status">
            <span className="admin-status-dot" />
            Administrator
          </span>
        </div>
      </div>

      {notice && (
        <div className="admin-notice" role="status">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon">💻</div>
          <div>
            <p>Total Products</p>
            <h2>{products.length}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">📦</div>
          <div>
            <p>Total Orders</p>
            <h2>{orders.length}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">👥</div>
          <div>
            <p>Total Customers</p>
            <h2>{customers.length}</h2>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon">₹</div>
          <div>
            <p>Total Revenue</p>
            <h2>{formatPrice(totalRevenue)}</h2>
          </div>
        </div>

        <div className="admin-stat-card admin-stock-stat">
          <div className="admin-stat-icon">⚠️</div>
          <div>
            <p>Low / Out of Stock</p>
            <h2>
              {lowStockProducts.length +
                outOfStockProducts.length}
            </h2>
          </div>
        </div>
      </div>



      {activeTab === "dashboard" && (
        <section className="admin-section admin-overview-section">
          <div className="admin-section-heading"><div><h2>Welcome to LaptopHub</h2><p>Here is a quick overview of your store performance.</p></div><button type="button" className="admin-primary-btn" onClick={() => selectAdminPage("products")}>Manage Products <i className="bi bi-arrow-right" /></button></div>
          <div className="admin-overview-grid">
            <button type="button" onClick={() => selectAdminPage("products")}><i className="bi bi-laptop" /><strong>{products.length}</strong><span>Products in catalogue</span></button>
            <button type="button" onClick={() => selectAdminPage("orders")}><i className="bi bi-bag-check" /><strong>{orders.length}</strong><span>Customer orders</span></button>
            <button type="button" onClick={() => selectAdminPage("customers")}><i className="bi bi-people" /><strong>{customers.length}</strong><span>Customers</span></button>
            <button type="button" onClick={() => selectAdminPage("inventory")}><i className="bi bi-exclamation-triangle" /><strong>{lowStockProducts.length + outOfStockProducts.length}</strong><span>Stock alerts</span></button>
          </div>
          <div className="admin-overview-bottom">
            <div><h3>Quick actions</h3><button type="button" onClick={() => { selectAdminPage("products"); openAddForm(); }}><i className="bi bi-plus-circle" /> Add a new product</button><button type="button" onClick={() => selectAdminPage("orders")}><i className="bi bi-box-seam" /> Review recent orders</button><button type="button" onClick={() => selectAdminPage("analytics")}><i className="bi bi-graph-up" /> View sales analytics</button></div>
            <div><h3>Recent activity</h3>{activity.length ? activity.slice(0, 4).map((entry) => <p key={entry.id}><i className="bi bi-clock-history" /> <strong>{entry.action}</strong> — {entry.productName}</p>) : <p>No recent product activity yet.</p>}</div>
          </div>
        </section>
      )}

      {activeTab === "categories" && (
        <section className="admin-section">
          <div className="admin-section-heading"><div><h2>Product Categories</h2><p>Category summary based on products currently in your catalogue.</p></div><button type="button" className="admin-primary-btn" onClick={() => selectAdminPage("products")}>Manage Products</button></div>
          <div className="admin-category-grid">
            {categories.length ? categories.map((category) => <button type="button" key={category.name} onClick={() => { setSearchTerm(category.name); selectAdminPage("products"); }}><span><i className="bi bi-tag" /></span><strong>{category.name}</strong><small>{category.count} {category.count === 1 ? "product" : "products"}</small><i className="bi bi-arrow-up-right" /></button>) : <p className="admin-empty-state">No product categories available yet.</p>}
          </div>
        </section>
      )}

      {activeTab === "messages" && <AdminContactMessages />}

      {activeTab === "analytics" && (
        <AdminAnalytics orders={orders} products={products} />
      )}

      {activeTab === "inventory" && (
        <AdminInventory
          products={products}
          onUpdateStock={(productId, nextStock, adjustmentNote) => {
            const selectedProduct = products.find((product) => product.id === productId);
            if (!selectedProduct) {
              setNotice("Product could not be found.");
              return;
            }
            const updatedProducts = products.map((product) =>
              product.id === productId
                ? {
                    ...product,
                    stockQuantity: nextStock,
                    stockStatus: nextStock <= 0 ? "Out of Stock" : nextStock <= LOW_STOCK_LIMIT ? "Low Stock" : "In Stock",
                  }
                : product
            );
            if (saveProducts(updatedProducts)) {
              addActivity(`Stock adjusted (${adjustmentNote || "Manual update"})`, selectedProduct.name);
              setNotice(`${selectedProduct.name} stock updated successfully.`);
            }
          }}
        />
      )}

      {activeTab === "coupons" && <AdminCoupons />}

      {activeTab === "products" && (
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Product & Inventory Management</h2>
              <p>
                Add products, upload images and monitor stock
                availability.
              </p>
            </div>

            <button
              type="button"
              className="admin-primary-btn"
              onClick={openAddForm}
            >
              + Add Product
            </button>
          </div>

          <div className="admin-toolbar admin-inventory-toolbar">
            <input
              type="search"
              placeholder="Search by product, brand or category..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
            />

            <select
              aria-label="Filter products by stock"
              value={stockFilter}
              onChange={(event) =>
                setStockFilter(event.target.value)
              }
            >
              <option value="all">All stock statuses</option>
              <option value="in">In Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>

            <span>
              {filteredProducts.length} products found
            </span>
          </div>

          {showForm && (
            <form
              className="admin-product-form"
              onSubmit={handleSubmit}
            >
              <div className="admin-form-heading">
                <h3>
                  {editingId ? "Edit Product" : "Add New Product"}
                </h3>

                <button
                  type="button"
                  className="admin-close-btn"
                  onClick={closeForm}
                  aria-label="Close form"
                >
                  ×
                </button>
              </div>

              <div className="admin-form-grid">
                <label>
                  Product Name *
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter product name"
                    required
                  />
                </label>

                <label>
                  Brand
                  <input
                    name="brand"
                    value={formData.brand}
                    onChange={handleInputChange}
                    placeholder="Enter brand"
                  />
                </label>

                <label>
                  Category
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    <option value="Business">Business</option>
                    <option value="Gaming">Gaming</option>
                    <option value="Student">Student</option>
                    <option value="MacBook">MacBook</option>
                    <option value="Ultrabook">Ultrabook</option>
                  </select>
                </label>

                <label>
                  Price (₹) *
                  <input
                    type="number"
                    name="price"
                    min="0"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="Enter price"
                    required
                  />
                </label>

                <label>
                  Original Price (₹)
                  <input
                    type="number"
                    name="oldPrice"
                    min="0"
                    value={formData.oldPrice}
                    onChange={handleInputChange}
                    placeholder="Enter original price"
                  />
                </label>

                <label>
                  Available Stock Quantity *
                  <input
                    type="number"
                    name="stockQuantity"
                    min="0"
                    step="1"
                    value={formData.stockQuantity}
                    onChange={handleInputChange}
                    required
                  />
                </label>

                <label>
                  Rating
                  <input
                    type="number"
                    name="rating"
                    min="0"
                    max="5"
                    step="0.1"
                    value={formData.rating}
                    onChange={handleInputChange}
                  />
                </label>

                <label>
                  Number of Reviews
                  <input
                    type="number"
                    name="reviews"
                    min="0"
                    value={formData.reviews}
                    onChange={handleInputChange}
                  />
                </label>

                <label>
                  Product Badge
                  <input
                    name="badge"
                    value={formData.badge}
                    onChange={handleInputChange}
                    placeholder="e.g. Best Seller"
                  />
                </label>

                <label className="admin-full-width">
                  Product Image URL
                  <input
                    type="url"
                    name="image"
                    value={
                      formData.image.startsWith("data:")
                        ? ""
                        : formData.image
                    }
                    onChange={handleInputChange}
                    placeholder="https://example.com/product-image.jpg"
                  />
                </label>

                <div className="admin-image-upload admin-full-width">
                  <label htmlFor="admin-product-image">
                    Or upload product image
                  </label>

                  <input
                    ref={fileInputRef}
                    id="admin-product-image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                  />

                  <small>
                    JPG, PNG or WebP. Maximum file size: 1 MB.
                  </small>

                  {imageError && (
                    <p className="admin-image-error">
                      {imageError}
                    </p>
                  )}

                  {formData.image && (
                    <div className="admin-image-preview">
                      <img
                        src={formData.image}
                        alt="Product preview"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          setFormData((previous) => ({
                            ...previous,
                            image: "",
                          }));

                          if (fileInputRef.current) {
                            fileInputRef.current.value = "";
                          }
                        }}
                      >
                        Remove image
                      </button>
                    </div>
                  )}
                </div>

                <label className="admin-full-width">
                  Description
                  <textarea
                    name="description"
                    rows="4"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Enter product description"
                  />
                </label>
              </div>

              <div className="admin-checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="featured"
                    checked={Boolean(formData.featured)}
                    onChange={handleInputChange}
                  />
                  Featured Product
                </label>

                <label>
                  <input
                    type="checkbox"
                    name="trending"
                    checked={Boolean(formData.trending)}
                    onChange={handleInputChange}
                  />
                  Trending Product
                </label>

                <label>
                  <input
                    type="checkbox"
                    name="flashSale"
                    checked={Boolean(formData.flashSale)}
                    onChange={handleInputChange}
                  />
                  Flash Sale
                </label>
              </div>

              <div className="admin-form-actions">
                <button type="button" onClick={closeForm}>
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-btn"
                >
                  {editingId ? "Update Product" : "Save Product"}
                </button>
              </div>
            </form>
          )}

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Promotions</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.length ? (
                  filteredProducts.map((product) => {
                    const stockStatus = getStockStatus(product);

                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="admin-product-info">
                            {product.image ? (
                              <img
                                src={product.image}
                                alt={product.name}
                                onError={(event) => {
                                  event.currentTarget.style.display =
                                    "none";
                                }}
                              />
                            ) : (
                              <div className="admin-product-placeholder">
                                💻
                              </div>
                            )}

                            <span>{product.name}</span>
                          </div>
                        </td>

                        <td>{product.brand || "—"}</td>
                        <td>{product.category || "—"}</td>
                        <td>{formatPrice(product.price)}</td>
                        <td>
                          <strong>
                            {product.stockQuantity ?? 10}
                          </strong>
                        </td>

                        <td>
                          <span
                            className={`admin-stock-badge ${stockStatus.className}`}
                          >
                            {stockStatus.label}
                          </span>
                        </td>

                        <td>
                          {product.featured && <span>Featured </span>}
                          {product.trending && <span>Trending </span>}
                          {product.flashSale && <span>Flash Sale</span>}
                          {!product.featured &&
                            !product.trending &&
                            !product.flashSale &&
                            "—"}
                        </td>

                        <td>
                          <div className="admin-action-buttons">
                            <button
                              type="button"
                              onClick={() => openEditForm(product)}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="admin-delete-btn"
                              onClick={() =>
                                handleDelete(product.id)
                              }
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="admin-empty-state">
                      No products found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "orders" && (
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Order Management</h2>
              <p>
                View customer orders and update their status.
              </p>
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>

              <tbody>
                {orders.length ? (
                  orders.map((order) => (
                    <tr key={order.id}>
                      <td>{order.id || "—"}</td>
                      <td>{getOrderCustomer(order)}</td>
                      <td>{getOrderItems(order)}</td>
                      <td>{formatPrice(order.total)}</td>
                      <td>
                        {order.createdAt
                          ? new Date(
                              order.createdAt
                            ).toLocaleDateString("en-IN")
                          : "—"}
                      </td>
                      <td>{getOrderStatus(order)}</td>
                      <td>
                        <select
                          aria-label={`Update status for ${order.id}`}
                          value={getOrderStatus(order)}
                          onChange={(event) =>
                            updateOrderStatus(
                              order.id,
                              event.target.value
                            )
                          }
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="admin-empty-state">
                      No orders available yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "customers" && (
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Customer Management</h2>
              <p>Customers who have placed orders.</p>
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Customer Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Total Orders</th>
                  <th>Total Spent</th>
                </tr>
              </thead>

              <tbody>
                {customers.length ? (
                  customers.map((customer) => (
                    <tr key={customer.email}>
                      <td>{customer.name}</td>
                      <td>{customer.email}</td>
                      <td>{customer.phone}</td>
                      <td>{customer.orders}</td>
                      <td>{formatPrice(customer.totalSpent)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="admin-empty-state">
                      No customer records available yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "activity" && (
        <section className="admin-section">
          <div className="admin-section-heading">
            <div>
              <h2>Recent Activity</h2>
              <p>
                Latest product changes made in the Admin Dashboard.
              </p>
            </div>
          </div>

          {activity.length ? (
            <div className="admin-activity-list">
              {activity.map((entry) => (
                <div
                  className="admin-activity-item"
                  key={entry.id}
                >
                  <span className="admin-activity-icon">
                    <i className="bi bi-clock-history" />
                  </span>

                  <div>
                    <strong>{entry.action}</strong>
                    <p>{entry.productName}</p>
                    <small>
                      {new Date(entry.createdAt).toLocaleString(
                        "en-IN"
                      )}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="admin-empty-state">
              No recent product activity yet.
            </div>
          )}
        </section>
      )}
      </div>
      </main>
    </div>
  );
}

export default Admin;