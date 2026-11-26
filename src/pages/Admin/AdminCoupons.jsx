import { useMemo, useState } from "react";
import "./AdminCoupons.css";

const STORAGE_KEY = "laptophub_coupons";

const EMPTY = {
  code: "",
  discountType: "percentage",
  discountValue: "",
  minOrderValue: "",
  maxDiscount: "",
  startDate: "",
  expiryDate: "",
  usageLimit: "",
  status: "Active",
};

const money = (n) =>
  Number(n || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

const readCoupons = () => {
  try {
    const value = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};

const dateLabel = (value) =>
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN")
    : "—";

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState(readCoupons);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState("");

  const persist = (next) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setCoupons(next);
      return true;
    } catch {
      setNotice(
        "Unable to save coupons. Browser storage may be full."
      );
      return false;
    }
  };

  const filtered = useMemo(
    () =>
      coupons
        .filter((c) => {
          const q = search.trim().toLowerCase();
          const match = !q || c.code.toLowerCase().includes(q);

          return (
            match &&
            (filter === "all" ||
              c.status.toLowerCase() === filter)
          );
        })
        .sort((a, b) => a.code.localeCompare(b.code)),
    [coupons, search, filter]
  );

  const stats = useMemo(
    () => ({
      total: coupons.length,
      active: coupons.filter((c) => c.status === "Active").length,
      uses: coupons.reduce(
        (s, c) => s + Number(c.usedCount || 0),
        0
      ),
      discounts: coupons.reduce(
        (s, c) => s + Number(c.totalDiscountGiven || 0),
        0
      ),
    }),
    [coupons]
  );

  const change = (e) =>
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

  const reset = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const submit = (e) => {
    e.preventDefault();

    const code = form.code.trim().toUpperCase().replace(/\s+/g, "");
    const value = Number(form.discountValue);
    const min = Number(form.minOrderValue || 0);
    const max =
      form.maxDiscount === "" ? null : Number(form.maxDiscount);
    const limit =
      form.usageLimit === "" ? null : Number(form.usageLimit);

    if (!/^[A-Z0-9_-]{3,24}$/.test(code)) {
      return setNotice(
        "Coupon code must be 3–24 characters (letters, numbers, _ or -)."
      );
    }

    if (
      !Number.isFinite(value) ||
      value <= 0 ||
      (form.discountType === "percentage" && value > 100)
    ) {
      return setNotice(
        "Enter a valid discount value. Percentage must be 1–100."
      );
    }

    if (
      !Number.isFinite(min) ||
      min < 0 ||
      (max !== null &&
        (!Number.isFinite(max) || max < 0)) ||
      (limit !== null &&
        (!Number.isInteger(limit) || limit < 1))
    ) {
      return setNotice(
        "Check the minimum order, maximum discount and usage limit values."
      );
    }

    if (
      form.startDate &&
      form.expiryDate &&
      form.expiryDate < form.startDate
    ) {
      return setNotice(
        "Expiry date cannot be earlier than the start date."
      );
    }

    const duplicate = coupons.some(
      (c) => c.code.toUpperCase() === code && c.id !== editingId
    );

    if (duplicate) {
      return setNotice("This coupon code already exists.");
    }

    const previous = coupons.find((c) => c.id === editingId);

    const item = {
      ...form,
      id: editingId || `CPN-${Date.now()}`,
      code,
      discountValue: value,
      minOrderValue: min,
      maxDiscount: max,
      usageLimit: limit,
      usedCount: Number(previous?.usedCount || 0),
      totalDiscountGiven: Number(
        previous?.totalDiscountGiven || 0
      ),
      createdAt:
        previous?.createdAt || new Date().toISOString(),
    };

    const next = editingId
      ? coupons.map((c) => (c.id === editingId ? item : c))
      : [item, ...coupons];

    if (persist(next)) {
      setNotice(
        editingId
          ? "Coupon updated successfully."
          : "Coupon created successfully."
      );
      reset();
    }
  };

  const edit = (coupon) => {
    setEditingId(coupon.id);

    setForm({
      ...EMPTY,
      ...coupon,
      discountValue: String(coupon.discountValue),
      minOrderValue: String(coupon.minOrderValue ?? 0),
      maxDiscount:
        coupon.maxDiscount == null
          ? ""
          : String(coupon.maxDiscount),
      usageLimit:
        coupon.usageLimit == null
          ? ""
          : String(coupon.usageLimit),
    });

    setNotice("");
  };

  const toggle = (coupon) => {
    const next = coupons.map((c) =>
      c.id === coupon.id
        ? {
            ...c,
            status:
              c.status === "Active" ? "Inactive" : "Active",
          }
        : c
    );

    if (persist(next)) {
      setNotice(
        `${coupon.code} is now ${
          coupon.status === "Active" ? "inactive" : "active"
        }.`
      );
    }
  };

  const remove = (coupon) => {
    if (!window.confirm(`Delete coupon ${coupon.code}?`)) return;

    if (persist(coupons.filter((c) => c.id !== coupon.id))) {
      if (editingId === coupon.id) reset();
      setNotice(`${coupon.code} deleted.`);
    }
  };

  return (
    <section className="admin-section acp-page">
      <div className="admin-section-heading">
        <div>
          <h2>Coupons &amp; Discounts</h2>
          <p>
            Create and manage promotional codes for your store.
          </p>
        </div>

        <button
          className="acp-new-btn"
          type="button"
          onClick={() => {
            reset();
            setNotice("");
            document
              .getElementById("acp-form")
              ?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
          }}
        >
          + Create Coupon
        </button>
      </div>

      <div className="acp-stats">
        <article>
          <small>Total coupons</small>
          <strong>{stats.total}</strong>
        </article>

        <article>
          <small>Active coupons</small>
          <strong>{stats.active}</strong>
        </article>

        <article>
          <small>Recorded uses</small>
          <strong>{stats.uses}</strong>
        </article>

        <article>
          <small>Discount value recorded</small>
          <strong>{money(stats.discounts)}</strong>
        </article>
      </div>

      {notice && (
        <div className="acp-notice" role="status">
          {notice}
          <button
            type="button"
            onClick={() => setNotice("")}
          >
            ×
          </button>
        </div>
      )}

      <form
        id="acp-form"
        className="acp-form"
        onSubmit={submit}
      >
        <div className="acp-form-title">
          <h3>
            {editingId ? "Edit Coupon" : "Create New Coupon"}
          </h3>

          {editingId && (
            <button type="button" onClick={reset}>
              Cancel edit
            </button>
          )}
        </div>

        <div className="acp-form-grid">
          <label>
            Coupon code *
            <input
              name="code"
              value={form.code}
              onChange={change}
              placeholder="e.g. LAPTOP10"
              maxLength="24"
              required
            />
          </label>

          <label>
            Discount type
            <select
              name="discountType"
              value={form.discountType}
              onChange={change}
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed amount (₹)</option>
            </select>
          </label>

          <label>
            Discount value *
            <input
              name="discountValue"
              type="number"
              min="0.01"
              step="0.01"
              value={form.discountValue}
              onChange={change}
              required
              placeholder={
                form.discountType === "percentage" ? "10" : "500"
              }
            />
          </label>

          <label>
            Minimum order value (₹)
            <input
              name="minOrderValue"
              type="number"
              min="0"
              step="1"
              value={form.minOrderValue}
              onChange={change}
              placeholder="0"
            />
          </label>

          <label>
            Maximum discount (₹)
            <input
              name="maxDiscount"
              type="number"
              min="0"
              step="1"
              value={form.maxDiscount}
              onChange={change}
              placeholder="Optional"
            />
          </label>

          <label>
            Usage limit
            <input
              name="usageLimit"
              type="number"
              min="1"
              step="1"
              value={form.usageLimit}
              onChange={change}
              placeholder="Unlimited"
            />
          </label>

          <label>
            Start date
            <input
              name="startDate"
              type="date"
              value={form.startDate}
              onChange={change}
            />
          </label>

          <label>
            Expiry date
            <input
              name="expiryDate"
              type="date"
              value={form.expiryDate}
              onChange={change}
            />
          </label>

          <label>
            Status
            <select
              name="status"
              value={form.status}
              onChange={change}
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </label>
        </div>

        <div className="acp-form-actions">
          <button
            type="button"
            className="acp-cancel"
            onClick={reset}
          >
            Clear
          </button>

          <button type="submit" className="acp-save">
            {editingId ? "Save Changes" : "Create Coupon"}
          </button>
        </div>
      </form>

      <div className="acp-list-heading">
        <div>
          <h3>Coupon catalogue</h3>
          <p>
            Search, edit, activate or remove promotional codes.
          </p>
        </div>
      </div>

      <div className="acp-toolbar">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search coupon code..."
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="acp-table-wrap">
        <table className="acp-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Discount</th>
              <th>Minimum order</th>
              <th>Maximum discount</th>
              <th>Validity</th>
              <th>Usage</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((c) => (
              <tr key={c.id}>
                <td>
                  <strong className="acp-code">{c.code}</strong>
                </td>

                <td>
                  {c.discountType === "percentage"
                    ? `${c.discountValue}%`
                    : money(c.discountValue)}
                </td>

                <td>{money(c.minOrderValue)}</td>

                <td>
                  {c.maxDiscount == null
                    ? "No cap"
                    : money(c.maxDiscount)}
                </td>

                <td>
                  {dateLabel(c.startDate)} – {dateLabel(c.expiryDate)}
                </td>

                <td>
                  {c.usedCount || 0}
                  {c.usageLimit ? ` / ${c.usageLimit}` : " / ∞"}
                </td>

                <td>
                  <span
                    className={`acp-status ${c.status.toLowerCase()}`}
                  >
                    {c.status}
                  </span>
                </td>

                <td>
                  <div className="acp-actions">
                    <button
                      type="button"
                      onClick={() => edit(c)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="acp-toggle"
                      onClick={() => toggle(c)}
                    >
                      {c.status === "Active"
                        ? "Deactivate"
                        : "Activate"}
                    </button>

                    <button
                      type="button"
                      className="acp-delete"
                      onClick={() => remove(c)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {!filtered.length && (
              <tr>
                <td colSpan="8" className="acp-empty">
                  No coupons found. Create your first coupon above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="acp-note">
        Coupon definitions and usage counters are stored in this
        browser. They are not yet validated or applied during
        checkout, and usage statistics will remain zero until
        checkout integration is added.
      </p>
    </section>
  );
}