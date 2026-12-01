import { useMemo, useState } from 'react';
import {
  Activity, ArrowRight, BellRing, CircleDollarSign, Download, Leaf, Package,
  RefreshCw, ShoppingBag, Truck, Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useProducts } from '../../../context/ProductContext';
import { useAdminData, exportCsv } from '../../../hooks/useAdminData';
import { useLogistics } from '../../../context/LogisticsContext';
import './AdminWorkspacePages.css';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const getAmount = (order) => Number(order.total ?? order.totalAmount ?? order.amount ?? 0) || 0;
const dateLabel = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-IN', { dateStyle: 'medium' });
};

function makeLastSevenDays(orders) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const matching = orders.filter((order) => String(order.createdAt || '').slice(0, 10) === key);
    return {
      label: date.toLocaleDateString('en-IN', { weekday: 'short' }),
      count: matching.length,
      value: matching.reduce((sum, order) => sum + getAmount(order), 0),
    };
  });
}

function OrderActivityChart({ points }) {
  const max = Math.max(1, ...points.map((point) => point.count));
  const chartPoints = points.map((point, index) => `${32 + index * 56},${142 - (point.count / max) * 112}`).join(' ');
  const hasActivity = points.some((point) => point.count > 0);
  if (!hasActivity) return <div className="admin-workspace__chart-empty-text">No order activity in this seven-day window.</div>;
  return (
    <div className="admin-workspace__overview-chart">
      <svg viewBox="0 0 400 170" role="img" aria-label="Order count by day for the last seven days" preserveAspectRatio="none">
        <line x1="20" x2="390" y1="142" y2="142" />
        <line x1="20" x2="390" y1="86" y2="86" />
        <line x1="20" x2="390" y1="30" y2="30" />
        <polyline points={chartPoints} />
        {points.map((point, index) => {
          const x = 32 + index * 56;
          const y = 142 - (point.count / max) * 112;
          return <g key={`${point.label}-${index}`}><circle cx={x} cy={y} r="4" /><text x={x} y="163" textAnchor="middle">{point.label}</text><title>{point.label}: {point.count} orders</title></g>;
        })}
      </svg>
    </div>
  );
}

function StatusSummary({ shipments }) {
  const values = [
    { key: 'in_transit', label: 'In transit', color: 'var(--color-info)' },
    { key: 'delivered', label: 'Delivered', color: 'var(--color-success)' },
    { key: 'order_placed', label: 'Awaiting dispatch', color: 'var(--color-warning)' },
    { key: 'other', label: 'Other', color: 'var(--color-text-muted)' },
  ].map((item) => ({
    ...item,
    count: item.key === 'other'
      ? shipments.filter((shipment) => !['in_transit', 'delivered', 'order_placed', 'order_confirmed', 'assigned', 'picked_up', 'out_for_delivery'].includes(shipment.status)).length
      : item.key === 'in_transit'
        ? shipments.filter((shipment) => ['in_transit', 'assigned', 'picked_up', 'out_for_delivery'].includes(shipment.status)).length
        : item.key === 'order_placed'
          ? shipments.filter((shipment) => ['order_placed', 'order_confirmed'].includes(shipment.status)).length
          : shipments.filter((shipment) => shipment.status === item.key).length,
  }));
  const max = Math.max(1, ...values.map((item) => item.count));
  return <div className="admin-workspace__status-summary">{values.map((item) => <div key={item.key}><span><i style={{ background: item.color }} />{item.label}</span><b>{item.count}</b><div><i style={{ width: `${(item.count / max) * 100}%`, background: item.color }} /></div></div>)}</div>;
}

function AdminOverview() {
  const { users, orders, activity, refresh } = useAdminData();
  const { products } = useProducts();
  const { shipments } = useLogistics();
  const [notice, setNotice] = useState('');
  const orderTotal = useMemo(() => orders.reduce((sum, order) => sum + getAmount(order), 0), [orders]);
  const recentOrders = useMemo(() => [...orders].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 6), [orders]);
  const trend = useMemo(() => makeLastSevenDays(orders), [orders]);
  const attention = [
    { label: 'Orders awaiting fulfilment', count: orders.filter((order) => order.status === 'Processing').length, to: '/admin/orders' },
    { label: 'Products awaiting review', count: products.filter((product) => String(product.moderationStatus || product.approvalStatus || 'approved').toLowerCase() === 'pending').length, to: '/admin/products' },
    { label: 'Accounts awaiting review', count: users.filter((user) => user.status === 'pending').length, to: '/admin/users' },
  ].filter((item) => item.count > 0);
  const downloadOrders = () => {
    const downloaded = exportCsv('kisansetu-orders.csv', orders.map((order) => ({ id: order.id, buyer: order.customerName || order.customerEmail || 'Guest', status: order.status, amount: getAmount(order), createdAt: order.createdAt })));
    setNotice(downloaded ? 'Order report downloaded.' : 'There are no order records to export.');
  };
  return (
    <section className="admin-workspace admin-workspace--overview">
      <header className="admin-workspace__overview-hero">
        <div><div className="admin-workspace__eyebrow"><Leaf size={14} /> KISANSETU ADMIN</div><h1>Platform overview</h1><p>Marketplace operations from the data saved in this browser.</p><span className="admin-workspace__demo-label">DEMO DATA · Not live commerce or payment analytics</span></div>
        <div className="admin-workspace__overview-actions"><button className="admin-workspace__button admin-workspace__button--quiet" onClick={() => { refresh(); setNotice('Overview refreshed from local browser data.'); }}><RefreshCw size={15} /> Refresh data</button><button className="admin-workspace__button admin-workspace__button--primary" onClick={downloadOrders}><Download size={15} /> Export orders</button></div>
      </header>
      {notice && <div className="admin-workspace__notice" role="status">{notice}</div>}
      <div className="admin-workspace__metrics">
        {[
          { label: 'Demo accounts', value: users.length, note: 'From registered local accounts', icon: Users, tone: 'green' },
          { label: 'Farmers', value: users.filter((user) => user.role === 'farmer').length, note: 'Seller role accounts', icon: Leaf, tone: 'mint' },
          { label: 'Product listings', value: products.length.toLocaleString('en-IN'), note: 'Existing shared catalog', icon: Package, tone: 'gold' },
          { label: 'Marketplace orders', value: orders.length, note: 'Saved checkout records', icon: ShoppingBag, tone: 'blue' },
          { label: 'Recorded order value', value: currency.format(orderTotal), note: 'Not payment settlements', icon: CircleDollarSign, tone: 'purple' },
          { label: 'Demo shipments', value: shipments.length, note: 'Logistics browser records', icon: Truck, tone: 'orange' },
        ].map(({ label, value, note, icon: Icon, tone }) => <article className={`admin-workspace__metric admin-workspace__metric--${tone}`} key={label}><div className="admin-workspace__metric-top"><span>{label}</span><Icon size={19} /></div><strong>{value}</strong><small>{note}</small></article>)}
      </div>
      <div className="admin-workspace__overview-grid">
        <article className="admin-workspace__panel admin-workspace__overview-panel">
          <div className="admin-workspace__panel-heading"><div><h2>Order activity</h2><p>Marketplace checkouts · last seven days</p></div><Link to="/admin/orders" className="admin-workspace__text-link">View orders <ArrowRight size={14} /></Link></div>
          <OrderActivityChart points={trend} />
          <div className="admin-workspace__chart-legend"><span>Orders: {trend.reduce((sum, day) => sum + day.count, 0)}</span><span>Recorded value: {currency.format(trend.reduce((sum, day) => sum + day.value, 0))}</span></div>
        </article>
        <article className="admin-workspace__panel admin-workspace__overview-panel">
          <div className="admin-workspace__panel-heading"><div><h2>Shipment status</h2><p>Demo shipments currently in local storage</p></div><Link to="/admin/logistics" className="admin-workspace__text-link">Open logistics <ArrowRight size={14} /></Link></div>
          <StatusSummary shipments={shipments} />
          <div className="admin-workspace__overview-callout"><Truck size={17} /><span>Tracking is illustrative demo data. No live GPS connection is enabled.</span></div>
        </article>
      </div>
      <div className="admin-workspace__overview-grid admin-workspace__overview-grid--lower">
        <article className="admin-workspace__panel">
          <div className="admin-workspace__panel-heading"><div><h2>Recent orders</h2><p>Most recent saved marketplace checkouts</p></div><Link to="/admin/orders" className="admin-workspace__text-link">All orders <ArrowRight size={14} /></Link></div>
          {recentOrders.length ? <div className="admin-workspace__table-wrap"><table className="admin-workspace__table"><thead><tr><th>Order</th><th>Buyer</th><th>Total</th><th>Status</th><th>Placed</th></tr></thead><tbody>{recentOrders.map((order) => <tr key={order.id}><td><Link to="/admin/orders" className="admin-workspace__text-link">{order.id}</Link></td><td>{order.customerName || order.customerEmail || 'Guest'}</td><td>{currency.format(getAmount(order))}</td><td><span className={`admin-workspace__status admin-workspace__status--${String(order.status || 'unknown').toLowerCase()}`}>{order.status || 'Unknown'}</span></td><td>{dateLabel(order.createdAt)}</td></tr>)}</tbody></table></div> : <div className="admin-workspace__empty"><ShoppingBag size={25} /><strong>No marketplace orders yet</strong><span>Orders appear after a buyer completes checkout.</span></div>}
        </article>
        <div className="admin-workspace__overview-stack">
          <article className="admin-workspace__panel"><div className="admin-workspace__panel-heading"><div><h2>Needs attention</h2><p>Computed from current saved records</p></div><BellRing size={18} /></div>{attention.length ? <ul className="admin-workspace__attention-list">{attention.map((item) => <li key={item.label}><span><b>{item.count}</b>{item.label}</span><Link to={item.to} aria-label={`Review ${item.label}`}><ArrowRight size={16} /></Link></li>)}</ul> : <div className="admin-workspace__calm"><Activity size={18} /> No pending admin actions.</div>}</article>
          <article className="admin-workspace__panel"><div className="admin-workspace__panel-heading"><div><h2>Recent admin activity</h2><p>Changes made in this browser</p></div><Link to="/admin/activity" className="admin-workspace__text-link">View log <ArrowRight size={14} /></Link></div>{activity.length ? <ul className="admin-workspace__activity-list">{activity.slice(0, 4).map((entry) => <li key={entry.id}><span className="admin-workspace__activity-dot" /><span><strong>{entry.action}</strong><small>{entry.entityType} · {dateLabel(entry.createdAt)}</small></span></li>)}</ul> : <div className="admin-workspace__calm">Admin actions will appear here after changes are made.</div>}</article>
        </div>
      </div>
      <div className="admin-workspace__quick-links"><Link to="/admin/products"><Package size={17} /> Manage products <ArrowRight size={15} /></Link><Link to="/admin/users"><Users size={17} /> Manage accounts <ArrowRight size={15} /></Link><Link to="/admin/reports"><Download size={17} /> Build a report <ArrowRight size={15} /></Link></div>
    </section>
  );
}

export default AdminOverview;
