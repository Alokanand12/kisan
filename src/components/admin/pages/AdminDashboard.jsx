import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  UserCheck,
  Package,
  ShoppingCart,
  TrendingUp,
  DollarSign,
  Star,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Brain,
  TrendingDown,
  Zap,
  Calendar,
  Leaf,
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useAuth } from '../../../context/AuthContext';
import { useProducts } from '../../../context/ProductContext';
import { useCart } from '../../../context/CartContext';
import AdminStatCard from '../AdminStatCard';
import AdminTable from '../AdminTable';
import AIInsightCard from '../../ai/AIInsightCard';
import DemandForecastChart from '../../ai/DemandForecastChart';
import StockAlertCard from '../../ai/StockAlertCard';
import ForecastFilters from '../../ai/ForecastFilters';
import './AdminDashboard.css';

// Chart colors matching design system
const CHART_COLORS = {
  primary: '#123d2b',
  secondary: '#2d7d4e',
  accent: '#4ade80',
  light: '#dcfce7',
  warning: '#f59e0b',
  error: '#dc2626',
  info: '#3b82f6',
};

const COLORS_ARRAY = [
  CHART_COLORS.primary,
  CHART_COLORS.secondary,
  CHART_COLORS.accent,
  CHART_COLORS.warning,
  CHART_COLORS.info,
  CHART_COLORS.error,
];

// AI Demo Data
const generateAIInsights = () => [
  {
    id: 'ai-1',
    type: 'demand',
    severity: 'high',
    title: 'Diwali Demand Surge Predicted',
    description: 'Festival demand for sweets & dry fruits expected to increase 45-60% in next 3 weeks. 12 categories affected.',
    actionLabel: 'View Forecast',
    actionHref: '/admin/ai-insights?tab=demand',
    metric: '+52%',
    metricLabel: 'Demand Increase',
    confidence: 87,
  },
  {
    id: 'ai-2',
    type: 'stock',
    severity: 'critical',
    title: 'Critical Stock Alert - 8 Products',
    description: 'Onions, Tomatoes, Wheat Flour and 5 other staples below reorder point. Immediate restock recommended.',
    actionLabel: 'View Inventory',
    actionHref: '/admin/ai-insights?tab=stock',
    metric: '8 Items',
    metricLabel: 'Below Threshold',
    confidence: 94,
  },
  {
    id: 'ai-3',
    type: 'price',
    severity: 'medium',
    title: 'Price Drop Opportunity - Pulses',
    description: 'Chana and Toor dal prices trending 12% below 3-month average. Good procurement window for next 2 weeks.',
    actionLabel: 'View Trends',
    actionHref: '/admin/ai-insights?tab=price',
    metric: '-12%',
    metricLabel: 'Below Average',
    confidence: 78,
  },
  {
    id: 'ai-4',
    type: 'recommendation',
    severity: 'low',
    title: 'Cross-Sell: Spices with Vegetables',
    description: 'Customers buying onions & tomatoes 3.2x more likely to purchase turmeric & coriander. Bundle opportunity.',
    actionLabel: 'View Insights',
    actionHref: '/admin/ai-insights?tab=insights',
    metric: '3.2x',
    metricLabel: 'Cross-Sell Rate',
    confidence: 82,
  },
];

const generateDemandForecastData = () => ({
  productId: 'onions',
  productName: 'Onions (per kg)',
  historicalData: [
    { month: 'Jun', actual: 4500, predicted: null },
    { month: 'Jul', actual: 5200, predicted: null },
    { month: 'Aug', actual: 4800, predicted: null },
    { month: 'Sep', actual: 6100, predicted: null },
    { month: 'Oct', actual: 7800, predicted: null },
    { month: 'Nov', actual: 8900, predicted: null },
    { month: 'Dec', actual: null, predicted: 9500, lower: 8800, upper: 10200 },
    { month: 'Jan', actual: null, predicted: 8200, lower: 7500, upper: 8900 },
    { month: 'Feb', actual: null, predicted: 6800, lower: 6100, upper: 7500 },
    { month: 'Mar', actual: null, predicted: 5400, lower: 4800, upper: 6000 },
    { month: 'Apr', actual: null, predicted: 4900, lower: 4300, upper: 5500 },
    { month: 'May', actual: null, predicted: 4200, lower: 3600, upper: 4800 },
  ],
  forecastSummary: {
    nextMonthDemand: 9500,
    trend: 'rising',
    trendPercent: 6.7,
    peakMonth: 'Dec',
    peakDemand: 9500,
    confidence: 87,
    seasonality: 'Rabi season + festival demand',
  },
});

const generateStockAlerts = () => [
  { id: 's1', productName: 'Onions (per kg)', currentStock: 120, unit: 'kg', reorderPoint: 500, avgDailyDemand: 45, daysUntilStockout: 2, expiryDate: null, status: 'critical', wasteRisk: 'high', farmerName: 'Green Fields Farm' },
  { id: 's2', productName: 'Tomatoes (per kg)', currentStock: 85, unit: 'kg', reorderPoint: 300, avgDailyDemand: 38, daysUntilStockout: 2, expiryDate: '2026-12-05', status: 'critical', wasteRisk: 'high', farmerName: 'Red Valley Farms' },
  { id: 's3', productName: 'Wheat Flour (5kg)', currentStock: 45, unit: 'packs', reorderPoint: 200, avgDailyDemand: 12, daysUntilStockout: 3, expiryDate: null, status: 'critical', wasteRisk: 'low', farmerName: 'Golden Grain Co' },
  { id: 's4', productName: 'Alphonso Mangoes (1kg)', currentStock: 150, unit: 'kg', reorderPoint: 100, avgDailyDemand: 25, daysUntilStockout: 6, expiryDate: '2026-12-10', status: 'low', wasteRisk: 'medium', farmerName: 'Tropical Orchards' },
  { id: 's5', productName: 'A2 Gir Cow Milk (1L)', currentStock: 80, unit: 'liters', reorderPoint: 150, avgDailyDemand: 35, daysUntilStockout: 2, expiryDate: '2026-12-02', status: 'critical', wasteRisk: 'high', farmerName: 'Divine Dairy' },
];

function AdminDashboard() {
  const { user } = useAuth();
  const { products } = useProducts();
  const { items: cartItems } = useCart();

  const aiInsights = useMemo(() => generateAIInsights(), []);
  const demandForecastData = useMemo(() => generateDemandForecastData(), []);
  const stockAlerts = useMemo(() => generateStockAlerts(), []);

  // Generate mock data for demonstration
  const stats = useMemo(() => {
    const totalUsers = 1247;
    const totalFarmers = 342;
    const totalProducts = products.length || 320;
    const totalOrders = 892;
    const pendingVerifications = 23;
    const totalRevenue = 1245678;
    const avgRating = 4.3;

    return [
      {
        key: 'users',
        label: 'Total Users',
        value: totalUsers.toLocaleString(),
        icon: Users,
        iconBg: 'rgba(18, 61, 43, 0.1)',
        change: '+12.5%',
        changeType: 'positive',
        trend: [65, 72, 68, 85, 79, 92, 88, 105, 98, 112, 118, 124],
        description: 'vs last month',
      },
      {
        key: 'farmers',
        label: 'Active Farmers',
        value: totalFarmers.toLocaleString(),
        icon: UserCheck,
        iconBg: 'rgba(45, 125, 78, 0.1)',
        change: '+8.2%',
        changeType: 'positive',
        trend: [45, 52, 48, 61, 58, 72, 69, 81, 77, 89, 93, 98],
        description: 'vs last month',
      },
      {
        key: 'products',
        label: 'Products Listed',
        value: totalProducts.toLocaleString(),
        icon: Package,
        iconBg: 'rgba(74, 222, 128, 0.15)',
        change: '+15.3%',
        changeType: 'positive',
        trend: [120, 145, 138, 178, 165, 198, 189, 223, 212, 256, 278, 294],
        description: 'vs last month',
      },
      {
        key: 'orders',
        label: 'Total Orders',
        value: totalOrders.toLocaleString(),
        icon: ShoppingCart,
        iconBg: 'rgba(59, 130, 246, 0.1)',
        change: '+22.1%',
        changeType: 'positive',
        trend: [34, 41, 38, 52, 47, 63, 58, 71, 68, 82, 89, 94],
        description: 'vs last month',
      },
      {
        key: 'revenue',
        label: 'Total Revenue',
        value: `₹${(totalRevenue / 100000).toFixed(1)}L`,
        icon: DollarSign,
        iconBg: 'rgba(245, 158, 11, 0.1)',
        change: '+18.7%',
        changeType: 'positive',
        trend: [450000, 520000, 480000, 610000, 580000, 720000, 690000, 810000, 780000, 920000, 980000, 1045678],
        description: 'vs last month',
      },
      {
        key: 'rating',
        label: 'Avg Rating',
        value: avgRating.toFixed(1),
        icon: Star,
        iconBg: 'rgba(234, 179, 8, 0.1)',
        change: '+0.2',
        changeType: 'positive',
        trend: [3.8, 3.9, 3.85, 4.0, 3.95, 4.1, 4.05, 4.2, 4.15, 4.25, 4.28, 4.3],
        description: 'vs last month',
      },
    ];
  }, [products.length]);

  // Revenue chart data
  const revenueData = useMemo(() => [
    { month: 'Jan', revenue: 450000, orders: 34 },
    { month: 'Feb', revenue: 520000, orders: 41 },
    { month: 'Mar', revenue: 480000, orders: 38 },
    { month: 'Apr', revenue: 610000, orders: 52 },
    { month: 'May', revenue: 580000, orders: 47 },
    { month: 'Jun', revenue: 720000, orders: 63 },
    { month: 'Jul', revenue: 690000, orders: 58 },
    { month: 'Aug', revenue: 810000, orders: 71 },
    { month: 'Sep', revenue: 780000, orders: 68 },
    { month: 'Oct', revenue: 920000, orders: 82 },
    { month: 'Nov', revenue: 980000, orders: 89 },
    { month: 'Dec', revenue: 1045678, orders: 94 },
  ], []);

  // User growth data
  const userGrowthData = useMemo(() => [
    { month: 'Jan', users: 65, farmers: 45 },
    { month: 'Feb', users: 72, farmers: 52 },
    { month: 'Mar', users: 68, farmers: 48 },
    { month: 'Apr', users: 85, farmers: 61 },
    { month: 'May', users: 79, farmers: 58 },
    { month: 'Jun', users: 92, farmers: 72 },
    { month: 'Jul', users: 88, farmers: 69 },
    { month: 'Aug', users: 105, farmers: 81 },
    { month: 'Sep', users: 98, farmers: 77 },
    { month: 'Oct', users: 112, farmers: 89 },
    { month: 'Nov', users: 118, farmers: 93 },
    { month: 'Dec', users: 124, farmers: 98 },
  ], []);

  // Category distribution
  const categoryData = useMemo(() => [
    { name: 'Vegetables', value: 89, color: CHART_COLORS.primary },
    { name: 'Fruits', value: 67, color: CHART_COLORS.secondary },
    { name: 'Grains', value: 45, color: CHART_COLORS.accent },
    { name: 'Dairy', value: 34, color: CHART_COLORS.warning },
    { name: 'Spices', value: 28, color: CHART_COLORS.info },
    { name: 'Others', value: 57, color: CHART_COLORS.light },
  ], []);

  // Order status distribution
  const orderStatusData = useMemo(() => [
    { name: 'Delivered', value: 567, color: CHART_COLORS.primary },
    { name: 'In Transit', value: 123, color: CHART_COLORS.secondary },
    { name: 'Processing', value: 89, color: CHART_COLORS.accent },
    { name: 'Pending', value: 67, color: CHART_COLORS.warning },
    { name: 'Cancelled', value: 46, color: CHART_COLORS.error },
  ], []);

  // Recent activity
  const recentActivity = useMemo(() => [
    { id: 1, type: 'user_registered', title: 'New user registered', description: 'Rajesh Kumar joined as Farmer', time: '2 min ago', icon: UserCheck, color: CHART_COLORS.primary },
    { id: 2, type: 'order_placed', title: 'New order placed', description: 'Order #ORD-2024-001234 for ₹12,450', time: '5 min ago', icon: ShoppingCart, color: CHART_COLORS.info },
    { id: 3, type: 'product_added', title: 'Product added', description: 'Organic Tomatoes added by Green Fields Farm', time: '12 min ago', icon: Package, color: CHART_COLORS.secondary },
    { id: 4, type: 'farmer_verified', title: 'Farmer verified', description: 'Sunrise Organics verified successfully', time: '25 min ago', icon: CheckCircle, color: CHART_COLORS.accent },
    { id: 5, type: 'review_received', title: 'New review', description: '5-star review for Fresh Wheat Flour', time: '42 min ago', icon: Star, color: CHART_COLORS.warning },
    { id: 6, type: 'payment_received', title: 'Payment received', description: '₹45,670 from wholesale buyer', time: '1 hour ago', icon: DollarSign, color: CHART_COLORS.primary },
    { id: 7, type: 'order_cancelled', title: 'Order cancelled', description: 'Order #ORD-2024-001198 cancelled by customer', time: '2 hours ago', icon: XCircle, color: CHART_COLORS.error },
    { id: 8, type: 'farmer_pending', title: 'Verification pending', description: '3 new farmer applications awaiting review', time: '3 hours ago', icon: Clock, color: CHART_COLORS.warning },
  ], []);

  // Top performing products
  const topProducts = useMemo(() => [
    { id: 1, name: 'Organic Tomatoes (1kg)', farmer: 'Green Fields Farm', category: 'Vegetables', price: 80, orders: 234, revenue: 18720, rating: 4.8 },
    { id: 2, name: 'Fresh Wheat Flour (5kg)', farmer: 'Sunrise Organics', category: 'Grains', price: 180, orders: 189, revenue: 34020, rating: 4.7 },
    { id: 3, name: 'Alphonso Mangoes (1kg)', farmer: 'Tropical Orchards', category: 'Fruits', price: 320, orders: 156, revenue: 49920, rating: 4.9 },
    { id: 4, name: 'A2 Gir Cow Milk (1L)', farmer: 'Divine Dairy', category: 'Dairy', price: 95, orders: 134, revenue: 12730, rating: 4.6 },
    { id: 5, name: 'Organic Turmeric Powder (100g)', farmer: 'Spice Garden', category: 'Spices', price: 120, orders: 112, revenue: 13440, rating: 4.8 },
  ], []);

  const productColumns = useMemo(() => [
    { key: 'name', label: 'Product', render: (_, row) => (
      <div className="admin-dashboard__product-cell">
        <span className="admin-dashboard__product-name">{row.name}</span>
        <span className="admin-dashboard__product-farmer">{row.farmer}</span>
      </div>
    )},
    { key: 'category', label: 'Category' },
    { key: 'price', label: 'Price', align: 'right', render: (v) => `₹${v}` },
    { key: 'orders', label: 'Orders', align: 'center' },
    { key: 'revenue', label: 'Revenue', align: 'right', render: (v) => `₹${v.toLocaleString()}` },
    { key: 'rating', label: 'Rating', align: 'center', render: (v) => (
      <span className="admin-dashboard__rating">
        <Star size={14} fill="#fbbf24" className="admin-dashboard__star" />
        {v}
      </span>
    )},
  ], []);

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__header">
        <div>
          <h1 className="admin-dashboard__title">Dashboard</h1>
          <p className="admin-dashboard__subtitle">Welcome back, {user?.name || 'Admin'}. Here's what's happening with your marketplace.</p>
        </div>
        <div className="admin-dashboard__header-actions">
          <button className="admin-dashboard__btn admin-dashboard__btn--secondary">
            <Activity size={18} />
            <span>Refresh</span>
          </button>
          <button className="admin-dashboard__btn admin-dashboard__btn--primary">
            <ArrowUpRight size={18} />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="admin-dashboard__stats-grid">
        {stats.map((stat, index) => (
          <motion.div key={stat.key} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: index * 0.08 }}>
            <AdminStatCard
              label={stat.label}
              value={stat.value}
              icon={stat.icon}
              iconBg={stat.iconBg}
              change={stat.change}
              changeType={stat.changeType}
              trend={stat.trend}
              description={stat.description}
            />
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="admin-dashboard__charts-grid">
        {/* Revenue & Orders Chart */}
        <motion.div className="admin-dashboard__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.5 }}>
          <div className="admin-dashboard__chart-header">
            <h3>Revenue & Orders Trend</h3>
            <span className="admin-dashboard__chart-period">Last 12 months</span>
          </div>
          <div className="admin-dashboard__chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={revenueData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.info} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={CHART_COLORS.info} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  tickFormatter={(value) => value >= 1000 ? `₹${(value/1000).toFixed(0)}k` : value}
                  dx={-10}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                  formatter={(value, name) => [
                    name === 'revenue' ? `₹${value.toLocaleString()}` : value,
                    name === 'revenue' ? 'Revenue' : 'Orders',
                  ]}
                  labelFormatter={(month) => month}
                />
                <Legend
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                  iconSize={8}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke={CHART_COLORS.primary}
                  fillOpacity={1}
                  fill="url(#revenueGradient)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="orders"
                  name="Orders"
                  stroke={CHART_COLORS.info}
                  fillOpacity={1}
                  fill="url(#ordersGradient)"
                  strokeWidth={2}
                  yAxisId="right"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* User Growth Chart */}
        <motion.div className="admin-dashboard__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.6 }}>
          <div className="admin-dashboard__chart-header">
            <h3>User Growth</h3>
            <span className="admin-dashboard__chart-period">Last 12 months</span>
          </div>
          <div className="admin-dashboard__chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={userGrowthData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  dx={-10}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                  labelFormatter={(month) => month}
                />
                <Legend
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                  iconSize={8}
                />
                <Line
                  type="monotone"
                  dataKey="users"
                  name="Total Users"
                  stroke={CHART_COLORS.primary}
                  strokeWidth={2}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6, strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="farmers"
                  name="Farmers"
                  stroke={CHART_COLORS.secondary}
                  strokeWidth={2}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 6, strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Category Distribution */}
        <motion.div className="admin-dashboard__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.7 }}>
          <div className="admin-dashboard__chart-header">
            <h3>Products by Category</h3>
            <span className="admin-dashboard__chart-period">Distribution</span>
          </div>
          <div className="admin-dashboard__chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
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
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                  formatter={(value) => [value, 'Products']}
                />
                <Legend
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                  iconSize={8}
                  layout="vertical"
                  align="right"
                  verticalAlign="middle"
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Order Status Distribution */}
        <motion.div className="admin-dashboard__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.8 }}>
          <div className="admin-dashboard__chart-header">
            <h3>Order Status</h3>
            <span className="admin-dashboard__chart-period">Current snapshot</span>
          </div>
          <div className="admin-dashboard__chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={orderStatusData} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#374151' }}
                  width={100}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                  formatter={(value) => [value, 'Orders']}
                />
                <Bar
                  dataKey="value"
                  name="Orders"
                  radius={[0, 4, 4, 0]}
                >
                  {orderStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Bottom Section - Recent Activity & Top Products */}
      <div className="admin-dashboard__bottom-grid">
        {/* Recent Activity */}
        <motion.div className="admin-dashboard__card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.9 }}>
          <div className="admin-dashboard__card-header">
            <h3>Recent Activity</h3>
            <button className="admin-dashboard__view-all">View all</button>
          </div>
          <div className="admin-dashboard__activity-list">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="admin-dashboard__activity-item">
                <div
                  className="admin-dashboard__activity-icon"
                  style={{ backgroundColor: `${activity.color}15`, color: activity.color }}
                >
                  <activity.icon size={18} />
                </div>
                <div className="admin-dashboard__activity-content">
                  <p className="admin-dashboard__activity-title">{activity.title}</p>
                  <p className="admin-dashboard__activity-description">{activity.description}</p>
                </div>
                <span className="admin-dashboard__activity-time">{activity.time}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Top Performing Products */}
        <motion.div className="admin-dashboard__card admin-dashboard__card--wide" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 1.0 }}>
          <div className="admin-dashboard__card-header">
            <h3>Top Performing Products</h3>
            <button className="admin-dashboard__view-all">View all</button>
          </div>
          <AdminTable
            columns={productColumns}
            data={topProducts}
            keyField="id"
            selectable={false}
            pagination={false}
            hoverable={true}
            striped={true}
            emptyMessage="No products found"
          />
        </motion.div>
      </div>

      {/* AI-Powered Insights Section */}
      <motion.div className="admin-dashboard__ai-section" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 1.1 }}>
        <div className="admin-dashboard__section-header">
          <h3>AI-Powered Insights <span className="admin-dashboard__demo-badge">Simulated Demo Predictions</span></h3>
          <button className="admin-dashboard__view-all" onClick={() => window.location.href = '/admin/ai-insights'}>View All Insights</button>
        </div>

        {/* AI Insight Cards Row */}
        <div className="admin-dashboard__ai-cards">
          {aiInsights.slice(0, 4).map((insight) => (
            <AIInsightCard
              key={insight.id}
              insight={insight}
              compact={true}
              onActionClick={() => window.location.href = insight.actionHref}
            />
          ))}
        </div>

        {/* Demand Forecast & Stock Alerts Row */}
        <div className="admin-dashboard__ai-charts">
          <div className="admin-dashboard__ai-chart-card">
            <DemandForecastChart
              data={demandForecastData}
              timeRange="6m"
              showConfidenceInterval={true}
              height={300}
              compact={true}
            />
          </div>
          <div className="admin-dashboard__ai-alerts-card">
            <div className="admin-dashboard__ai-alerts-header">
              <h4>Critical Stock Alerts</h4>
              <span className="admin-dashboard__demo-badge">Simulated</span>
            </div>
            <div className="admin-dashboard__ai-alerts-list">
              {stockAlerts.slice(0, 3).map((alert) => (
                <StockAlertCard
                  key={alert.id}
                  alert={alert}
                  variant="compact"
                />
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default AdminDashboard;