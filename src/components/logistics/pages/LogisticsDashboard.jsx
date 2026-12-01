import { useState, useMemo, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useLogistics } from '../../../context/LogisticsContext';
import { motion } from 'framer-motion';
import {
  Package,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Users,
  Clock,
  TrendingUp,
  MapPin,
  DollarSign,
  Activity,
  RotateCcw,
  XCircle,
  Brain,
  Zap,
  TrendingDown,
  Shield,
  BarChart3,
  Route,
  Fuel,
  Layers,
  Download,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import AIInsightCard from '../../ai/AIInsightCard';
import DemandForecastChart from '../../ai/DemandForecastChart';
import StockAlertCard from '../../ai/StockAlertCard';
import ForecastFilters from '../../ai/ForecastFilters';
import PriceTrendChart from '../../ai/PriceTrendChart';
import { generatePriceTrendAnalysis } from '../../../utils/demandForecast';
import './LogisticsDashboard.css';

const STATUS_COLORS = {
  order_placed: '#6B7280',
  order_confirmed: '#3B82F6',
  assigned: '#3B82F6',
  picked_up: '#8B5CF6',
  in_transit: '#06B6D4',
  out_for_delivery: '#F97316',
  attempted: '#F97316',
  delivered: '#10B981',
  cancelled: '#EF4444',
  returned: '#6366F1',
  failed: '#DC2626',
};

const STATUS_LABELS = {
  order_placed: 'Order Placed',
  order_confirmed: 'Order Confirmed',
  assigned: 'Assigned',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery',
  attempted: 'Delivery Attempted',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
  failed: 'Failed',
};

const STATUS_ICONS = {
  order_placed: <Clock size={20} />,
  order_confirmed: <CheckCircle2 size={20} />,
  assigned: <Package size={20} />,
  picked_up: <Truck size={20} />,
  in_transit: <MapPin size={20} />,
  out_for_delivery: <Activity size={20} />,
  attempted: <AlertTriangle size={20} />,
  delivered: <CheckCircle2 size={20} />,
  cancelled: <AlertTriangle size={20} />,
  returned: <RotateCcw size={20} />,
  failed: <XCircle size={20} />,
};

const logisticsTabs = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'demand', label: 'Demand Forecast', icon: TrendingUp },
  { id: 'price', label: 'Price Trends', icon: DollarSign },
  { id: 'capacity', label: 'Partner Capacity', icon: Users },
  { id: 'routes', label: 'Route Optimization', icon: Route },
  { id: 'cost', label: 'Cost Analysis', icon: Fuel },
  { id: 'ai-insights', label: 'AI Insights', icon: Brain },
];

function StatCard({ title, value, change, icon: Icon, color, trend = 'up' }) {
  return (
    <div className="logistics-dashboard__stat-card">
      <div className="logistics-dashboard__stat-header">
        <div className="logistics-dashboard__stat-icon" style={{ background: `${color}15`, color }}>
          <Icon size={24} />
        </div>
        {Number.isFinite(change) && (
          <div className="logistics-dashboard__stat-trend" style={{ color: trend === 'up' ? 'var(--color-success)' : 'var(--color-error)' }}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
          </div>
        )}
      </div>
      <div className="logistics-dashboard__stat-value">{value}</div>
      <div className="logistics-dashboard__stat-title">{title}</div>
    </div>
  );
}

function StatusDistributionChart({ shipments }) {
  const statusData = useMemo(() => {
    const counts = {};
    Object.keys(STATUS_LABELS).forEach(key => {
      counts[key] = shipments.filter(s => s.status === key).length;
    });
    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .map(([status, count]) => ({
        name: STATUS_LABELS[status],
        value: count,
        color: STATUS_COLORS[status],
      }));
  }, [shipments]);

  if (statusData.length === 0) {
    return (
      <div className="logistics-dashboard__chart-empty">
        <Package size={48} />
        <p>No shipment data available</p>
      </div>
    );
  }

  return (
    <div className="logistics-dashboard__chart-container">
      <h3 className="logistics-dashboard__chart-title">Shipment Status Distribution</h3>
      <div className="logistics-dashboard__chart-wrapper">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={statusData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              nameKey="name"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              labelLine={false}
            >
              {statusData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [value, name]}
              contentStyle={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
              }}
            />
            <Legend
              layout="vertical"
              align="right"
              verticalAlign="middle"
              iconType="circle"
              iconSize={10}
              formatter={name => name}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function DailyShipmentsChart({ shipments }) {
  const dailyData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    const createdCounts = {};
    const deliveredCounts = {};

    last7Days.forEach(day => {
      createdCounts[day] = 0;
      deliveredCounts[day] = 0;
    });

    shipments.forEach(shipment => {
      const createdDate = new Date(shipment.createdAt).toISOString().split('T')[0];
      if (createdCounts.hasOwnProperty(createdDate)) {
        createdCounts[createdDate]++;
      }
      if (shipment.status === 'delivered' || shipment.status === 'completed') {
        const deliveredDate = new Date(shipment.deliveredAt || shipment.updatedAt).toISOString().split('T')[0];
        if (deliveredCounts.hasOwnProperty(deliveredDate)) {
          deliveredCounts[deliveredDate]++;
        }
      }
    });

    return last7Days.map(day => ({
      day: new Date(day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
      created: createdCounts[day] || 0,
      delivered: deliveredCounts[day] || 0,
    }));
  }, [shipments]);

  return (
    <div className="logistics-dashboard__chart-container">
      <h3 className="logistics-dashboard__chart-title">Daily Shipments (Last 7 Days)</h3>
      <div className="logistics-dashboard__chart-wrapper">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={dailyData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis
              type="number"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              dataKey="day"
              type="category"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={100}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
              }}
              formatter={(value, name) => [value, name === 'created' ? 'Created' : 'Delivered']}
            />
            <Legend
              layout="horizontal"
              align="center"
              verticalAlign="top"
              iconType="circle"
              iconSize={10}
            />
            <Bar dataKey="created" name="Created" fill="var(--color-primary)" radius={[0, 4, 4, 0]} />
            <Bar dataKey="delivered" name="Delivered" fill="var(--color-success)" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function DeliveryPerformanceChart({ shipments }) {
  const performanceData = useMemo(() => {
    const deliveredShipments = shipments.filter(s => s.status === 'delivered' || s.status === 'completed');
    const onTime = deliveredShipments.filter(s => {
      if (!s.estimatedDeliveryDate || !s.actualDeliveryDate) return false;
      return new Date(s.actualDeliveryDate) <= new Date(s.estimatedDeliveryDate);
    }).length;
    const late = deliveredShipments.length - onTime;
    const pending = shipments.filter(s => ['assigned', 'picked_up', 'in_transit', 'out_for_delivery'].includes(s.status)).length;
    const overdue = shipments.filter(s => {
      if (!s.estimatedDeliveryDate) return false;
      if (['delivered', 'completed', 'cancelled', 'returned'].includes(s.status)) return false;
      return new Date(s.estimatedDeliveryDate) < new Date();
    }).length;

    return [
      { name: 'On Time', value: onTime, color: 'var(--color-success)' },
      { name: 'Late', value: late, color: 'var(--color-error)' },
      { name: 'In Transit', value: pending, color: 'var(--color-info)' },
      { name: 'Overdue', value: overdue, color: 'var(--color-warning)' },
    ].filter(d => d.value > 0);
  }, [shipments]);

  if (performanceData.length === 0) {
    return (
      <div className="logistics-dashboard__chart-empty">
        <TrendingUp size={48} />
        <p>No delivery performance data</p>
      </div>
    );
  }

  return (
    <div className="logistics-dashboard__chart-container">
      <h3 className="logistics-dashboard__chart-title">Delivery Performance</h3>
      <div className="logistics-dashboard__chart-wrapper">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={performanceData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              nameKey="name"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              labelLine={false}
            >
              {performanceData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [value, name]}
              contentStyle={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
              }}
            />
            <Legend
              layout="vertical"
              align="right"
              verticalAlign="middle"
              iconType="circle"
              iconSize={10}
              formatter={name => name}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function PartnerPerformanceChart({ partners }) {
  const topPartners = useMemo(() => {
    return partners
      .filter(p => p.isActive)
      .sort((a, b) => b.totalDeliveries - a.totalDeliveries)
      .slice(0, 5)
      .map(p => ({
        name: p.name.length > 15 ? p.name.substring(0, 15) + '...' : p.name,
        deliveries: p.totalDeliveries,
        rating: p.rating,
        earnings: p.totalEarnings,
      }));
  }, [partners]);

  if (topPartners.length === 0) {
    return (
      <div className="logistics-dashboard__chart-empty">
        <Users size={48} />
        <p>No delivery partners available</p>
      </div>
    );
  }

  return (
    <div className="logistics-dashboard__chart-container">
      <h3 className="logistics-dashboard__chart-title">Top Delivery Partners</h3>
      <div className="logistics-dashboard__chart-wrapper">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={topPartners} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
            <XAxis
              type="number"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              dataKey="name"
              type="category"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={120}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
              }}
              formatter={(value, name) => {
                if (name === 'deliveries') return [value, 'Deliveries'];
                if (name === 'rating') return [value, 'Rating'];
                return [value, name];
              }}
            />
            <Legend
              layout="horizontal"
              align="center"
              verticalAlign="top"
              iconType="circle"
              iconSize={10}
            />
            <Bar dataKey="deliveries" name="Deliveries" fill="var(--color-primary)" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function RecentShipments({ shipments }) {
  const recent = useMemo(() => {
    return shipments
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);
  }, [shipments]);

  if (recent.length === 0) {
    return (
      <div className="logistics-dashboard__empty-state">
        <Package size={48} />
        <h3>No shipments yet</h3>
        <p>Shipments will appear here once orders are placed</p>
      </div>
    );
  }

  return (
    <div className="logistics-dashboard__recent-shipments">
      <h3 className="logistics-dashboard__section-title">Recent Shipments</h3>
      <div className="logistics-dashboard__shipments-list">
        {recent.map(shipment => (
          <div key={shipment.id} className="logistics-dashboard__shipment-item">
            <div className="logistics-dashboard__shipment-info">
              <div className="logistics-dashboard__shipment-id">{shipment.trackingNumber}</div>
              <div className="logistics-dashboard__shipment-order">Order: {shipment.orderId}</div>
            </div>
            <div className="logistics-dashboard__shipment-status">
              <span
                className="logistics-dashboard__status-badge"
                style={{ background: `${STATUS_COLORS[shipment.status]}15`, color: STATUS_COLORS[shipment.status] }}
              >
                {STATUS_LABELS[shipment.status]}
              </span>
            </div>
            <div className="logistics-dashboard__shipment-date">
              {new Date(shipment.createdAt).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// AI Demo Data Generators
const generateLogisticsAIInsights = () => [
  {
    id: 'log-ai-1',
    type: 'demand',
    severity: 'high',
    title: 'Delivery Demand Surge Predicted',
    description: 'Festival season expected to increase delivery volume 35-50% in next 3 weeks. 15 additional partners recommended.',
    actionLabel: 'View Forecast',
    actionHref: '/admin/logistics/ai-insights?tab=demand',
    metric: '+42%',
    metricLabel: 'Volume Increase',
    confidence: 84,
  },
  {
    id: 'log-ai-2',
    type: 'stock',
    severity: 'critical',
    title: 'Partner Capacity Shortage',
    description: '3 key delivery partners operating at 95%+ capacity. Onboarding 5 new partners recommended within 2 weeks.',
    actionLabel: 'View Partners',
    actionHref: '/admin/logistics/ai-insights?tab=capacity',
    metric: '3 Partners',
    metricLabel: 'At Capacity',
    confidence: 91,
  },
  {
    id: 'log-ai-3',
    type: 'price',
    severity: 'medium',
    title: 'Fuel Price Optimization Window',
    description: 'Regional fuel prices trending 8% below quarterly average. Good time to negotiate bulk fuel contracts.',
    actionLabel: 'View Trends',
    actionHref: '/admin/logistics/ai-insights?tab=cost',
    metric: '-8%',
    metricLabel: 'Below Average',
    confidence: 76,
  },
  {
    id: 'log-ai-4',
    type: 'recommendation',
    severity: 'low',
    title: 'Route Optimization: North-South Corridor',
    description: 'AI suggests consolidating 12 routes into 8 hub-and-spoke routes, saving 18% fuel and 22% time.',
    actionLabel: 'View Routes',
    actionHref: '/admin/logistics/ai-insights?tab=routes',
    metric: '18%',
    metricLabel: 'Fuel Savings',
    confidence: 88,
  },
];

const generateLogisticsDemandData = () => ({
  productId: 'delivery-volume',
  productName: 'Daily Delivery Volume',
  historicalData: [
    { month: 'Jun', actual: 450, predicted: null },
    { month: 'Jul', actual: 520, predicted: null },
    { month: 'Aug', actual: 480, predicted: null },
    { month: 'Sep', actual: 610, predicted: null },
    { month: 'Oct', actual: 780, predicted: null },
    { month: 'Nov', actual: 890, predicted: null },
    { month: 'Dec', actual: null, predicted: 1150, lower: 1050, upper: 1250 },
    { month: 'Jan', actual: null, predicted: 980, lower: 880, upper: 1080 },
    { month: 'Feb', actual: null, predicted: 750, lower: 650, upper: 850 },
    { month: 'Mar', actual: null, predicted: 620, lower: 520, upper: 720 },
    { month: 'Apr', actual: null, predicted: 580, lower: 480, upper: 680 },
    { month: 'May', actual: null, predicted: 520, lower: 420, upper: 620 },
  ],
  forecastSummary: {
    nextMonthDemand: 1150,
    trend: 'rising',
    trendPercent: 29.2,
    peakMonth: 'Dec',
    peakDemand: 1150,
    confidence: 84,
    seasonality: 'Festival season + harvest transport',
  },
});

const generateLogisticsStockAlerts = () => [
  { id: 'ls1', productName: 'North Zone - Partner A', currentStock: 8, unit: 'drivers', reorderPoint: 15, avgDailyDemand: 2, daysUntilStockout: 4, expiryDate: null, status: 'critical', wasteRisk: 'high', farmerName: 'Capacity' },
  { id: 'ls2', productName: 'South Zone - Partner B', currentStock: 12, unit: 'drivers', reorderPoint: 20, avgDailyDemand: 3, daysUntilStockout: 4, expiryDate: null, status: 'critical', wasteRisk: 'high', farmerName: 'Capacity' },
  { id: 'ls3', productName: 'East Zone - Partner C', currentStock: 15, unit: 'drivers', reorderPoint: 18, avgDailyDemand: 2, daysUntilStockout: 7, expiryDate: null, status: 'low', wasteRisk: 'medium', farmerName: 'Capacity' },
];

function LogisticsDashboard() {
  const { shipments, deliveryPartners, notifications, markNotificationRead, getAnalytics } = useLogistics();
  const stats = getAnalytics();
  const [activeTab, setActiveTab] = useState('overview');

  const totalShipments = stats.total;
  const activeShipments = stats.inTransit;
  const completedShipments = stats.delivered;
  const pendingAssignments = stats.pending;
  const activePartners = deliveryPartners.filter(p => p.isActive).length;

  const logisticsAIInsights = useMemo(() => generateLogisticsAIInsights(), []);
  const logisticsDemandData = useMemo(() => generateLogisticsDemandData(), []);
  const logisticsStockAlerts = useMemo(() => {
    const alerts = generateLogisticsStockAlerts();
    return alerts.map(alert => ({
      ...alert,
      product: {
        name: alert.productName,
        variety: 'Partner Capacity',
        category: 'Logistics',
        farmerName: alert.farmerName,
        unit: alert.unit,
        image: null,
      },
    }));
  }, []);

  const [priceTrends, setPriceTrends] = useState(null);
  const [isLoadingPrice, setIsLoadingPrice] = useState(false);
  const [timeRange, setTimeRange] = useState('6m');
  const [season, setSeason] = useState('all');
  const [category, setCategory] = useState('all');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const loadPriceTrends = useCallback(async () => {
    setIsLoadingPrice(true);
    try {
      // Mock logistics-related products for price trend analysis (fuel, vehicle maintenance, etc.)
      const logisticsProducts = [
        { id: 'fuel-diesel', name: 'Diesel Fuel', variety: 'Standard', category: 'Fuel', basePrice: 92, unit: 'liter', currentStock: 50000, reorderPoint: 10000, maxStock: 100000 },
        { id: 'fuel-petrol', name: 'Petrol', variety: 'Premium', category: 'Fuel', basePrice: 100, unit: 'liter', currentStock: 30000, reorderPoint: 5000, maxStock: 80000 },
        { id: 'maintenance-tyres', name: 'Vehicle Tyres', variety: 'All-Season', category: 'Maintenance', basePrice: 8500, unit: 'set', currentStock: 200, reorderPoint: 50, maxStock: 500 },
        { id: 'maintenance-oil', name: 'Engine Oil', variety: 'Synthetic 5W-30', category: 'Maintenance', basePrice: 450, unit: 'liter', currentStock: 1000, reorderPoint: 200, maxStock: 3000 },
        { id: 'toll-charges', name: 'Highway Tolls', variety: 'National Average', category: 'Operations', basePrice: 125, unit: 'trip', currentStock: 10000, reorderPoint: 1000, maxStock: 50000 },
        { id: 'warehouse-rent', name: 'Warehouse Rent', variety: 'Metro City', category: 'Operations', basePrice: 25, unit: 'sqft/month', currentStock: 50000, reorderPoint: 10000, maxStock: 100000 },
      ];
      const priceData = generatePriceTrendAnalysis(logisticsProducts, { timeRange, season, category });
      setPriceTrends(priceData);
    } catch (error) {
      console.error('Error loading logistics price trends:', error);
    } finally {
      setIsLoadingPrice(false);
    }
  }, [timeRange, season, category]);

  useEffect(() => {
    loadPriceTrends();
  }, [loadPriceTrends]);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <>
            <div className="logistics-dashboard__stats-grid">
              <StatCard
                title="Total Shipments"
                value={totalShipments}
                icon={Package}
                color="var(--color-primary)"
              />
              <StatCard
                title="Active Deliveries"
                value={activeShipments}
                icon={Truck}
                color="var(--color-info)"
              />
              <StatCard
                title="Completed"
                value={completedShipments}
                icon={CheckCircle2}
                color="var(--color-success)"
              />
              <StatCard
                title="Pending Assignment"
                value={pendingAssignments}
                icon={Clock}
                color="var(--color-warning)"
              />
              <StatCard
                title="Active Partners"
                value={activePartners}
                icon={Users}
                color="var(--color-secondary)"
              />
              <StatCard
                title="Delayed Shipments"
                value={stats.delayed}
                icon={AlertTriangle}
                color="var(--color-warning)"
              />
              <StatCard
                title="Estimated Shipping Revenue"
                value={`₹${Number(stats.totalRevenue || 0).toLocaleString('en-IN')}`}
                icon={DollarSign}
                color="var(--color-success)"
              />
              <StatCard
                title="Avg Delivery Time"
                value={`${stats.avgDeliveryTime} hrs`}
                icon={Clock}
                color="var(--color-purple)"
              />
            </div>

            <div className="logistics-dashboard__charts-grid">
              <div className="logistics-dashboard__chart-row">
                <StatusDistributionChart shipments={shipments} />
                <DailyShipmentsChart shipments={shipments} />
              </div>
              <div className="logistics-dashboard__chart-row">
                <DeliveryPerformanceChart shipments={shipments} />
                <PartnerPerformanceChart partners={deliveryPartners} />
              </div>
            </div>

            <section className="logistics-dashboard__delivery-alerts" aria-label="Delivery alerts">
              <div className="logistics-dashboard__delivery-alerts-heading">
                <div>
                  <h3>Delivery alerts</h3>
                  <p>Counts derived from the current demo shipment records.</p>
                </div>
                <Link to="/admin/logistics/notifications">View notifications</Link>
              </div>
              <div className="logistics-dashboard__delivery-alerts-grid">
                <Link to="/admin/logistics/pending">
                  <span>Pending dispatch</span>
                  <strong>{stats.pending}</strong>
                </Link>
                <Link to="/admin/logistics/active">
                  <span>Out for delivery</span>
                  <strong>{shipments.filter((shipment) => shipment.status === 'out_for_delivery').length}</strong>
                </Link>
                <Link to="/admin/logistics/active">
                  <span>Delayed shipments</span>
                  <strong>{stats.delayed}</strong>
                </Link>
              </div>
              {notifications.filter((notification) => !notification.archived).slice(0, 3).map((notification) => (
                <div className="logistics-dashboard__delivery-alert" key={notification.id}>
                  <span className={!notification.read ? 'is-unread' : ''} aria-hidden="true" />
                  <p>{notification.message || notification.title}</p>
                  {!notification.read && (
                    <button type="button" onClick={() => markNotificationRead(notification.id)}>Mark read</button>
                  )}
                </div>
              ))}
            </section>

            <div className="logistics-dashboard__quick-actions">
              <div>
                <h3>Quick actions</h3>
                <p>Manage the current shipment queue and planning tools.</p>
              </div>
              <Link to="/admin/logistics/dispatch">Dispatch orders</Link>
              <Link to="/admin/logistics/shipments">View shipments</Link>
              <Link to="/admin/logistics/routes">Plan a route</Link>
              <Link to="/admin/logistics/shipping-calculator">Estimate shipping cost</Link>
            </div>

            <div className="logistics-dashboard__bottom-section">
              <RecentShipments shipments={shipments} />
            </div>
          </>
        );
      case 'demand':
        return (
          <div className="logistics-dashboard__tab-content">
            <DemandForecastChart
              data={logisticsDemandData}
              timeRange="6m"
              showConfidenceInterval={true}
              height={400}
            />
          </div>
        );
      case 'price':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="logistics-dashboard__tab-content"
          >
            <div className="logistics-dashboard__price-page">
              <div className="logistics-dashboard__page-header">
                <div>
                  <h2>Logistics Price Trend Analysis</h2>
                  <p>Fuel, maintenance, and operational cost forecasts for logistics optimization</p>
                </div>
                <div className="logistics-dashboard__page-actions">
                  <button className="logistics-dashboard__btn logistics-dashboard__btn--secondary" onClick={loadPriceTrends}>
                    <RotateCcw size={16} /> Refresh
                  </button>
                  <button className="logistics-dashboard__btn logistics-dashboard__btn--primary">
                    <Download size={16} /> Export Report
                  </button>
                </div>
              </div>

              <ForecastFilters
                timeRange={timeRange}
                onTimeRangeChange={setTimeRange}
                season={season}
                onSeasonChange={setSeason}
                category={category}
                onCategoryChange={setCategory}
                showAdvanced={showAdvanced}
                onAdvancedToggle={() => setShowAdvanced(!showAdvanced)}
                forecastType="price"
              />

              <div className="logistics-dashboard__charts-container">
                {isLoadingPrice ? (
                  <div className="logistics-dashboard__loading">
                    <RotateCcw className="logistics-dashboard__loading-spin" size={48} />
                    <p>Generating logistics price trends...</p>
                  </div>
                ) : priceTrends && priceTrends.products && priceTrends.products.length > 0 ? (
                  <>
                    {priceTrends.products.map((productTrend) => (
                      <PriceTrendChart
                        key={`price-chart-${productTrend.productId}`}
                        historicalData={productTrend.historicalPrices.map(h => ({
                          monthName: h.month,
                          avgPrice: h.price,
                          minPrice: h.price * 0.95,
                          maxPrice: h.price * 1.05,
                        }))}
                        forecastData={productTrend.forecast.map(f => ({
                          monthName: f.month,
                          predictedPrice: f.predictedPrice,
                          lowerBound: f.lowerBound,
                          upperBound: f.upperBound,
                          confidence: f.confidence,
                          trend: f.trend,
                          changePct: f.changePct,
                        }))}
                        productName={productTrend.productName}
                        unit={productTrend.unit}
                        currency="₹"
                        height={400}
                        showConfidenceInterval={true}
                        showCurrentPriceLine={true}
                        currentPrice={productTrend.currentPrice}
                      />
                    ))}
                  </>
                ) : (
                  <p>No sample price trend data matches these filters.</p>
                )}

                {priceTrends && priceTrends.alerts && priceTrends.alerts.length > 0 && (
                  <div className="logistics-dashboard__price-alerts">
                    <h3>Logistics Price Alerts</h3>
                    <div className="logistics-dashboard__alerts-list">
                      {priceTrends.alerts.map((alert) => (
                        <div key={alert.id} className={`logistics-dashboard__alert-item logistics-dashboard__alert-item--${alert.severity}`}>
                          <span className="logistics-dashboard__alert-icon">{alert.icon}</span>
                          <div>
                            <strong>{alert.message}</strong>
                            <p>{alert.recommendation}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        );
      case 'capacity':
        return (
          <div className="logistics-dashboard__tab-content">
            <div className="logistics-dashboard__page-header">
              <div>
                <h2>Partner Capacity</h2>
                <p>Delivery partner capacity and utilization</p>
              </div>
            </div>
            <div className="logistics-dashboard__tab-placeholder">
              <Layers size={48} />
              <h3>Partner Capacity Analysis</h3>
              <p>Partner capacity, utilization rates, and onboarding recommendations.</p>
              <span className="logistics-dashboard__demo-badge">Simulated Demo Predictions</span>
            </div>
          </div>
        );
      case 'routes':
        return (
          <div className="logistics-dashboard__tab-content">
            <div className="logistics-dashboard__page-header">
              <div>
                <h2>Route Optimization</h2>
                <p>Plan and save illustrative routes between supported sample locations.</p>
              </div>
            </div>
            <div className="logistics-dashboard__tab-placeholder">
              <Route size={48} />
              <h3>Sample route planner</h3>
              <p>Distance and travel time are estimates. No live GPS or road-routing service is connected.</p>
              <Link className="logistics-dashboard__btn logistics-dashboard__btn--primary" to="/admin/logistics/routes">
                Open route management
              </Link>
            </div>
          </div>
        );
      case 'cost':
        return (
          <div className="logistics-dashboard__tab-content">
            <div className="logistics-dashboard__page-header">
              <div>
                <h2>Cost Analysis</h2>
                <p>Transparent shipping-cost estimates calculated from local demo rates.</p>
              </div>
            </div>
            <div className="logistics-dashboard__tab-placeholder">
              <Fuel size={48} />
              <h3>Shipping cost calculator</h3>
              <p>Enter route distance, package weight, and delivery type to see a sample cost breakdown.</p>
              <Link className="logistics-dashboard__btn logistics-dashboard__btn--primary" to="/admin/logistics/shipping-calculator">
                Open calculator
              </Link>
            </div>
          </div>
        );
      case 'ai-insights':
        return (
          <div className="logistics-dashboard__tab-content">
            <div className="logistics-dashboard__page-header">
              <div>
                <h2>AI Insights</h2>
                <p>Comprehensive AI-powered logistics insights</p>
              </div>
            </div>
            <motion.div className="logistics-dashboard__ai-section" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              {/* AI Insight Cards Row */}
              <div className="logistics-dashboard__ai-cards">
                {logisticsAIInsights.map((insight) => (
                  <AIInsightCard
                    key={insight.id}
                    insight={insight}
                    compact={false}
                    onActionClick={() => window.location.href = insight.actionHref}
                  />
                ))}
              </div>

              {/* Delivery Demand Forecast & Partner Capacity Alerts Row */}
              <div className="logistics-dashboard__ai-charts">
                <div className="logistics-dashboard__ai-chart-card">
                  <DemandForecastChart
                    data={logisticsDemandData}
                    timeRange="6m"
                    showConfidenceInterval={true}
                    height={350}
                  />
                </div>
                <div className="logistics-dashboard__ai-alerts-card">
                  <div className="logistics-dashboard__ai-alerts-header">
                    <h4>Critical Partner Capacity Alerts</h4>
                    <span className="logistics-dashboard__demo-badge">Simulated</span>
                  </div>
                  <div className="logistics-dashboard__ai-alerts-list">
                    {logisticsStockAlerts.map((alert) => (
                      <StockAlertCard
                        key={alert.id}
                        alert={alert}
                        variant="default"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="logistics-dashboard" role="main">
      <div className="logistics-dashboard__header">
        <h1 className="logistics-dashboard__title">Smart Logistics &amp; Delivery Management</h1>
        <p className="logistics-dashboard__subtitle">
          Demo shipment records and locally calculated delivery insights. No live GPS or carrier data.
        </p>
      </div>

      <div className="logistics-dashboard__tabs" role="tablist" aria-label="Logistics dashboard tabs">
        {logisticsTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              aria-controls={`logistics-tabpanel-${tab.id}`}
              id={`logistics-tab-${tab.id}`}
              className={`logistics-dashboard__tab ${isActive ? 'logistics-dashboard__tab--active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="logistics-dashboard__tab-panels" role="tabpanel" id={`logistics-tabpanel-${activeTab}`} aria-labelledby={`logistics-tab-${activeTab}`}>
        {renderTabContent()}
      </div>
    </div>
  );
}

export default LogisticsDashboard;