import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, TrendingUp } from 'lucide-react';
import { getProductPerformance, getSalesSeries, exportFarmerSalesCsv } from '../../utils/farmerDashboardData';

const RANGE_LABELS = {
  weekly: 'Weekly',
  monthly: 'Monthly',
  yearly: 'Yearly',
};

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`;
}

function SalesChart({ orders = [], range = 'monthly', onRangeChange, farmerName = 'farmer' }) {
  const sales = getSalesSeries(orders, range);
  const performance = getProductPerformance(orders).slice(0, 6);
  const hasSales = orders.some((order) => String(order.status || '').toLowerCase() !== 'cancelled' && order.amount > 0);

  return (
    <div className="ks-fd-stack">
      <section className="ks-fd-panel">
        <div className="ks-fd-panel__header">
          <div>
            <h3><TrendingUp size={19} aria-hidden="true" /> Sales analytics</h3>
            <p className="ks-fd-muted">Calculated from your marketplace orders. Demo data only.</p>
          </div>
          <div className="ks-fd-chart-actions">
            <label className="ks-fd-sr-only" htmlFor="farmer-sales-range">Sales range</label>
            <select
              id="farmer-sales-range"
              className="ks-fd-select"
              value={range}
              onChange={(event) => onRangeChange?.(event.target.value)}
            >
              {Object.entries(RANGE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <button
              type="button"
              className="ks-fd-button ks-fd-button--secondary"
              onClick={() => exportFarmerSalesCsv(orders, farmerName)}
            >
              <Download size={15} aria-hidden="true" /> Export CSV
            </button>
          </div>
        </div>

        {!hasSales ? (
          <div className="ks-fd-chart-empty">
            <TrendingUp size={26} aria-hidden="true" />
            <strong>No sales data for this farmer yet</strong>
            <span>Completed marketplace orders will appear here automatically.</span>
          </div>
        ) : (
          <>
            <div className="ks-fd-chart-box">
              <h4>{RANGE_LABELS[range]} sales trend</h4>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sales} margin={{ top: 8, right: 12, bottom: 4, left: 2 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E4E8E1" />
                  <XAxis dataKey="label" stroke="#68766C" fontSize={12} />
                  <YAxis tickFormatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`} stroke="#68766C" fontSize={11} width={66} />
                  <Tooltip formatter={(value) => [formatCurrency(value), 'Sales']} />
                  <Line type="monotone" dataKey="sales" name="Sales" stroke="#087A50" strokeWidth={3} dot={{ r: 4, fill: '#087A50' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="ks-fd-chart-box ks-fd-chart-box--product">
              <h4>Product performance <span>Quantity sold</span></h4>
              {performance.length === 0 ? (
                <p className="ks-fd-muted">No product sales recorded yet.</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={performance} margin={{ top: 8, right: 8, bottom: 2, left: 2 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4E8E1" />
                    <XAxis dataKey="name" stroke="#68766C" fontSize={11} interval={0} angle={-12} textAnchor="end" height={56} />
                    <YAxis stroke="#68766C" fontSize={11} />
                    <Tooltip formatter={(value, key) => [key === 'sales' ? formatCurrency(value) : value, key === 'sales' ? 'Sales' : 'Quantity']} />
                    <Bar dataKey="quantity" name="Quantity" fill="#33A477" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default SalesChart;
