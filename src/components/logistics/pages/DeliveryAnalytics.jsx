import { useState, useMemo, useEffect } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import {
  Calendar,
  TrendingUp,
  TrendingDown,
  Truck,
  Package,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Users,
  DollarSign,
  Clock,
  MapPin,
  RefreshCw,
  Download,
  Filter,
  ChevronDown,
} from 'lucide-react';
import { useLogistics } from '../../../context/LogisticsContext';
import './DeliveryAnalytics.css';

const STATUS_COLORS = {
  pending: '#f59e0b',
  assigned: '#3b82f6',
  picked_up: '#8b5cf6',
  in_transit: '#06b6d4',
  out_for_delivery: '#f97316',
  delivered: '#10b981',
  completed: '#059669',
  cancelled: '#ef4444',
  returned: '#ec4899',
  failed: '#dc2626',
  refunded: '#64748b',
};

const STATUS_LABELS = {
  pending: 'Pending',
  assigned: 'Assigned',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  completed: 'Completed',
  cancelled: 'Cancelled',
  returned: 'Returned',
  failed: 'Failed',
  refunded: 'Refunded',
};

function DeliveryAnalytics() {
  const {
    shipments,
    partners,
    getDeliveryAnalytics,
    getPartnerPerformance,
    getShipmentTrends,
    getStatusDistribution,
    getDeliveryChargeAnalytics,
  } = useLogistics();

  const [timeRange, setTimeRange] = useState('7d');
  const [viewMode, setViewMode] = useState('overview'); // overview, partners, charges, trends
  const [exportFormat, setExportFormat] = useState('csv');

  // Get analytics data
  const analytics = useMemo(() => getDeliveryAnalytics(timeRange), [getDeliveryAnalytics, timeRange]);
  const partnerPerformance = useMemo(() => getPartnerPerformance(timeRange), [getPartnerPerformance, timeRange]);
  const trends = useMemo(() => getShipmentTrends(timeRange), [getShipmentTrends, timeRange]);
  const statusDist = useMemo(() => getStatusDistribution(timeRange), [getStatusDistribution, timeRange]);
  const chargeAnalytics = useMemo(() => getDeliveryChargeAnalytics(timeRange), [getDeliveryChargeAnalytics, timeRange]);

  // Calculate summary stats
  const summaryStats = useMemo(() => {
    const total = shipments.length;
    const delivered = shipments.filter(s => s.status === 'delivered' || s.status === 'completed').length;
    const cancelled = shipments.filter(s => s.status === 'cancelled').length;
    const inProgress = shipments.filter(s => ['assigned', 'picked_up', 'in_transit', 'out_for_delivery'].includes(s.status)).length;
    const pending = shipments.filter(s => s.status === 'pending').length;
    const avgDeliveryTime = shipments
      .filter(s => s.status === 'delivered' && s.actualDeliveryTime && s.pickupTime)
      .reduce((acc, s) => {
        const diff = new Date(s.actualDeliveryTime) - new Date(s.pickupTime);
        return acc + diff / (1000 * 60 * 60);
      }, 0) / Math.max(1, shipments.filter(s => s.status === 'delivered' && s.actualDeliveryTime && s.pickupTime).length);
    const onTimeRate = shipments
      .filter(s => s.status === 'delivered' && s.estimatedDeliveryTime && s.actualDeliveryTime)
      .reduce((acc, s) => acc + (new Date(s.actualDeliveryTime) <= new Date(s.estimatedDeliveryTime) ? 1 : 0), 0)
      / Math.max(1, shipments.filter(s => s.status === 'delivered' && s.estimatedDeliveryTime && s.actualDeliveryTime).length);

    return {
      total,
      delivered,
      cancelled,
      inProgress,
      pending,
      avgDeliveryTime: Math.round(avgDeliveryTime * 10) / 10,
      onTimeRate: Math.round(onTimeRate * 100),
      successRate: total > 0 ? Math.round((delivered / total) * 100) : 0,
    };
  }, [shipments]);

  const timeRangeOptions = [
    { value: '24h', label: 'Last 24 Hours' },
    { value: '7d', label: 'Last 7 Days' },
    { value: '30d', label: 'Last 30 Days' },
    { value: '90d', label: 'Last 90 Days' },
    { value: 'custom', label: 'Custom Range' },
  ];

  const handleExport = () => {
    let data = [];
    let filename = '';

    switch (viewMode) {
      case 'overview':
        data = shipments.map(s => ({
          'Tracking Number': s.trackingNumber,
          'Order ID': s.orderId,
          'Status': STATUS_LABELS[s.status] || s.status,
          'Partner': s.partner?.name || 'Unassigned',
          'Pickup': s.pickupLocation,
          'Delivery': s.deliveryLocation,
          'Distance (km)': s.distance,
          'Weight (kg)': s.weight,
          'Delivery Charge': s.deliveryCharge,
          'Created': s.createdAt,
          'Pickup Time': s.pickupTime || '',
          'Estimated Delivery': s.estimatedDeliveryTime || '',
          'Actual Delivery': s.actualDeliveryTime || '',
        }));
        filename = `shipments-${timeRange}.csv`;
        break;
      case 'partners':
        data = partnerPerformance.map(p => ({
          'Partner Name': p.name,
          'Total Shipments': p.totalShipments,
          'Completed': p.completedShipments,
          'Cancelled': p.cancelledShipments,
          'Success Rate (%)': p.successRate,
          'Avg Rating': p.avgRating,
          'Total Earnings': p.totalEarnings,
          'On-Time Rate (%)': p.onTimeRate,
        }));
        filename = `partner-performance-${timeRange}.csv`;
        break;
      case 'charges':
        data = chargeAnalytics.byDistance.map(d => ({
          'Distance Range': d.range,
          'Shipments': d.count,
          'Avg Charge': d.avgCharge,
          'Total Revenue': d.totalRevenue,
        }));
        filename = `delivery-charges-${timeRange}.csv`;
        break;
    }

    const csv = [
      Object.keys(data[0] || {}).join(','),
      ...data.map(row => Object.values(row).map(v => `"${v}"`).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="delivery-analytics">
      {/* Header */}
      <div className="delivery-analytics__header">
        <div className="delivery-analytics__header-left">
          <h1 className="delivery-analytics__title">Delivery Analytics</h1>
          <p className="delivery-analytics__subtitle">
            Comprehensive logistics insights and performance metrics
          </p>
        </div>
        <div className="delivery-analytics__header-right">
          <div className="delivery-analytics__time-range">
            <Filter size={18} />
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="delivery-analytics__select"
              aria-label="Select time range"
            >
              {timeRangeOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <ChevronDown size={16} className="delivery-analytics__chevron" />
          </div>
          <button className="delivery-analytics__btn delivery-analytics__btn--secondary" onClick={handleExport}>
            <Download size={18} />
            <span>Export</span>
          </button>
          <button className="delivery-analytics__btn delivery-analytics__btn--primary">
            <RefreshCw size={18} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="delivery-analytics__stats-grid">
        <div className="delivery-analytics__stat-card delivery-analytics__stat-card--primary">
          <div className="delivery-analytics__stat-icon delivery-analytics__stat-icon--package">
            <Package size={24} />
          </div>
          <div className="delivery-analytics__stat-content">
            <p className="delivery-analytics__stat-label">Total Shipments</p>
            <p className="delivery-analytics__stat-value">{formatNumber(summaryStats.total)}</p>
          </div>
        </div>

        <div className="delivery-analytics__stat-card delivery-analytics__stat-card--success">
          <div className="delivery-analytics__stat-icon delivery-analytics__stat-icon--success">
            <CheckCircle2 size={24} />
          </div>
          <div className="delivery-analytics__stat-content">
            <p className="delivery-analytics__stat-label">Delivered</p>
            <p className="delivery-analytics__stat-value">{formatNumber(summaryStats.delivered)}</p>
          </div>
        </div>

        <div className="delivery-analytics__stat-card delivery-analytics__stat-card--warning">
          <div className="delivery-analytics__stat-icon delivery-analytics__stat-icon--warning">
            <Truck size={24} />
          </div>
          <div className="delivery-analytics__stat-content">
            <p className="delivery-analytics__stat-label">In Progress</p>
            <p className="delivery-analytics__stat-value">{formatNumber(summaryStats.inProgress)}</p>
          </div>
        </div>

        <div className="delivery-analytics__stat-card delivery-analytics__stat-card--error">
          <div className="delivery-analytics__stat-icon delivery-analytics__stat-icon--error">
            <XCircle size={24} />
          </div>
          <div className="delivery-analytics__stat-content">
            <p className="delivery-analytics__stat-label">Cancelled</p>
            <p className="delivery-analytics__stat-value">{formatNumber(summaryStats.cancelled)}</p>
          </div>
        </div>

        <div className="delivery-analytics__stat-card delivery-analytics__stat-card--info">
          <div className="delivery-analytics__stat-icon delivery-analytics__stat-icon--info">
            <Clock size={24} />
          </div>
          <div className="delivery-analytics__stat-content">
            <p className="delivery-analytics__stat-label">Avg Delivery Time</p>
            <p className="delivery-analytics__stat-value">{summaryStats.avgDeliveryTime}h</p>
          </div>
        </div>

        <div className="delivery-analytics__stat-card delivery-analytics__stat-card--purple">
          <div className="delivery-analytics__stat-icon delivery-analytics__stat-icon--purple">
            <TrendingUp size={24} />
          </div>
          <div className="delivery-analytics__stat-content">
            <p className="delivery-analytics__stat-label">On-Time Rate</p>
            <p className="delivery-analytics__stat-value">{summaryStats.onTimeRate}%</p>
          </div>
        </div>

        <div className="delivery-analytics__stat-card delivery-analytics__stat-card--orange">
          <div className="delivery-analytics__stat-icon delivery-analytics__stat-icon--orange">
            <DollarSign size={24} />
          </div>
          <div className="delivery-analytics__stat-content">
            <p className="delivery-analytics__stat-label">Total Revenue</p>
            <p className="delivery-analytics__stat-value">{formatCurrency(chargeAnalytics.totalRevenue)}</p>
          </div>
        </div>

        <div className="delivery-analytics__stat-card delivery-analytics__stat-card--teal">
          <div className="delivery-analytics__stat-icon delivery-analytics__stat-icon--teal">
            <Users size={24} />
          </div>
          <div className="delivery-analytics__stat-content">
            <p className="delivery-analytics__stat-label">Active Partners</p>
            <p className="delivery-analytics__stat-value">{partners.filter(p => p.isActive).length}</p>
          </div>
        </div>
      </div>

      {/* View Mode Tabs */}
      <div className="delivery-analytics__tabs" role="tablist">
        <button
          role="tab"
          aria-selected={viewMode === 'overview'}
          className={`delivery-analytics__tab ${viewMode === 'overview' ? 'active' : ''}`}
          onClick={() => setViewMode('overview')}
        >
          <Package size={18} />
          <span>Overview</span>
        </button>
        <button
          role="tab"
          aria-selected={viewMode === 'trends'}
          className={`delivery-analytics__tab ${viewMode === 'trends' ? 'active' : ''}`}
          onClick={() => setViewMode('trends')}
        >
          <TrendingUp size={18} />
          <span>Trends</span>
        </button>
        <button
          role="tab"
          aria-selected={viewMode === 'partners'}
          className={`delivery-analytics__tab ${viewMode === 'partners' ? 'active' : ''}`}
          onClick={() => setViewMode('partners')}
        >
          <Users size={18} />
          <span>Partners</span>
        </button>
        <button
          role="tab"
          aria-selected={viewMode === 'charges'}
          className={`delivery-analytics__tab ${viewMode === 'charges' ? 'active' : ''}`}
          onClick={() => setViewMode('charges')}
        >
          <DollarSign size={18} />
          <span>Charges</span>
        </button>
        <button
          role="tab"
          aria-selected={viewMode === 'status'}
          className={`delivery-analytics__tab ${viewMode === 'status' ? 'active' : ''}`}
          onClick={() => setViewMode('status')}
        >
          <AlertTriangle size={18} />
          <span>Status Flow</span>
        </button>
      </div>

      {/* Content Panels */}
      <div className="delivery-analytics__content">
        {viewMode === 'overview' && (
          <div className="delivery-analytics__panel">
            <div className="delivery-analytics__charts-grid">
              {/* Shipments Trend */}
              <div className="delivery-analytics__chart-card">
                <div className="delivery-analytics__chart-header">
                  <h3>Shipments Trend</h3>
                  <span className="delivery-analytics__chart-period">{timeRange}</span>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={trends.daily}>
                      <defs>
                        <linearGradient id="colorShipments" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                        stroke="var(--color-text-muted)"
                        fontSize={12}
                        interval="preserveStartEnd"
                      />
                      <YAxis stroke="var(--color-text-muted)" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                          boxShadow: 'var(--shadow-lg)',
                        }}
                        labelFormatter={(value) => new Date(value).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
                      />
                      <Area
                        type="monotone"
                        dataKey="shipments"
                        stroke="var(--color-primary)"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorShipments)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Status Distribution */}
              <div className="delivery-analytics__chart-card">
                <div className="delivery-analytics__chart-header">
                  <h3>Status Distribution</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={statusDist.map(s => ({
                          name: STATUS_LABELS[s.status] || s.status,
                          value: s.count,
                          color: STATUS_COLORS[s.status] || '#888',
                        }))}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {statusDist.map((s, i) => (
                          <Cell key={`cell-${i}`} fill={STATUS_COLORS[s.status] || '#888'} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                        formatter={(value) => [value, 'shipments']}
                      />
                      <Legend
                        layout="vertical"
                        align="right"
                        verticalAlign="middle"
                        iconType="circle"
                        iconSize={10}
                        wrapperStyle={{ paddingRight: 20 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Delivery Performance */}
              <div className="delivery-analytics__chart-card delivery-analytics__chart-card--wide">
                <div className="delivery-analytics__chart-header">
                  <h3>Delivery Performance by Partner</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={partnerPerformance.slice(0, 10)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis
                        dataKey="name"
                        stroke="var(--color-text-muted)"
                        fontSize={11}
                        tick={{ fill: 'var(--color-text-muted)' }}
                        interval={0}
                        tickLine={false}
                      />
                      <YAxis stroke="var(--color-text-muted)" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                      />
                      <Legend />
                      <Bar dataKey="successRate" name="Success Rate (%)" fill="var(--color-success)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="onTimeRate" name="On-Time Rate (%)" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Revenue Trend */}
              <div className="delivery-analytics__chart-card delivery-analytics__chart-card--wide">
                <div className="delivery-analytics__chart-header">
                  <h3>Revenue Trend</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={trends.daily}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                        stroke="var(--color-text-muted)"
                        fontSize={12}
                        interval="preserveStartEnd"
                      />
                      <YAxis
                        stroke="var(--color-text-muted)"
                        fontSize={12}
                        tickFormatter={(value) => formatCurrency(value)}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                        labelFormatter={(value) => new Date(value).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
                        formatter={(value) => [formatCurrency(value), 'Revenue']}
                      />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="var(--color-success)"
                        strokeWidth={3}
                        dot={{ fill: 'var(--color-success)', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {viewMode === 'trends' && (
          <div className="delivery-analytics__panel">
            <div className="delivery-analytics__charts-grid">
              <div className="delivery-analytics__chart-card delivery-analytics__chart-card--wide">
                <div className="delivery-analytics__chart-header">
                  <h3>Daily Shipments Volume</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={trends.daily}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                        stroke="var(--color-text-muted)"
                        fontSize={11}
                        interval="preserveStartEnd"
                      />
                      <YAxis stroke="var(--color-text-muted)" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                        labelFormatter={(value) => new Date(value).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
                      />
                      <Bar dataKey="created" name="Created" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="delivered" name="Delivered" fill="var(--color-success)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="cancelled" name="Cancelled" fill="var(--color-error)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="delivery-analytics__chart-card delivery-analytics__chart-card--wide">
                <div className="delivery-analytics__chart-header">
                  <h3>Weekly Comparison</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={350}>
                    <LineChart data={trends.weekly}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis
                        dataKey="week"
                        stroke="var(--color-text-muted)"
                        fontSize={12}
                      />
                      <YAxis stroke="var(--color-text-muted)" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="shipments"
                        stroke="var(--color-primary)"
                        strokeWidth={3}
                        name="Total Shipments"
                        dot={{ fill: 'var(--color-primary)', strokeWidth: 2, r: 4 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="delivered"
                        stroke="var(--color-success)"
                        strokeWidth={3}
                        name="Delivered"
                        dot={{ fill: 'var(--color-success)', strokeWidth: 2, r: 4 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="var(--color-warning)"
                        strokeWidth={3}
                        name="Revenue (₹)"
                        dot={{ fill: 'var(--color-warning)', strokeWidth: 2, r: 4 }}
                        yAxisId="right"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="delivery-analytics__chart-card">
                <div className="delivery-analytics__chart-header">
                  <h3>Average Delivery Time Trend</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={trends.daily}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                        stroke="var(--color-text-muted)"
                        fontSize={11}
                        interval="preserveStartEnd"
                      />
                      <YAxis stroke="var(--color-text-muted)" fontSize={12} tickFormatter={(v) => `${v}h`} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                        formatter={(value) => [`${value}h`, 'Avg Time']}
                      />
                      <Line
                        type="monotone"
                        dataKey="avgDeliveryTime"
                        stroke="var(--color-purple)"
                        strokeWidth={3}
                        dot={{ fill: 'var(--color-purple)', strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="delivery-analytics__chart-card">
                <div className="delivery-analytics__chart-header">
                  <h3>On-Time Delivery Rate</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={trends.daily}>
                      <defs>
                        <linearGradient id="colorOnTime" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--color-success)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="var(--color-success)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                        stroke="var(--color-text-muted)"
                        fontSize={11}
                        interval="preserveStartEnd"
                      />
                      <YAxis stroke="var(--color-text-muted)" fontSize={12} tickFormatter={(v) => `${v}%`} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                        formatter={(value) => [`${value}%`, 'On-Time']}
                      />
                      <Area
                        type="monotone"
                        dataKey="onTimeRate"
                        stroke="var(--color-success)"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorOnTime)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {viewMode === 'partners' && (
          <div className="delivery-analytics__panel">
            <div className="delivery-analytics__charts-grid">
              <div className="delivery-analytics__chart-card delivery-analytics__chart-card--wide">
                <div className="delivery-analytics__chart-header">
                  <h3>Partner Performance Overview</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={partnerPerformance.slice(0, 15)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis
                        dataKey="name"
                        stroke="var(--color-text-muted)"
                        fontSize={11}
                        interval={0}
                        tickLine={false}
                      />
                      <YAxis stroke="var(--color-text-muted)" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                      />
                      <Legend />
                      <Bar dataKey="totalShipments" name="Total Shipments" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="completedShipments" name="Completed" fill="var(--color-success)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="cancelledShipments" name="Cancelled" fill="var(--color-error)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="delivery-analytics__chart-card">
                <div className="delivery-analytics__chart-header">
                  <h3>Partner Ratings Distribution</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={partnerPerformance.slice(0, 10).sort((a, b) => b.avgRating - a.avgRating)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} vertical />
                      <XAxis type="number" stroke="var(--color-text-muted)" fontSize={12} domain={[0, 5]} />
                      <YAxis
                        dataKey="name"
                        type="category"
                        stroke="var(--color-text-muted)"
                        fontSize={11}
                        width={120}
                        interval={0}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                        formatter={(value) => [value.toFixed(1), 'Rating']}
                      />
                      <Bar
                        dataKey="avgRating"
                        name="Avg Rating"
                        fill="var(--color-warning)"
                        radius={[0, 4, 4, 0]}
                        layout="vertical"
                      >
                        {partnerPerformance.slice(0, 10).sort((a, b) => b.avgRating - a.avgRating).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill="var(--color-warning)" />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="delivery-analytics__chart-card">
                <div className="delivery-analytics__chart-header">
                  <h3>Partner Earnings</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={partnerPerformance.slice(0, 8).map((p, i) => ({
                          name: p.name,
                          value: p.totalEarnings,
                          color: STATUS_COLORS[Object.keys(STATUS_COLORS)[i % Object.keys(STATUS_COLORS).length]],
                        }))}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {partnerPerformance.slice(0, 8).map((_, i) => (
                          <Cell key={`cell-${i}`} fill={STATUS_COLORS[Object.keys(STATUS_COLORS)[i % Object.keys(STATUS_COLORS).length]]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                        formatter={(value) => [formatCurrency(value), 'Earnings']}
                      />
                      <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" iconSize={10} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {viewMode === 'charges' && (
          <div className="delivery-analytics__panel">
            <div className="delivery-analytics__charts-grid">
              <div className="delivery-analytics__chart-card delivery-analytics__chart-card--wide">
                <div className="delivery-analytics__chart-header">
                  <h3>Delivery Charges by Distance</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={chargeAnalytics.byDistance}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis
                        dataKey="range"
                        stroke="var(--color-text-muted)"
                        fontSize={11}
                        interval={0}
                        tickLine={false}
                      />
                      <YAxis stroke="var(--color-text-muted)" fontSize={12} tickFormatter={(v) => formatCurrency(v)} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                        formatter={(value, name) => name === 'count' ? [value, 'Shipments'] : [formatCurrency(value), name]}
                      />
                      <Legend />
                      <Bar dataKey="avgCharge" name="Avg Charge" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="totalRevenue" name="Total Revenue" fill="var(--color-success)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="delivery-analytics__chart-card">
                <div className="delivery-analytics__chart-header">
                  <h3>Charges by Weight</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chargeAnalytics.byWeight}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} vertical />
                      <XAxis type="number" stroke="var(--color-text-muted)" fontSize={12} />
                      <YAxis
                        dataKey="range"
                        type="category"
                        stroke="var(--color-text-muted)"
                        fontSize={11}
                        width={100}
                        interval={0}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                        formatter={(value) => [formatCurrency(value), 'Avg Charge']}
                      />
                      <Bar
                        dataKey="avgCharge"
                        name="Avg Charge"
                        fill="var(--color-secondary)"
                        radius={[0, 4, 4, 0]}
                        layout="vertical"
                      >
                        {chargeAnalytics.byWeight.map((_, i) => (
                          <Cell key={`cell-${i}`} fill="var(--color-secondary)" />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="delivery-analytics__chart-card">
                <div className="delivery-analytics__chart-header">
                  <h3>Charges by Service Type</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={chargeAnalytics.byServiceType.map((s, i) => ({
                          name: s.type,
                          value: s.totalRevenue,
                          color: STATUS_COLORS[Object.keys(STATUS_COLORS)[i % Object.keys(STATUS_COLORS).length]],
                        }))}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {chargeAnalytics.byServiceType.map((_, i) => (
                          <Cell key={`cell-${i}`} fill={STATUS_COLORS[Object.keys(STATUS_COLORS)[i % Object.keys(STATUS_COLORS).length]]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                        formatter={(value) => [formatCurrency(value), 'Revenue']}
                      />
                      <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" iconSize={10} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="delivery-analytics__chart-card delivery-analytics__chart-card--wide">
                <div className="delivery-analytics__chart-header">
                  <h3>Monthly Revenue Trend</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chargeAnalytics.monthlyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                      <XAxis dataKey="month" stroke="var(--color-text-muted)" fontSize={12} />
                      <YAxis stroke="var(--color-text-muted)" fontSize={12} tickFormatter={(v) => formatCurrency(v)} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                        formatter={(value) => [formatCurrency(value), 'Revenue']}
                      />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="var(--color-success)"
                        strokeWidth={3}
                        dot={{ fill: 'var(--color-success)', strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {viewMode === 'status' && (
          <div className="delivery-analytics__panel">
            <div className="delivery-analytics__charts-grid">
              <div className="delivery-analytics__chart-card delivery-analytics__chart-card--wide">
                <div className="delivery-analytics__chart-header">
                  <h3>Status Flow Funnel</h3>
                </div>
                <div className="delivery-analytics__chart-container" style={{ height: 400 }}>
                  <div className="delivery-analytics__funnel">
                    {[
                      { status: 'pending', label: 'Pending', count: statusDist.find(s => s.status === 'pending')?.count || 0 },
                      { status: 'assigned', label: 'Assigned', count: statusDist.find(s => s.status === 'assigned')?.count || 0 },
                      { status: 'picked_up', label: 'Picked Up', count: statusDist.find(s => s.status === 'picked_up')?.count || 0 },
                      { status: 'in_transit', label: 'In Transit', count: statusDist.find(s => s.status === 'in_transit')?.count || 0 },
                      { status: 'out_for_delivery', label: 'Out for Delivery', count: statusDist.find(s => s.status === 'out_for_delivery')?.count || 0 },
                      { status: 'delivered', label: 'Delivered', count: statusDist.find(s => s.status === 'delivered')?.count || 0 },
                    ].map((step, index) => {
                      const maxCount = Math.max(...statusDist.map(s => s.count));
                      const width = maxCount > 0 ? (step.count / maxCount) * 100 : 0;
                      return (
                        <div key={step.status} className="delivery-analytics__funnel-step">
                          <div
                            className="delivery-analytics__funnel-bar"
                            style={{
                              width: `${width}%`,
                              backgroundColor: STATUS_COLORS[step.status] || '#888',
                            }}
                          >
                            <span className="delivery-analytics__funnel-label">{step.label}</span>
                            <span className="delivery-analytics__funnel-count">{step.count}</span>
                          </div>
                          <div className="delivery-analytics__funnel-conversion">
                            {index > 0 && (
                              <>
                                {statusDist.find(s => s.status === step.status)?.count && statusDist.find(s => s.status === ['pending', 'assigned', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'][index - 1])?.count ? (
                                  `${Math.round((statusDist.find(s => s.status === step.status)?.count / statusDist.find(s => s.status === ['pending', 'assigned', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'][index - 1])?.count) * 100)}%`
                                ) : 'N/A'}
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="delivery-analytics__chart-card">
                <div className="delivery-analytics__chart-header">
                  <h3>Cancellation Reasons</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Customer Cancelled', value: shipments.filter(s => s.status === 'cancelled' && s.cancellationReason?.includes('customer')).length },
                          { name: 'Partner Issue', value: shipments.filter(s => s.status === 'cancelled' && s.cancellationReason?.includes('partner')).length },
                          { name: 'Address Issue', value: shipments.filter(s => s.status === 'cancelled' && s.cancellationReason?.includes('address')).length },
                          { name: 'Payment Failed', value: shipments.filter(s => s.status === 'cancelled' && s.cancellationReason?.includes('payment')).length },
                          { name: 'Other', value: shipments.filter(s => s.status === 'cancelled' && !s.cancellationReason).length },
                        ].filter(d => d.value > 0)}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {['var(--color-error)', 'var(--color-warning)', 'var(--color-primary)', 'var(--color-secondary)', 'var(--color-text-muted)'].map((c, i) => (
                          <Cell key={`cell-${i}`} fill={c} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                      />
                      <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" iconSize={10} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="delivery-analytics__chart-card">
                <div className="delivery-analytics__chart-header">
                  <h3>Delivery Time Buckets</h3>
                </div>
                <div className="delivery-analytics__chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={[
                      { range: '< 2h', count: shipments.filter(s => s.status === 'delivered' && s.actualDeliveryTime && s.pickupTime && (new Date(s.actualDeliveryTime) - new Date(s.pickupTime)) / (1000 * 60 * 60) < 2).length },
                      { range: '2-4h', count: shipments.filter(s => s.status === 'delivered' && s.actualDeliveryTime && s.pickupTime && (new Date(s.actualDeliveryTime) - new Date(s.pickupTime)) / (1000 * 60 * 60) >= 2 && (new Date(s.actualDeliveryTime) - new Date(s.pickupTime)) / (1000 * 60 * 60) < 4).length },
                      { range: '4-8h', count: shipments.filter(s => s.status === 'delivered' && s.actualDeliveryTime && s.pickupTime && (new Date(s.actualDeliveryTime) - new Date(s.pickupTime)) / (1000 * 60 * 60) >= 4 && (new Date(s.actualDeliveryTime) - new Date(s.pickupTime)) / (1000 * 60 * 60) < 8).length },
                      { range: '8-24h', count: shipments.filter(s => s.status === 'delivered' && s.actualDeliveryTime && s.pickupTime && (new Date(s.actualDeliveryTime) - new Date(s.pickupTime)) / (1000 * 60 * 60) >= 8 && (new Date(s.actualDeliveryTime) - new Date(s.pickupTime)) / (1000 * 60 * 60) < 24).length },
                      { range: '> 24h', count: shipments.filter(s => s.status === 'delivered' && s.actualDeliveryTime && s.pickupTime && (new Date(s.actualDeliveryTime) - new Date(s.pickupTime)) / (1000 * 60 * 60) >= 24).length },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} vertical />
                      <XAxis type="number" stroke="var(--color-text-muted)" fontSize={12} />
                      <YAxis
                        dataKey="range"
                        type="category"
                        stroke="var(--color-text-muted)"
                        fontSize={11}
                        width={60}
                        interval={0}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                      />
                      <Bar
                        dataKey="count"
                        name="Deliveries"
                        fill="var(--color-primary)"
                        radius={[0, 4, 4, 0]}
                        layout="vertical"
                      >
                        {['< 2h', '2-4h', '4-8h', '8-24h', '> 24h'].map((_, i) => (
                          <Cell key={`cell-${i}`} fill="var(--color-primary)" />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DeliveryAnalytics;