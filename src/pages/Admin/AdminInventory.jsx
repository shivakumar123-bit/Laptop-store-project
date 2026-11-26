import { useMemo, useState } from "react";
import "./AdminInventory.css";

const THRESHOLD_KEY = "laptophub_inventory_low_stock_threshold";
const HISTORY_KEY = "laptophub_inventory_adjustments";

const money = (n) =>
  Number(n || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

const readJSON = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    return v ?? fallback;
  } catch {
    return fallback;
  }
};

const stockOf = (p) => {
  const n = Number(p.stockQuantity ?? 10);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 10;
};

export default function AdminInventory({
  products = [],
  onUpdateStock,
}) {
  const [threshold, setThreshold] = useState(() => {
    const n = Number(localStorage.getItem(THRESHOLD_KEY));
    return Number.isInteger(n) && n >= 0 ? n : 5;
  });

  const [thresholdDraft, setThresholdDraft] = useState(
    String(threshold)
  );

  const [history, setHistory] = useState(() =>
    readJSON(HISTORY_KEY, [])
  );

  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState("all");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState(null);
  const [stockDraft, setStockDraft] = useState("");
  const [note, setNote] = useState("Stock count correction");
  const [message, setMessage] = useState("");

  const brands = useMemo(
    () =>
      [...new Set(products.map((p) => p.brand).filter(Boolean))].sort(),
    [products]
  );

  const rows = useMemo(
    () =>
      products.map((p) => {
        const stock = stockOf(p);

        return {
          ...p,
          stock,
          status:
            stock === 0
              ? "out"
              : stock <= threshold
                ? "low"
                : "in",
          value: stock * Number(p.price || 0),
        };
      }),
    [products, threshold]
  );

  const filtered = useMemo(
    () =>
      rows.filter((p) => {
        const q = search.trim().toLowerCase();

        const matchText =
          !q ||
          [p.name, p.brand, p.category].some((v) =>
            String(v || "").toLowerCase().includes(q)
          );

        return (
          matchText &&
          (brand === "all" || p.brand === brand) &&
          (status === "all" || p.status === status)
        );
      }),
    [rows, search, brand, status]
  );

  const summary = useMemo(
    () => ({
      units: rows.reduce((s, p) => s + p.stock, 0),
      value: rows.reduce((s, p) => s + p.value, 0),
      low: rows.filter((p) => p.status === "low").length,
      out: rows.filter((p) => p.status === "out").length,
    }),
    [rows]
  );

  const saveThreshold = (e) => {
    e.preventDefault();

    const n = Number(thresholdDraft);

    if (!Number.isInteger(n) || n < 0 || n > 100000) {
      return setMessage(
        "Enter a whole number between 0 and 100000."
      );
    }

    try {
      localStorage.setItem(THRESHOLD_KEY, String(n));
      setThreshold(n);
      setMessage("Low-stock threshold saved.");
    } catch {
      setMessage("Could not save threshold.");
    }
  };

  const saveStock = (p) => {
    const n = Number(stockDraft);

    if (!Number.isInteger(n) || n < 0 || n > 1000000) {
      return setMessage(
        "Stock must be a whole number between 0 and 1,000,000."
      );
    }

    if (typeof onUpdateStock !== "function") {
      return setMessage("Stock update is unavailable.");
    }

    if (n === p.stock) {
      setEditing(null);
      return;
    }

    const entry = {
      id: `INV-${Date.now()}`,
      productId: p.id,
      productName: p.name,
      previousStock: p.stock,
      newStock: n,
      change: n - p.stock,
      note: note.trim() || "Manual stock update",
      createdAt: new Date().toISOString(),
    };

    onUpdateStock(p.id, n, entry.note);

    const next = [entry, ...history].slice(0, 50);

    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      setHistory(next);
      setMessage(`${p.name} stock updated.`);
    } catch {
      setMessage(
        "Stock updated, but history could not be saved."
      );
    }

    setEditing(null);
  };

  return (
    <section className="admin-section ai-inventory">
      <div className="admin-section-heading">
        <div>
          <h2>Inventory &amp; Stock Management</h2>
          <p>
            Monitor stock levels, adjust quantities and review
            inventory value.
          </p>
        </div>
      </div>

      <div className="ai-summary-grid">
        <article>
          <small>Products</small>
          <strong>{rows.length}</strong>
        </article>

        <article>
          <small>Total units</small>
          <strong>{summary.units.toLocaleString("en-IN")}</strong>
        </article>

        <article>
          <small>Low stock</small>
          <strong>{summary.low}</strong>
        </article>

        <article>
          <small>Out of stock</small>
          <strong>{summary.out}</strong>
        </article>

        <article>
          <small>Inventory value</small>
          <strong>{money(summary.value)}</strong>
        </article>
      </div>

      <form className="ai-threshold" onSubmit={saveThreshold}>
        <div>
          <h3>Low-stock alert threshold</h3>
          <p>
            Products at or below this quantity are marked low stock.
          </p>
        </div>

        <input
          type="number"
          min="0"
          value={thresholdDraft}
          onChange={(e) => setThresholdDraft(e.target.value)}
          aria-label="Low stock threshold"
        />

        <button type="submit">Save threshold</button>
      </form>

      {message && (
        <p className="ai-message" role="status">
          {message}
        </p>
      )}

      <div className="ai-filters">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product, brand or category..."
        />

        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
        >
          <option value="all">All brands</option>
          {brands.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="in">In stock</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
        </select>
      </div>

      <div className="ai-table-wrap">
        <table className="ai-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Brand</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Stock value</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.brand || "—"}</td>
                <td>{money(p.price)}</td>

                <td>
                  {editing === p.id ? (
                    <input
                      className="ai-stock-input"
                      type="number"
                      min="0"
                      value={stockDraft}
                      onChange={(e) =>
                        setStockDraft(e.target.value)
                      }
                    />
                  ) : (
                    p.stock
                  )}
                </td>

                <td>
                  <span className={`ai-pill ${p.status}`}>
                    {p.status === "out"
                      ? "Out of stock"
                      : p.status === "low"
                        ? "Low stock"
                        : "In stock"}
                  </span>
                </td>

                <td>{money(p.value)}</td>

                <td>
                  {editing === p.id ? (
                    <div className="ai-actions">
                      <input
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        aria-label="Adjustment reason"
                      />

                      <button
                        onClick={() => saveStock(p)}
                        type="button"
                      >
                        Save
                      </button>

                      <button
                        type="button"
                        className="secondary"
                        onClick={() => setEditing(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(p.id);
                        setStockDraft(String(p.stock));
                        setNote("Stock count correction");
                      }}
                    >
                      Update stock
                    </button>
                  )}
                </td>
              </tr>
            ))}

            {!filtered.length && (
              <tr>
                <td colSpan="7" className="ai-empty">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="ai-history">
        <h3>Recent stock adjustments</h3>

        {history.length ? (
          history.slice(0, 10).map((h) => (
            <div className="ai-history-row" key={h.id}>
              <div>
                <strong>{h.productName}</strong>
                <small>
                  {h.previousStock} → {h.newStock} units · {h.note}
                </small>
                <small>
                  {new Date(h.createdAt).toLocaleString("en-IN")}
                </small>
              </div>

              <b className={h.change >= 0 ? "positive" : "negative"}>
                {h.change > 0 ? "+" : ""}
                {h.change}
              </b>
            </div>
          ))
        ) : (
          <p>No stock adjustments recorded yet.</p>
        )}
      </div>

      <small className="ai-footnote">
        Inventory data and adjustment history are stored in this
        browser&apos;s local storage.
      </small>
    </section>
  );
}