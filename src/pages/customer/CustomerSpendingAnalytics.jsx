import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, BarChart3, PackageCheck, ShoppingBag, Sparkles } from 'lucide-react';
import useCustomerOrders from '../../hooks/useCustomerOrders';
import { getCustomerOrderSavings, getMonthlySpendingSeries, getMostPurchasedCategories } from '../../utils/customerDashboardData';

const currency = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const categoryColors = ['var(--color-primary)', 'var(--color-secondary)', 'var(--color-accent)', '#4f8d72', '#7ba890'];

export default function CustomerSpendingAnalytics() {
  const orders = useCustomerOrders();
  const series = useMemo(() => getMonthlySpendingSeries(orders), [orders]);
  const categories = useMemo(() => getMostPurchasedCategories(orders), [orders]);
  const totalSpend = orders.reduce((total, order) => total + Number(order.total || 0), 0);
  const saved = getCustomerOrderSavings(orders);
  const averageOrder = orders.length ? totalSpend / orders.length : 0;

  return (
    <div className="ks-cd-page">
      <div className="ks-cd-page-heading">
        <div><span className="ks-cd-eyebrow">CUSTOMER INSIGHTS</span><h1>Spending analytics</h1><p>Purchase totals and trends calculated from your own local demo orders.</p></div>
        <span className="ks-cd-demo-label"><Sparkles size={14} /> Local demo data</span>
      </div>
      <section className="ks-cd-stat-grid ks-cd-stat-grid--analytics">
        <article className="ks-cd-stat-card"><span className="ks-cd-stat-icon ks-cd-stat-icon--green"><ShoppingBag size={20} /></span><span className="ks-cd-stat-copy"><span className="ks-cd-stat-label">Total purchases</span><strong className="ks-cd-stat-value">{currency(totalSpend)}</strong><small>Across {orders.length} order{orders.length === 1 ? '' : 's'}</small></span></article>
        <article className="ks-cd-stat-card"><span className="ks-cd-stat-icon ks-cd-stat-icon--blue"><PackageCheck size={20} /></span><span className="ks-cd-stat-copy"><span className="ks-cd-stat-label">Average order</span><strong className="ks-cd-stat-value">{currency(averageOrder)}</strong><small>Based on your order history</small></span></article>
        <article className="ks-cd-stat-card"><span className="ks-cd-stat-icon ks-cd-stat-icon--amber"><Sparkles size={20} /></span><span className="ks-cd-stat-copy"><span className="ks-cd-stat-label">Recorded savings</span><strong className="ks-cd-stat-value">{currency(saved)}</strong><small>Discounts stored with orders</small></span></article>
        <article className="ks-cd-stat-card"><span className="ks-cd-stat-icon ks-cd-stat-icon--rose"><BarChart3 size={20} /></span><span className="ks-cd-stat-copy"><span className="ks-cd-stat-label">Most purchased</span><strong className="ks-cd-stat-value">{categories[0]?.category || '—'}</strong><small>{categories[0] ? `${categories[0].quantity} recorded units` : 'No category data yet'}</small></span></article>
      </section>

      <section className="ks-cd-analytics-grid">
        <article className="ks-cd-panel">
          <div className="ks-cd-panel-heading"><div><span className="ks-cd-eyebrow">MONTH BY MONTH</span><h2>Spending trend</h2></div></div>
          <div className="ks-cd-chart-wrap ks-cd-chart-wrap--large">
            {orders.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 12, right: 12, left: -10, bottom: 0 }}>
                  <defs><linearGradient id="spendingAnalyticsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.22} /><stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.01} /></linearGradient></defs>
                  <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 5" vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: 'var(--color-chart-axis)', fontSize: 12 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} tickFormatter={(value) => `₹${value}`} />
                  <Tooltip contentStyle={{ background: 'var(--color-elevated)', border: '1px solid var(--color-border)', borderRadius: 10, color: 'var(--color-text-primary)' }} formatter={(value) => [currency(value), 'Spending']} />
                  <Area type="monotone" dataKey="spending" stroke="var(--color-primary)" strokeWidth={2.5} fill="url(#spendingAnalyticsFill)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : <div className="ks-cd-chart-empty"><BarChart3 size={28} /><span>Your chart will populate when your account has order records.</span></div>}
          </div>
          <p className="ks-cd-footnote">Each bar is derived from the order date and total saved in your browser. Months without orders are shown as zero.</p>
        </article>
        <article className="ks-cd-panel">
          <div className="ks-cd-panel-heading"><div><span className="ks-cd-eyebrow">PRODUCT MIX</span><h2>Categories purchased</h2></div></div>
          <div className="ks-cd-chart-wrap ks-cd-chart-wrap--donut">
            {categories.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categories} dataKey="quantity" nameKey="category" innerRadius={58} outerRadius={88} paddingAngle={3}>
                    {categories.map((entry, index) => <Cell key={entry.category} fill={categoryColors[index % categoryColors.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--color-elevated)', border: '1px solid var(--color-border)', borderRadius: 10, color: 'var(--color-text-primary)' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="ks-cd-chart-empty"><ShoppingBag size={26} /><span>Category breakdown appears after your first purchase.</span></div>}
          </div>
          {categories.length > 0 && <div className="ks-cd-legend">{categories.slice(0, 5).map((entry, index) => <span key={entry.category}><i style={{ backgroundColor: categoryColors[index % categoryColors.length] }} />{entry.category}<strong>{entry.quantity}</strong></span>)}</div>}
        </article>
      </section>

      <section className="ks-cd-panel">
        <div className="ks-cd-panel-heading"><div><span className="ks-cd-eyebrow">PURCHASE HISTORY</span><h2>Recent orders</h2></div><Link to="/customer-dashboard/orders" className="ks-cd-text-link">Order history <ArrowUpRight size={15} /></Link></div>
        {orders.length ? <div className="ks-cd-table-scroll"><table className="ks-cd-table"><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Amount</th><th>Status</th></tr></thead><tbody>{orders.slice(0, 8).map((order) => <tr key={order.id}><td><strong className="ks-cd-order-id">{order.id}</strong></td><td>{order.date ? new Date(order.date).toLocaleDateString('en-IN') : '—'}</td><td>{order.items.length} product{order.items.length === 1 ? '' : 's'}</td><td><strong>{currency(order.total)}</strong></td><td><span className={`ks-cd-status ks-cd-status--${['delivered', 'cancelled'].includes(order.status) ? order.status : 'processing'}`}>{order.status.replace(/_/g, ' ')}</span></td></tr>)}</tbody></table></div> : <div className="ks-cd-empty-inline"><ShoppingBag size={21} /> No purchases are available for this account yet.</div>}
      </section>
    </div>
  );
}
