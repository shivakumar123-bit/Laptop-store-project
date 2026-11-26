
import { useMemo, useState } from "react";
import "./AdminAnalytics.css";

const formatPrice = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

const getOrderDate = (order) => {
  const value = order.createdAt || order.date || order.orderDate;
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const isCancelled = (order) =>
  String(order.orderStatus || order.status || "").toLowerCase() ===
  "cancelled";

const getItems = (order) =>
  Array.isArray(order.items) ? order.items : [];

const getOrderRevenue = (order) => {
  const total = Number(order.total);
  if (Number.isFinite(total) && total >= 0) return total;

  return getItems(order).reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );
};

function AdminAnalytics({ orders = [], products = [] }) {
  const [period, setPeriod] = useState("30");

  const analytics = useMemo(() => {
    const now = new Date();
    const validOrders = orders.filter((order) => !isCancelled(order));

    const filteredOrders = validOrders.filter((order) => {
      if (period === "all") return true;

      const date = getOrderDate(order);
      if (!date) return false;

      const cutoff = new Date(now);
      cutoff.setDate(cutoff.getDate() - Number(period) + 1);
      cutoff.setHours(0, 0, 0, 0);

      return date >= cutoff && date <= now;
    });

    const revenue = filteredOrders.reduce(
      (sum, order) => sum + getOrderRevenue(order),
      0
    );

    const unitsSold = filteredOrders.reduce(
      (sum, order) =>
        sum +
        getItems(order).reduce(
          (itemSum, item) =>
            itemSum + Number(item.quantity || 1),
          0
        ),
      0
    );

    const dailyMap = new Map();
    const days =
      period === "7" ? 7 : period === "90" ? 30 : 30;

    for (let index = days - 1; index >= 0; index -= 1) {
      const day = new Date(now);
      day.setDate(now.getDate() - index);
      day.setHours(0, 0, 0, 0);

      const key = day.toISOString().slice(0, 10);

      dailyMap.set(key, {
        key,
        label: day.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        revenue: 0,
        orders: 0,
      });
    }

    filteredOrders.forEach((order) => {
      const date = getOrderDate(order);
      if (!date) return;

      const key = date.toISOString().slice(0, 10);
      if (!dailyMap.has(key)) return;

      const day = dailyMap.get(key);
      day.revenue += getOrderRevenue(order);
      day.orders += 1;
    });

    const productMap = new Map();
    const categoryMap = new Map();

    filteredOrders.forEach((order) => {
      getItems(order).forEach((item) => {
        const name =
          item.name ||
          item.title ||
          item.productName ||
          "Unnamed product";

        const quantity = Number(item.quantity || 1);
        const amount = Number(item.price || 0) * quantity;

        const existing = productMap.get(name) || {
          name,
          quantity: 0,
          revenue: 0,
        };

        existing.quantity += quantity;
        existing.revenue += amount;
        productMap.set(name, existing);

        const category = item.category || "Uncategorised";

        categoryMap.set(
          category,
          (categoryMap.get(category) || 0) + quantity
        );
      });
    });

    const topProducts = [...productMap.values()]
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const categories = [...categoryMap.entries()]
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const maxDailyRevenue = Math.max(
      1,
      ...[...dailyMap.values()].map((day) => day.revenue)
    );

    return {
      orders: filteredOrders,
      revenue,
      unitsSold,
      averageOrder: filteredOrders.length
        ? revenue / filteredOrders.length
        : 0,
      daily: [...dailyMap.values()],
      maxDailyRevenue,
      topProducts,
      categories,
      cancelledCount: orders.filter(isCancelled).length,
      catalogueCount: products.length,
    };
  }, [orders, products, period]);

  const bestDay = analytics.daily.reduce(
    (best, day) =>
      day.revenue > (best?.revenue || 0) ? day : best,
    null
  );

  return (
    <section className="admin-section admin-analytics">
      <div className="admin-section-heading aa-heading">
        <div>
          <h2>Sales Analytics</h2>
          <p>
            Understand store performance using the orders saved in LaptopHub.
          </p>
        </div>

        <label className="aa-period-control">
          Reporting period
          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="all">All recorded orders</option>
          </select>
        </label>
      </div>

      <div className="aa-kpi-grid">
        <article className="aa-kpi-card">
          <span className="aa-kpi-icon revenue">₹</span>
          <div>
            <small>Revenue</small>
            <strong>{formatPrice(analytics.revenue)}</strong>
            <span>Excludes cancelled orders</span>
          </div>
        </article>

        <article className="aa-kpi-card">
          <span className="aa-kpi-icon orders">▤</span>
          <div>
            <small>Orders</small>
            <strong>{analytics.orders.length}</strong>
            <span>Within selected period</span>
          </div>
        </article>

        <article className="aa-kpi-card">
          <span className="aa-kpi-icon average">↗</span>
          <div>
            <small>Average order value</small>
            <strong>{formatPrice(analytics.averageOrder)}</strong>
            <span>Revenue ÷ orders</span>
          </div>
        </article>

        <article className="aa-kpi-card">
          <span className="aa-kpi-icon units">▣</span>
          <div>
            <small>Units sold</small>
            <strong>{analytics.unitsSold}</strong>
            <span>Quantity from order items</span>
          </div>
        </article>
      </div>

      <div className="aa-panels-grid">
        <section className="aa-panel aa-sales-panel">
          <div className="aa-panel-heading">
            <div>
              <h3>Revenue trend</h3>
              <p>Daily order revenue in the selected period</p>
            </div>
            <strong>{formatPrice(analytics.revenue)}</strong>
          </div>

          {analytics.orders.length === 0 ? (
            <div className="aa-empty">
              No completed order data is available for this period.
            </div>
          ) : (
            <div
              className="aa-chart"
              role="img"
              aria-label="Daily revenue bar chart"
            >
              {analytics.daily.map((day) => {
                const height = day.revenue
                  ? Math.max(
                      4,
                      (day.revenue / analytics.maxDailyRevenue) * 100
                    )
                  : 2;

                return (
                  <div
                    className="aa-chart-column"
                    key={day.key}
                    title={`${day.label}: ${formatPrice(day.revenue)} (${day.orders} orders)`}
                  >
                    <div className="aa-chart-bar-wrap">
                      <span
                        className="aa-chart-bar"
                        style={{ height: `${height}%` }}
                      />
                    </div>
                    <small>{day.label}</small>
                  </div>
                );
              })}
            </div>
          )}

          {bestDay && bestDay.revenue > 0 && (
            <p className="aa-insight">
              Best sales day in this chart:{" "}
              <strong>{bestDay.label}</strong> ·{" "}
              {formatPrice(bestDay.revenue)}
            </p>
          )}
        </section>

        <section className="aa-panel">
          <div className="aa-panel-heading">
            <div>
              <h3>Top-selling products</h3>
              <p>Ranked by units sold</p>
            </div>
          </div>

          {analytics.topProducts.length ? (
            <div className="aa-ranking-list">
              {analytics.topProducts.map((product, index) => (
                <div className="aa-ranking-row" key={product.name}>
                  <span className="aa-rank-number">{index + 1}</span>

                  <div className="aa-ranking-name">
                    <strong>{product.name}</strong>
                    <small>{formatPrice(product.revenue)} revenue</small>
                  </div>

                  <b>{product.quantity} units</b>
                </div>
              ))}
            </div>
          ) : (
            <div className="aa-empty">
              Product sales will appear after orders are placed.
            </div>
          )}
        </section>

        <section className="aa-panel">
          <div className="aa-panel-heading">
            <div>
              <h3>Sales by category</h3>
              <p>Based on category saved with order items</p>
            </div>
          </div>

          {analytics.categories.length ? (
            <div className="aa-category-list">
              {analytics.categories.map((category) => {
                const percent = analytics.unitsSold
                  ? (category.quantity / analytics.unitsSold) * 100
                  : 0;

                return (
                  <div className="aa-category-row" key={category.name}>
                    <div>
                      <strong>{category.name}</strong>
                      <span>
                        {category.quantity} units · {Math.round(percent)}%
                      </span>
                    </div>

                    <div className="aa-progress-track">
                      <span style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="aa-empty">
              Category insights need category data in order items.
            </div>
          )}
        </section>

        <section className="aa-panel aa-summary-panel">
          <div className="aa-panel-heading">
            <div>
              <h3>Store overview</h3>
              <p>Current catalogue and order status snapshot</p>
            </div>
          </div>

          <div className="aa-summary-row">
            <span>Products in catalogue</span>
            <strong>{analytics.catalogueCount}</strong>
          </div>

          <div className="aa-summary-row">
            <span>Cancelled orders (all time)</span>
            <strong>{analytics.cancelledCount}</strong>
          </div>

          <div className="aa-summary-row">
            <span>Orders in selected period</span>
            <strong>{analytics.orders.length}</strong>
          </div>

          <div className="aa-summary-row">
            <span>Average order value</span>
            <strong>{formatPrice(analytics.averageOrder)}</strong>
          </div>

          <p className="aa-data-note">
            Analytics are calculated from browser-stored order data.
            This is a frontend report, not a live payment or accounting report.
          </p>
        </section>
      </div>
    </section>
  );
}

export default AdminAnalytics;
