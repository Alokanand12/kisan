import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart2,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Package,
  ShoppingCart,
  Star,
  Calendar,
  Download,
  Filter,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  MapPin,
  UserCheck,
  Award,
  Activity,
  CheckCircle,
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
  ComposedChart,
} from 'recharts';
import { useAuth } from '../../../context/AuthContext';
import { useProducts } from '../../../context/ProductContext';
import AdminSearch from '../AdminSearch';
import AdminFilters from '../AdminFilters';
import './AdminAnalytics.css';

function AdminAnalytics() {
  const { user } = useAuth();
  const { products: allProducts } = useProducts();
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [metric, setMetric] = useState('revenue');
  const [comparisonPeriod, setComparisonPeriod] = useState('previous');
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Chart colors
  const CHART_COLORS = {
    primary: '#123d2b',
    secondary: '#2d7d4e',
    accent: '#4ade80',
    warning: '#f59e0b',
    error: '#dc2626',
    info: '#3b82f6',
    purple: '#8b5cf6',
    pink: '#ec4899',
  };

  const COLORS_ARRAY = [
    CHART_COLORS.primary,
    CHART_COLORS.secondary,
    CHART_COLORS.accent,
    CHART_COLORS.warning,
    CHART_COLORS.info,
    CHART_COLORS.purple,
    CHART_COLORS.pink,
  ];

  // Mock analytics data
  const revenueData = useMemo(() => [
    { month: 'Jan', revenue: 450000, orders: 34, users: 65, farmers: 45, avgOrder: 13235 },
    { month: 'Feb', revenue: 520000, orders: 41, users: 72, farmers: 52, avgOrder: 12683 },
    { month: 'Mar', revenue: 480000, orders: 38, users: 68, farmers: 48, avgOrder: 12632 },
    { month: 'Apr', revenue: 610000, orders: 52, users: 85, farmers: 61, avgOrder: 11731 },
    { month: 'May', revenue: 580000, orders: 47, users: 79, farmers: 58, avgOrder: 12340 },
    { month: 'Jun', revenue: 720000, orders: 63, users: 92, farmers: 72, avgOrder: 11429 },
    { month: 'Jul', revenue: 690000, orders: 58, users: 88, farmers: 69, avgOrder: 11897 },
    { month: 'Aug', revenue: 810000, orders: 71, users: 105, farmers: 81, avgOrder: 11408 },
    { month: 'Sep', revenue: 780000, orders: 68, users: 98, farmers: 77, avgOrder: 11471 },
    { month: 'Oct', revenue: 920000, orders: 82, users: 112, farmers: 89, avgOrder: 11220 },
    { month: 'Nov', revenue: 980000, orders: 89, users: 118, farmers: 93, avgOrder: 11011 },
    { month: 'Dec', revenue: 1045678, orders: 94, users: 124, farmers: 98, avgOrder: 11124 },
  ], []);

  const categoryData = useMemo(() => [
    { name: 'Vegetables', revenue: 2340000, orders: 1234, products: 89, avgRating: 4.5, growth: 23.5 },
    { name: 'Fruits', revenue: 1890000, orders: 892, products: 67, avgRating: 4.7, growth: 31.2 },
    { name: 'Grains & Pulses', revenue: 1560000, orders: 678, products: 45, avgRating: 4.4, growth: 18.7 },
    { name: 'Dairy & Eggs', revenue: 1230000, orders: 567, products: 34, avgRating: 4.6, growth: 15.3 },
    { name: 'Spices & Condiments', revenue: 678000, orders: 345, products: 28, avgRating: 4.8, growth: 42.1 },
    { name: 'Organic Products', revenue: 2100000, orders: 987, products: 57, avgRating: 4.9, growth: 56.8 },
  ], []);

  const farmerPerformanceData = useMemo(() => [
    { name: 'Green Fields Farm', revenue: 892000, orders: 234, products: 45, rating: 4.8, verified: true },
    { name: 'Divine Dairy', revenue: 456000, orders: 134, products: 15, rating: 4.6, verified: true },
    { name: 'Golden Grains', revenue: 678000, orders: 189, products: 22, rating: 4.5, verified: true },
    { name: "Nature's Basket", revenue: 567000, orders: 156, products: 38, rating: 4.7, verified: true },
    { name: 'Tropical Orchards', revenue: 178000, orders: 56, products: 28, rating: 4.2, verified: true },
    { name: 'Sunrise Organics', revenue: 0, orders: 0, products: 0, rating: 0, verified: false },
    { name: 'Spice Garden', revenue: 0, orders: 0, products: 0, rating: 0, verified: false },
  ], []);

  const customerSegmentData = useMemo(() => [
    { segment: 'Platinum', customers: 12, revenue: 1340000, avgOrder: 20000, retention: 95 },
    { segment: 'Gold', customers: 45, revenue: 2340000, avgOrder: 8500, retention: 88 },
    { segment: 'Silver', customers: 123, revenue: 3450000, avgOrder: 4200, retention: 75 },
    { segment: 'Bronze', customers: 567, revenue: 4560000, avgOrder: 2800, retention: 62 },
    { segment: 'New', customers: 234, revenue: 1230000, avgOrder: 1800, retention: 45 },
  ], []);

  const geographicData = useMemo(() => [
    { region: 'Ahmedabad', revenue: 3450000, orders: 1234, customers: 234, farmers: 67 },
    { region: 'Gandhinagar', revenue: 1230000, orders: 567, customers: 123, farmers: 34 },
    { region: 'Vadodara', revenue: 890000, orders: 345, customers: 89, farmers: 23 },
    { region: 'Surat', revenue: 2100000, orders: 678, customers: 156, farmers: 45 },
    { region: 'Rajkot', revenue: 567000, orders: 234, customers: 67, farmers: 18 },
    { region: 'Others', revenue: 1890000, orders: 567, customers: 145, farmers: 38 },
  ], []);

  const hourlyOrderData = useMemo(() => [
    { hour: '00:00', orders: 12 }, { hour: '01:00', orders: 8 }, { hour: '02:00', orders: 5 },
    { hour: '03:00', orders: 3 }, { hour: '04:00', orders: 7 }, { hour: '05:00', orders: 15 },
    { hour: '06:00', orders: 28 }, { hour: '07:00', orders: 45 }, { hour: '08:00', orders: 67 },
    { hour: '09:00', orders: 89 }, { hour: '10:00', orders: 123 }, { hour: '11:00', orders: 156 },
    { hour: '12:00', orders: 178 }, { hour: '13:00', orders: 145 }, { hour: '14:00', orders: 134 },
    { hour: '15:00', orders: 167 }, { hour: '16:00', orders: 189 }, { hour: '17:00', orders: 201 },
    { hour: '18:00', orders: 178 }, { hour: '19:00', orders: 156 }, { hour: '20:00', orders: 134 },
    { hour: '21:00', orders: 98 }, { hour: '22:00', orders: 67 }, { hour: '23:00', orders: 34 },
  ], []);

  const weeklyData = useMemo(() => [
    { day: 'Mon', orders: 456, revenue: 123000 }, { day: 'Tue', orders: 523, revenue: 145000 },
    { day: 'Wed', orders: 489, revenue: 134000 }, { day: 'Thu', orders: 567, revenue: 156000 },
    { day: 'Fri', orders: 634, revenue: 178000 }, { day: 'Sat', orders: 723, revenue: 201000 },
    { day: 'Sun', orders: 589, revenue: 167000 },
  ], []);

  const funnelData = useMemo(() => [
    { stage: 'Visitors', value: 125000, color: CHART_COLORS.primary },
    { stage: 'Product Views', value: 45000, color: CHART_COLORS.secondary },
    { stage: 'Add to Cart', value: 12000, color: CHART_COLORS.accent },
    { stage: 'Checkout', value: 8500, color: CHART_COLORS.warning },
    { stage: 'Orders', value: 6200, color: CHART_COLORS.info },
    { stage: 'Delivered', value: 5800, color: CHART_COLORS.purple },
  ], []);

  // KPI Cards
  const kpis = useMemo(() => {
    const totalRevenue = revenueData.reduce((sum, d) => sum + d.revenue, 0);
    const totalOrders = revenueData.reduce((sum, d) => sum + d.orders, 0);
    const totalUsers = revenueData[revenueData.length - 1].users;
    const avgOrderValue = totalRevenue / totalOrders;
    const prevMonthRevenue = revenueData[revenueData.length - 2].revenue;
    const currMonthRevenue = revenueData[revenueData.length - 1].revenue;
    const revenueGrowth = ((currMonthRevenue - prevMonthRevenue) / prevMonthRevenue * 100).toFixed(1);

    return [
      {
        key: 'revenue',
        label: 'Total Revenue',
        value: `₹${(totalRevenue / 100000).toFixed(1)}L`,
        icon: DollarSign,
        iconBg: 'rgba(18, 61, 43, 0.1)',
        change: `${revenueGrowth > 0 ? '+' : ''}${revenueGrowth}%`,
        changeType: revenueGrowth > 0 ? 'positive' : 'negative',
        trend: revenueData.map(d => d.revenue),
      },
      {
        key: 'orders',
        label: 'Total Orders',
        value: totalOrders.toLocaleString(),
        icon: ShoppingCart,
        iconBg: 'rgba(59, 130, 246, 0.1)',
        change: '+22.1%',
        changeType: 'positive',
        trend: revenueData.map(d => d.orders),
      },
      {
        key: 'users',
        label: 'Active Users',
        value: totalUsers.toLocaleString(),
        icon: Users,
        iconBg: 'rgba(139, 92, 246, 0.1)',
        change: '+12.5%',
        changeType: 'positive',
        trend: revenueData.map(d => d.users),
      },
      {
        key: 'avgOrder',
        label: 'Avg Order Value',
        value: `₹${Math.round(avgOrderValue).toLocaleString()}`,
        icon: TrendingUp,
        iconBg: 'rgba(245, 158, 11, 0.1)',
        change: '+5.3%',
        changeType: 'positive',
        trend: revenueData.map(d => d.avgOrder),
      },
      {
        key: 'farmers',
        label: 'Active Farmers',
        value: revenueData[revenueData.length - 1].farmers.toLocaleString(),
        icon: UserCheck,
        iconBg: 'rgba(45, 125, 78, 0.1)',
        change: '+8.2%',
        changeType: 'positive',
        trend: revenueData.map(d => d.farmers),
      },
      {
        key: 'rating',
        label: 'Avg Rating',
        value: '4.3',
        icon: Star,
        iconBg: 'rgba(234, 179, 8, 0.1)',
        change: '+0.2',
        changeType: 'positive',
        trend: [3.8, 3.9, 3.85, 4.0, 3.95, 4.1, 4.05, 4.2, 4.15, 4.25, 4.28, 4.3],
      },
    ];
  }, [revenueData]);

  const handleDateChange = (newRange) => setDateRange(newRange);
  const handleMetricChange = (m) => setMetric(m);
  const handleComparisonChange = (c) => setComparisonPeriod(c);

  const filterConfig = useMemo(() => [
    {
      key: 'dateRange',
      label: 'Date Range',
      type: 'daterange',
      min: '2023-01-01',
      max: new Date().toISOString().split('T')[0],
      width: '320px',
    },
  ], []);

  const renderOverviewTab = () => (
    <div className="admin-analytics__tab-content">
      {/* Revenue & Orders Chart */}
      <motion.div className="admin-analytics__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="admin-analytics__chart-header">
          <h3>Revenue & Orders Trend</h3>
          <div className="admin-analytics__chart-controls">
            <select
              value={metric}
              onChange={(e) => handleMetricChange(e.target.value)}
              className="admin-analytics__select"
            >
              <option value="revenue">Revenue</option>
              <option value="orders">Orders</option>
              <option value="users">Users</option>
              <option value="farmers">Farmers</option>
              <option value="avgOrder">Avg Order Value</option>
            </select>
          </div>
        </div>
        <div className="admin-analytics__chart-wrapper">
          <ResponsiveContainer width="100%" height={350}>
            <ComposedChart data={revenueData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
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
              <YAxis
                yAxisId="right"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6b7280' }}
                orientation="right"
                dx={10}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                }}
                formatter={(value, name) => {
                  if (name === 'revenue') return [`₹${value.toLocaleString()}`, 'Revenue'];
                  if (name === 'orders') return [value, 'Orders'];
                  if (name === 'users') return [value, 'Users'];
                  if (name === 'farmers') return [value, 'Farmers'];
                  if (name === 'avgOrder') return [`₹${value.toLocaleString()}`, 'Avg Order'];
                  return [value, name];
                }}
                labelFormatter={(month) => month}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" iconSize={8} />
              {['revenue', 'orders', 'users', 'farmers', 'avgOrder'].includes(metric) && (
                <>
                  {metric === 'revenue' && (
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue"
                      stroke={CHART_COLORS.primary}
                      fillOpacity={1}
                      fill="url(#revenueGradient)"
                      strokeWidth={2}
                    />
                  )}
                  {metric === 'orders' && (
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
                  )}
                  {metric === 'users' && (
                    <Line
                      type="monotone"
                      dataKey="users"
                      name="Users"
                      stroke={CHART_COLORS.purple}
                      strokeWidth={3}
                      dot={{ r: 5, strokeWidth: 2 }}
                      activeDot={{ r: 7, strokeWidth: 2 }}
                    />
                  )}
                  {metric === 'farmers' && (
                    <Line
                      type="monotone"
                      dataKey="farmers"
                      name="Farmers"
                      stroke={CHART_COLORS.secondary}
                      strokeWidth={3}
                      dot={{ r: 5, strokeWidth: 2 }}
                      activeDot={{ r: 7, strokeWidth: 2 }}
                    />
                  )}
                  {metric === 'avgOrder' && (
                    <Line
                      type="monotone"
                      dataKey="avgOrder"
                      name="Avg Order Value"
                      stroke={CHART_COLORS.warning}
                      strokeWidth={3}
                      dot={{ r: 5, strokeWidth: 2 }}
                      activeDot={{ r: 7, strokeWidth: 2 }}
                      yAxisId="right"
                    />
                  )}
                </>
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Category Performance & Geographic Distribution */}
      <div className="admin-analytics__charts-row">
        <motion.div className="admin-analytics__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
          <div className="admin-analytics__chart-header">
            <h3>Revenue by Category</h3>
          </div>
          <div className="admin-analytics__chart-wrapper">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={categoryData} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={(v) => `₹${(v/100000).toFixed(1)}L`} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#374151' }} width={140} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                  formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                />
                <Bar dataKey="revenue" name="Revenue" radius={[0, 4, 4, 0]}>
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS_ARRAY[index % COLORS_ARRAY.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div className="admin-analytics__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
          <div className="admin-analytics__chart-header">
            <h3>Geographic Revenue Distribution</h3>
          </div>
          <div className="admin-analytics__chart-wrapper">
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={geographicData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="revenue"
                  nameKey="region"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {geographicData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS_ARRAY[index % COLORS_ARRAY.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                  formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" iconSize={8} layout="vertical" align="right" verticalAlign="middle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Hourly Orders & Weekly Pattern */}
      <div className="admin-analytics__charts-row">
        <motion.div className="admin-analytics__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}>
          <div className="admin-analytics__chart-header">
            <h3>Orders by Hour of Day</h3>
          </div>
          <div className="admin-analytics__chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={hourlyOrderData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="hourlyGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.info} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={CHART_COLORS.info} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6b7280' }} interval={2} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dx={-10} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                  labelFormatter={(hour) => hour}
                />
                <Area type="monotone" dataKey="orders" name="Orders" stroke={CHART_COLORS.info} fillOpacity={1} fill="url(#hourlyGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div className="admin-analytics__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }}>
          <div className="admin-analytics__chart-header">
            <h3>Weekly Order Pattern</h3>
          </div>
          <div className="admin-analytics__chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={weeklyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} dx={-10} />
                <YAxis yAxisId="right" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} orientation="right" dx={10} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" iconSize={8} />
                <Bar dataKey="orders" name="Orders" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} yAxisId="left" />
                <Line type="monotone" dataKey="revenue" name="Revenue" stroke={CHART_COLORS.warning} strokeWidth={2} dot={{ r: 4 }} yAxisId="right" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );

  const renderFarmersTab = () => (
    <div className="admin-analytics__tab-content">
      <motion.div className="admin-analytics__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="admin-analytics__chart-header">
          <h3>Top Farmer Performance</h3>
        </div>
        <div className="admin-analytics__chart-wrapper" style={{ height: 'auto', minHeight: '400px' }}>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={farmerPerformanceData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={(v) => `₹${(v/100000).toFixed(1)}L`} />
              <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#374151' }} width={180} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                }}
                formatter={(value, name) => {
                  if (name === 'revenue') return [`₹${value.toLocaleString()}`, 'Revenue'];
                  if (name === 'orders') return [value, 'Orders'];
                  if (name === 'rating') return [value, 'Rating'];
                  return [value, name];
                }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" iconSize={8} />
              <Bar dataKey="revenue" name="Revenue" fill={CHART_COLORS.primary} radius={[0, 4, 4, 0]} >
                {farmerPerformanceData.map((f, index) => (
                  <Cell key={`cell-${index}`} fill={f.verified ? COLORS_ARRAY[index % COLORS_ARRAY.length] : '#e5e7eb'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div className="admin-analytics__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
        <div className="admin-analytics__chart-header">
          <h3>Farmer Performance Metrics</h3>
        </div>
        <div className="admin-analytics__table-wrapper">
          <table className="admin-analytics__data-table">
            <thead>
              <tr>
                <th>Farmer</th>
                <th>Status</th>
                <th>Revenue</th>
                <th>Orders</th>
                <th>Products</th>
                <th>Rating</th>
                <th>Avg Order</th>
              </tr>
            </thead>
            <tbody>
              {farmerPerformanceData.map((farmer, index) => (
                <tr key={index}>
                  <td>
                    <div className="admin-analytics__farmer-name">
                      <span>{farmer.name}</span>
                      {farmer.verified && <span className="admin-analytics__verified"><CheckCircle size={14} fill="#4ade80" /> Verified</span>}
                    </div>
                  </td>
                  <td>
                    <span className={`admin-analytics__status-badge ${farmer.verified ? 'admin-analytics__status-badge--verified' : 'admin-analytics__status-badge--pending'}`}>
                      {farmer.verified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td>₹{(farmer.revenue / 100000).toFixed(1)}L</td>
                  <td>{farmer.orders.toLocaleString()}</td>
                  <td>{farmer.products}</td>
                  <td>
                    <div className="admin-analytics__rating">
                      <Star size={14} fill="#fbbf24" /> {farmer.rating || '-'}
                    </div>
                  </td>
                  <td>₹{farmer.orders > 0 ? Math.round(farmer.revenue / farmer.orders).toLocaleString() : 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );

  const renderCustomersTab = () => (
    <div className="admin-analytics__tab-content">
      <motion.div className="admin-analytics__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="admin-analytics__chart-header">
          <h3>Customer Segments</h3>
        </div>
        <div className="admin-analytics__chart-wrapper">
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={customerSegmentData} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={(v) => `₹${(v/100000).toFixed(1)}L`} />
              <YAxis type="category" dataKey="segment" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#374151' }} width={100} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                }}
                formatter={(value, name) => {
                  if (name === 'revenue') return [`₹${value.toLocaleString()}`, 'Revenue'];
                  if (name === 'customers') return [value, 'Customers'];
                  if (name === 'avgOrder') return [`₹${value.toLocaleString()}`, 'Avg Order'];
                  return [value, name];
                }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" iconSize={8} />
              <Bar dataKey="revenue" name="Revenue" fill={CHART_COLORS.primary} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <div className="admin-analytics__charts-row">
        <motion.div className="admin-analytics__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
          <div className="admin-analytics__chart-header">
            <h3>Retention by Segment</h3>
          </div>
          <div className="admin-analytics__chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={customerSegmentData} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <YAxis type="category" dataKey="segment" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#374151' }} width={100} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                  formatter={(value) => [`${value}%`, 'Retention']}
                />
                <Bar dataKey="retention" name="Retention %" fill={CHART_COLORS.accent} radius={[0, 4, 4, 0]} >
                  {customerSegmentData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS_ARRAY[index % COLORS_ARRAY.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div className="admin-analytics__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
          <div className="admin-analytics__chart-header">
            <h3>Conversion Funnel</h3>
          </div>
          <div className="admin-analytics__chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={funnelData} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={(v) => v.toLocaleString()} />
                <YAxis type="category" dataKey="stage" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#374151' }} width={140} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <Bar dataKey="value" name="Count" radius={[0, 4, 4, 0]}>
                  {funnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );

  const renderProductsTab = () => (
    <div className="admin-analytics__tab-content">
      <motion.div className="admin-analytics__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="admin-analytics__chart-header">
          <h3>Category Performance Deep Dive</h3>
        </div>
        <div className="admin-analytics__table-wrapper">
          <table className="admin-analytics__data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Products</th>
                <th>Revenue</th>
                <th>Orders</th>
                <th>Avg Rating</th>
                <th>Growth</th>
                <th>Revenue/Order</th>
              </tr>
            </thead>
            <tbody>
              {categoryData.map((cat, index) => (
                <tr key={index}>
                  <td>{cat.name}</td>
                  <td>{cat.products}</td>
                  <td>₹{(cat.revenue / 100000).toFixed(1)}L</td>
                  <td>{cat.orders.toLocaleString()}</td>
                  <td>
                    <div className="admin-analytics__rating">
                      <Star size={14} fill="#fbbf24" /> {cat.avgRating}
                    </div>
                  </td>
                  <td>
                    <span className={`admin-analytics__growth ${cat.growth > 20 ? 'admin-analytics__growth--high' : cat.growth > 10 ? 'admin-analytics__growth--medium' : 'admin-analytics__growth--low'}`}>
                      <TrendingUp size={14} /> +{cat.growth}%
                    </span>
                  </td>
                  <td>₹{Math.round(cat.revenue / cat.orders).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      <motion.div className="admin-analytics__chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
        <div className="admin-analytics__chart-header">
          <h3>Category Revenue Share</h3>
        </div>
        <div className="admin-analytics__chart-wrapper">
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={70}
                outerRadius={110}
                paddingAngle={2}
                dataKey="revenue"
                nameKey="name"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                labelLine={false}
              >
                {categoryData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS_ARRAY[index % COLORS_ARRAY.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                }}
                formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" iconSize={8} layout="vertical" align="right" verticalAlign="middle" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );

  const renderTab = () => {
    switch (activeTab) {
      case 'farmers': return renderFarmersTab();
      case 'customers': return renderCustomersTab();
      case 'products': return renderProductsTab();
      default: return renderOverviewTab();
    }
  };

  return (
    <div className="admin-analytics">
      <div className="admin-analytics__header">
        <div>
          <h1 className="admin-analytics__title">Reports & Analytics</h1>
          <p className="admin-analytics__subtitle">Business intelligence, KPIs, and data visualizations</p>
        </div>
        <div className="admin-analytics__header-actions">
          <button className="admin-analytics__btn admin-analytics__btn--secondary">
            <RefreshCw size={18} />
            <span>Refresh</span>
          </button>
          <button className="admin-analytics__btn admin-analytics__btn--primary">
            <Download size={18} />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="admin-analytics__kpi-grid">
        {kpis.map((kpi, index) => (
          <motion.div key={kpi.key} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: index * 0.06 }}>
            <div className="admin-analytics__kpi-card">
              <div className="admin-analytics__kpi-icon" style={{ backgroundColor: kpi.iconBg }}>
                <kpi.icon size={24} style={{ color: kpi.iconBg.replace('0.1', '1') }} />
              </div>
              <div className="admin-analytics__kpi-content">
                <div className="admin-analytics__kpi-header">
                  <span className="admin-analytics__kpi-label">{kpi.label}</span>
                  <span className={`admin-analytics__kpi-change ${kpi.changeType}`}>
                    {kpi.changeType === 'positive' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {kpi.change}
                  </span>
                </div>
                <div className="admin-analytics__kpi-value">{kpi.value}</div>
                <div className="admin-analytics__kpi-trend">
                  {/* Mini sparkline would go here */}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="admin-analytics__tabs" role="tablist">
        {[
          { key: 'overview', label: 'Overview', icon: BarChart2 },
          { key: 'farmers', label: 'Farmers', icon: UserCheck },
          { key: 'customers', label: 'Customers', icon: Users },
          { key: 'products', label: 'Products', icon: Package },
        ].map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={activeTab === tab.key}
            className={`admin-analytics__tab ${activeTab === tab.key ? 'admin-analytics__tab--active' : ''}`}
            onClick={() => { setActiveTab(tab.key); setShowFilters(false); }}
          >
            <tab.icon size={18} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="admin-analytics__toolbar">
        <AdminSearch
          value=""
          onChange={() => {}}
          placeholder="Search analytics..."
          showFilterButton={true}
          onFilterClick={() => setShowFilters(!showFilters)}
          filterButtonActive={showFilters}
        />

        {showFilters && (
          <AdminFilters
            filters={filterConfig}
            values={{ dateRange }}
            onChange={handleDateChange}
            onClear={() => setDateRange({ start: '', end: '' })}
            onApply={() => {}}
            collapsed={false}
          />
        )}
      </div>

      {/* Tab Content */}
      {renderTab()}
    </div>
  );
}

export default AdminAnalytics;