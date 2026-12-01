import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart3,
  Bell,
  Heart,
  PackageCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useNotifications } from '../../context/NotificationContext';
import { useProducts } from '../../context/ProductContext';
import { isMarketplaceProductVisible } from '../../utils/productVisibility';
import useCustomerOrders from '../../hooks/useCustomerOrders';
import {
  getCustomerOrderSavings,
  getMonthlySpendingSeries,
} from '../../utils/customerDashboardData';

const currency = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const dateLabel = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

function getGreeting() {
  const hour = new Date().getHours();
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}

function getStatusLabel(status) {
  return String(status || 'pending').replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function CustomerOverview() {
  const { user } = useAuth();
  const { itemCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const { notifications, unreadCount } = useNotifications();
  const { products } = useProducts();
  const orders = useCustomerOrders();
  const customerName = (user?.fullName || user?.name || 'Customer').split(' ')[0];
  const activeOrders = orders.filter((order) => !['delivered', 'cancelled', 'returned'].includes(order.status));
  const savedAmount = getCustomerOrderSavings(orders);

  const spending = useMemo(() => getMonthlySpendingSeries(orders), [orders]);
  const recentOrders = orders.slice(0, 4);
  const recentNotifications = notifications.slice(0, 3);
  const availableProducts = useMemo(
    () => products
      .filter((product) => isMarketplaceProductVisible(product) && Number(product.quantity ?? product.stock ?? 0) > 0 && product.status !== 'Out of Stock')
      .sort((left, right) => Number(right.rating || 0) - Number(left.rating || 0))
      .slice(0, 4),
    [products],
  );
  const stats = [
    { label: 'Total orders', value: orders.length, detail: 'Orders on this account', icon: ShoppingBag, tone: 'green' },
    { label: 'Active orders', value: activeOrders.length, detail: 'Not yet completed', icon: Truck, tone: 'blue' },
    { label: 'Wishlist items', value: wishlistItems.length, detail: 'Saved for later', icon: Heart, tone: 'rose' },
    { label: 'Estimated savings', value: currency(savedAmount), detail: 'Recorded discounts', icon: Sparkles, tone: 'amber' },
  ];

  const activityItems = [
    ...orders.slice(0, 3).map((order) => ({
      id: `order-${order.id}`,
      title: `Order ${order.id}`,
      detail: `${order.items[0]?.name || 'Purchase'} · ${getStatusLabel(order.status)}`,
      time: order.date,
      icon: PackageCheck,
    })),
    ...recentNotifications.map((item) => ({
      id: `notification-${item.id}`,
      title: item.title,
      detail: item.message,
      time: item.timestamp || item.createdAt,
      icon: item.type === 'delivery' ? Truck : Bell,
    })),
  ].sort((left, right) => new Date(right.time || 0) - new Date(left.time || 0)).slice(0, 4);

  return (
    <div className="ks-cd-page">
      <section className="ks-cd-welcome">
        <div>
          <span className="ks-cd-eyebrow">CUSTOMER OVERVIEW</span>
          <h1>{getGreeting()}, {customerName}</h1>
          <p>Track your orders, revisit your favorites, and discover fresh products from local farms.</p>
        </div>
        <Link className="ks-cd-button ks-cd-button--primary" to="/marketplace">
          <ShoppingBag size={17} /> Browse marketplace
        </Link>
      </section>

      <section className="ks-cd-stat-grid" aria-label="Customer statistics">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article className="ks-cd-stat-card" key={stat.label}>
              <span className={`ks-cd-stat-icon ks-cd-stat-icon--${stat.tone}`}><Icon size={20} /></span>
              <span className="ks-cd-stat-copy">
                <span className="ks-cd-stat-label">{stat.label}</span>
                <strong className="ks-cd-stat-value">{stat.value}</strong>
                <small>{stat.detail}</small>
              </span>
            </article>
          );
        })}
      </section>

      <section className="ks-cd-overview-grid">
        <article className="ks-cd-panel ks-cd-spending-panel">
          <div className="ks-cd-panel-heading">
            <div>
              <span className="ks-cd-eyebrow">YOUR PURCHASES</span>
              <h2>Spending overview</h2>
            </div>
            <Link to="/customer-dashboard/spending" className="ks-cd-text-link">
              Full analytics <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="ks-cd-chart-wrap">
            {orders.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={spending} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="customerSpendingFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.24} />
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.015} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 5" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: 'var(--color-chart-axis)', fontSize: 12 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} tickFormatter={(value) => `₹${value}`} />
                  <Tooltip
                    contentStyle={{ background: 'var(--color-elevated)', border: '1px solid var(--color-border)', borderRadius: 10, color: 'var(--color-text-primary)' }}
                    formatter={(value) => [currency(value), 'Spending']}
                  />
                  <Area type="monotone" dataKey="spending" stroke="var(--color-primary)" strokeWidth={2.5} fill="url(#customerSpendingFill)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="ks-cd-chart-empty">
                <BarChart3 size={28} />
                <span>Your monthly spending chart will appear after your first order.</span>
              </div>
            )}
          </div>
          <p className="ks-cd-footnote">Local demo order history · Values are calculated from your account’s recorded orders.</p>
        </article>

        <article className="ks-cd-panel">
          <div className="ks-cd-panel-heading">
            <div>
              <span className="ks-cd-eyebrow">ACCOUNT UPDATES</span>
              <h2>Recent activity</h2>
            </div>
            <Link to="/customer-dashboard/notifications" className="ks-cd-icon-link" aria-label={`${unreadCount} unread notifications`}>
              <Bell size={18} />
              {unreadCount > 0 && <span className="ks-cd-count">{unreadCount > 9 ? '9+' : unreadCount}</span>}
            </Link>
          </div>
          {activityItems.length ? (
            <div className="ks-cd-activity-list">
              {activityItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div className="ks-cd-activity-item" key={item.id}>
                    <span className="ks-cd-activity-icon"><Icon size={16} /></span>
                    <span className="ks-cd-activity-copy">
                      <strong>{item.title}</strong>
                      <small>{item.detail}</small>
                    </span>
                    <time>{dateLabel(item.time)}</time>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="ks-cd-empty-inline">
              <PackageCheck size={23} />
              <span>Your order and account updates will appear here.</span>
            </div>
          )}
        </article>
      </section>

      <section className="ks-cd-overview-grid ks-cd-overview-grid--lower">
        <article className="ks-cd-panel">
          <div className="ks-cd-panel-heading">
            <div>
              <span className="ks-cd-eyebrow">ORDER HISTORY</span>
              <h2>Recent purchases</h2>
            </div>
            <Link to="/customer-dashboard/orders" className="ks-cd-text-link">View all <ArrowUpRight size={15} /></Link>
          </div>
          {recentOrders.length ? (
            <div className="ks-cd-recent-orders">
              {recentOrders.map((order) => (
                <Link to="/customer-dashboard/orders" className="ks-cd-recent-order" key={order.id}>
                  <span className="ks-cd-order-thumb"><PackageCheck size={18} /></span>
                  <span className="ks-cd-recent-order__copy">
                    <strong>{order.items[0]?.name || `Order ${order.id}`}</strong>
                    <small>{order.id} · {dateLabel(order.date)}</small>
                  </span>
                  <span className={`ks-cd-status ks-cd-status--${order.status}`}>{getStatusLabel(order.status)}</span>
                  <strong className="ks-cd-recent-order__amount">{currency(order.total)}</strong>
                </Link>
              ))}
            </div>
          ) : (
            <div className="ks-cd-empty-inline">
              <ShoppingBag size={23} />
              <span>No orders on this account yet. Explore the marketplace to get started.</span>
            </div>
          )}
        </article>

        <article className="ks-cd-panel">
          <div className="ks-cd-panel-heading">
            <div>
              <span className="ks-cd-eyebrow">FRESH PICKS</span>
              <h2>Explore the marketplace</h2>
            </div>
            <Link to="/marketplace" className="ks-cd-text-link">Shop all <ArrowUpRight size={15} /></Link>
          </div>
          {availableProducts.length ? (
            <div className="ks-cd-fresh-list">
              {availableProducts.map((product) => (
                <Link to={`/product/${encodeURIComponent(product.id)}`} className="ks-cd-fresh-item" key={product.id}>
                  <span className="ks-cd-fresh-item__image">
                    {product.image && /^https?:\/\//i.test(product.image)
                      ? <img src={product.image} alt="" loading="lazy" />
                      : <ShoppingBag size={18} />}
                  </span>
                  <span><strong>{product.name}</strong><small>{product.farmerName || 'Local farmer'}</small></span>
                  <strong>{currency(product.price ?? product.pricePerKg ?? product.pricePerUnit)}</strong>
                </Link>
              ))}
            </div>
          ) : (
            <div className="ks-cd-empty-inline">No available products are listed at the moment.</div>
          )}
          <Link className="ks-cd-quick-link" to="/customer-dashboard/wishlist">
            <Heart size={16} /> View wishlist <span>{wishlistItems.length}</span>
          </Link>
          <Link className="ks-cd-quick-link" to="/customer-dashboard/cart">
            <ShoppingBag size={16} /> Cart items <span>{itemCount}</span>
          </Link>
        </article>
      </section>
    </div>
  );
}
