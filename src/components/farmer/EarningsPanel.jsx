import { useState } from 'react';
import { IndianRupee, TrendingUp } from 'lucide-react';

function isDelivered(order) {
  return String(order.status || '').toLowerCase() === 'delivered';
}

function EarningsPanel({ totalEarnings = 0, orders = [] }) {
  const deliveredOrders = orders.filter(isDelivered);
  const [now] = useState(() => new Date());
  const thisMonth = deliveredOrders
    .filter((order) => {
      const date = new Date(order.date);
      return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
    })
    .reduce((sum, order) => sum + Number(order.amount || 0), 0);

  return (
    <div className="ks-fd-stack">
      <div className="ks-fd-stats-grid ks-fd-earnings-summary">
        <div className="ks-fd-stat-card">
          <div className="ks-fd-stat-card__top">
            <span className="ks-fd-stat-card__title">Total earnings</span>
            <span className="ks-fd-stat-card__icon ks-fd-stat-card__icon--accent"><IndianRupee size={18} aria-hidden="true" /></span>
          </div>
          <div className="ks-fd-stat-card__value">₹{Number(totalEarnings).toLocaleString('en-IN')}</div>
          <div className="ks-fd-stat-card__sub">From delivered items in your orders</div>
        </div>

        <div className="ks-fd-stat-card">
          <div className="ks-fd-stat-card__top">
            <span className="ks-fd-stat-card__title">Delivered this month</span>
            <span className="ks-fd-stat-card__icon"><TrendingUp size={18} aria-hidden="true" /></span>
          </div>
          <div className="ks-fd-stat-card__value">₹{thisMonth.toLocaleString('en-IN')}</div>
          <div className="ks-fd-stat-card__sub">Calculated from this farmer account's orders</div>
        </div>
      </div>

      <section className="ks-fd-panel">
        <div className="ks-fd-panel__header">
          <div>
            <h3>Delivered order earnings</h3>
            <p className="ks-fd-muted">Your subtotal from delivered marketplace order items; illustrative frontend demo records only.</p>
          </div>
        </div>

        {deliveredOrders.length === 0 ? (
          <div className="ks-fd-empty">
            <IndianRupee size={26} aria-hidden="true" />
            <h3>No delivered orders yet</h3>
            <p>Farmer earnings will be calculated here when your marketplace orders are delivered.</p>
          </div>
        ) : (
          <div className="ks-fd-table-wrap">
            <table className="ks-fd-table">
              <thead>
                <tr><th>Order ID</th><th>Buyer</th><th>Products</th><th>Date</th><th>Farmer subtotal</th></tr>
              </thead>
              <tbody>
                {deliveredOrders.map((order) => (
                  <tr key={order.id}>
                    <td><strong>{order.id}</strong></td>
                    <td>{order.customerName}</td>
                    <td>{order.productName}</td>
                    <td>{order.date ? new Date(order.date).toLocaleDateString('en-IN') : '—'}</td>
                    <td><strong>₹{Number(order.amount || 0).toLocaleString('en-IN')}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default EarningsPanel;
