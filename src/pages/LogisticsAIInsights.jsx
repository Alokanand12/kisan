import { useState, useMemo } from 'react';
import { useLogistics } from '../context/LogisticsContext';
import { motion, AnimatePresence } from 'framer-motion';
import './LogisticsAIInsights.css';

const tabConfig = [
  { id: 'overview', label: 'Overview' },
  { id: 'demand-forecast', label: 'Demand Forecast' },
  { id: 'price-trends', label: 'Price Trends' },
  { id: 'partner-capacity', label: 'Partner Capacity' },
  { id: 'route-optimization', label: 'Route Optimization' },
  { id: 'cost-analysis', label: 'Cost Analysis' },
  { id: 'ai-insights', label: 'AI Insights' },
];

function Tab({ id, label, isActive, onClick }) {
  return (
    <button
      role="tab"
      aria-selected={isActive}
      aria-controls={`panel-${id}`}
      id={`tab-${id}`}
      className={`ks-ai-tab ${isActive ? 'active' : ''}`}
      onClick={() => onClick(id)}
    >
      {label}
    </button>
  );
}

function OverviewTab({ analytics }) {
  return (
    <div className="ks-ai-tab-content">
      <div className="ks-ai-insights__demo-badge">Demo Data</div>
      <h3>Logistics Overview</h3>
      <div className="ks-ai-stats-grid">
        <div className="ks-ai-stat-card">
          <span className="ks-ai-stat-value">{analytics?.total || 0}</span>
          <span className="ks-ai-stat-label">Total Shipments</span>
        </div>
        <div className="ks-ai-stat-card">
          <span className="ks-ai-stat-value">{analytics?.delivered || 0}</span>
          <span className="ks-ai-stat-label">Delivered</span>
        </div>
        <div className="ks-ai-stat-card">
          <span className="ks-ai-stat-value">{analytics?.inTransit || 0}</span>
          <span className="ks-ai-stat-label">In Transit</span>
        </div>
        <div className="ks-ai-stat-card">
          <span className="ks-ai-stat-value">₹{analytics?.totalRevenue?.toLocaleString() || '0'}</span>
          <span className="ks-ai-stat-label">Revenue</span>
        </div>
      </div>
      <div className="ks-ai-insights__demo-badge">Demo Predictions</div>
      <p><strong>AI Prediction:</strong> Delivery volume expected to increase by 15% next week due to seasonal demand.</p>
    </div>
  );
}

function DemandForecastTab({ analytics, shipments }) {
  const forecastData = useMemo(() => {
    const monthly = {};
    shipments?.forEach(s => {
      const month = new Date(s.createdAt).toISOString().slice(0, 7);
      monthly[month] = (monthly[month] || 0) + 1;
    });
    return Object.entries(monthly).map(([month, count]) => ({ month, count }));
  }, [shipments]);

  return (
    <div className="ks-ai-tab-content">
      <div className="ks-ai-insights__demo-badge">Demo Data</div>
      <h3>Demand Forecast</h3>
      <div className="ks-ai-insights__demo-badge">Demo Predictions</div>
      <p><strong>AI Prediction:</strong> Based on 30-day trends, peak demand expected on Fridays. Average weekly shipments: {analytics?.delivered || 0 + analytics?.inTransit || 0}.</p>
      <p><strong>Recommended Action:</strong> Increase delivery partner capacity by 20% for Friday-Sunday window.</p>
    </div>
  );
}

function PriceTrendsTab() {
  return (
    <div className="ks-ai-tab-content">
      <div className="ks-ai-insights__demo-badge">Demo Data</div>
      <h3>Price Trends</h3>
      <div className="ks-ai-insights__demo-badge">Demo Predictions</div>
      <p><strong>AI Analysis:</strong> Perishable goods show 8% price volatility. Recommended optimal delivery window: 8AM-10AM.</p>
      <p><strong>Seasonal Factor:</strong> Winter crops showing stable prices with minimal premium.</p>
    </div>
  );
}

function PartnerCapacityTab({ deliveryPartners }) {
  const partnerStats = useMemo(() => {
    return deliveryPartners?.map(p => ({
      id: p.id,
      name: p.name,
      totalDeliveries: p.totalDeliveries,
      successRate: p.totalDeliveries > 0 ? (p.successfulDeliveries / p.totalDeliveries) * 100 : 0,
      avgTime: p.avgDeliveryTime,
      earnings: p.earnings?.total || 0,
    }));
  }, [deliveryPartners]);

  return (
    <div className="ks-ai-tab-content">
      <div className="ks-ai-insights__demo-badge">Demo Data</div>
      <h3>Partner Capacity</h3>
      <div className="ks-ai-insights__demo-badge">Demo Predictions</div>
      <p><strong>AI Recommendation:</strong> 3 partners at 80%+ capacity. Redistribute 10-15% load from Rajesh Kumar to new recruits.</p>
      <table className="ks-ai-partners-table">
        <thead>
          <tr>
            <th>Partner</th>
            <th>Load</th>
            <th>Success Rate</th>
            <th>Avg Time</th>
          </tr>
        </thead>
        <tbody>
          {partnerStats?.slice(0, 5).map(p => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.totalDeliveries}</td>
              <td>{p.successRate.toFixed(1)}%</td>
              <td>{p.avgTime}m</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RouteOptimizationTab({ shipments }) {
  const routeAnalysis = useMemo(() => {
    const zones = {};
    shipments?.forEach(s => {
      const zone = s.deliveryAddress.split(',')[0] || 'Unknown';
      zones[zone] = (zones[zone] || 0) + 1;
    });
    return Object.entries(zones)
      .map(([zone, count]) => ({ zone, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [shipments]);

  return (
    <div className="ks-ai-tab-content">
      <div className="ks-ai-insights__demo-badge">Demo Data</div>
      <h3>Route Optimization</h3>
      <div className="ks-ai-insights__demo-badge">Demo Predictions</div>
      <p><strong>AI Suggestion:</strong> Cluster 12 shipments in Ahmedabad area. Bundle delivery window: 10AM-2PM for 15% cost reduction.</p>
      <div className="ks-ai-route-zones">
        {routeAnalysis?.map(r => (
          <div key={r.zone} className="ks-ai-route-zone">
            <span>{r.zone}</span>
            <span>{r.count} shipments</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CostAnalysisTab({ shipments, deliveryCharges }) {
  const costData = useMemo(() => {
    const totalRevenue = shipments?.reduce((sum, s) => sum + (s.total || 0), 0) || 0;
    const totalDelivery = shipments?.reduce((sum, s) => sum + (s.deliveryCharge || 0), 0) || 0;
    const totalTax = shipments?.reduce((sum, s) => sum + (s.tax || 0), 0) || 0;
    const avgCostPerShipment = totalDelivery / (shipments?.length || 1);
    const avgMargin = shipments?.length > 0
      ? ((totalRevenue - totalDelivery - totalTax) / totalRevenue) * 100
      : 0;

    return {
      totalRevenue,
      totalDelivery,
      totalTax,
      avgCostPerShipment,
      avgMargin,
    };
  }, [shipments, deliveryCharges]);

  return (
    <div className="ks-ai-tab-content">
      <div className="ks-ai-insights__demo-badge">Demo Data</div>
      <h3>Cost Analysis</h3>
      <div className="ks-ai-insights__demo-badge">Demo Predictions</div>
      <p><strong>AI Projection:</strong> Delivery costs trending down 5% after partner optimization. Projected Q4 margin: 22.5%.</p>
      <div className="ks-ai-stats-grid">
        <div className="ks-ai-stat-card">
          <span className="ks-ai-stat-value">₹{costData.totalRevenue.toLocaleString()}</span>
          <span className="ks-ai-stat-label">Revenue</span>
        </div>
        <div className="ks-ai-stat-card">
          <span className="ks-ai-stat-value">₹{costData.totalDelivery.toLocaleString()}</span>
          <span className="ks-ai-stat-label">Delivery Costs</span>
        </div>
        <div className="ks-ai-stat-card">
          <span className="ks-ai-stat-value">₹{costData.totalTax.toLocaleString()}</span>
          <span className="ks-ai-stat-label">Taxes</span>
        </div>
        <div className="ks-ai-stat-card">
          <span className="ks-ai-stat-value">{costData.avgMargin.toFixed(1)}%</span>
          <span className="ks-ai-stat-label">Avg Margin</span>
        </div>
      </div>
    </div>
  );
}

function AIInsightsTab({ analytics, shipments, deliveryPartners }) {
  return (
    <div className="ks-ai-tab-content">
      <div className="ks-ai-insights__demo-badge">Demo Data</div>
      <h3>AI Insights</h3>
      <div className="ks-ai-insights__demo-badge">Demo Predictions</div>
      <div className="ks-ai-insights__insights-list">
        <div className="ks-ai-insight-item">
          <h4>🎯 Optimization Opportunity</h4>
          <p>Route bundling could save ₹{Math.round((shipments?.length || 0) * 45)} weekly. Implement zone-based batching.</p>
        </div>
        <div className="ks-ai-insight-item">
          <h4>📊 Performance Note</h4>
          <p>On-time delivery rate: {analytics?.onTimeRate || 0}%. Target: 95%. Consider dynamic ETAs.</p>
        </div>
        <div className="ks-ai-insight-item">
          <h4>⚡ Efficiency Suggestion</h4>
          <p>Reduce failed deliveries by 12%: Add OTP verification for high-risk areas.</p>
        </div>
      </div>
    </div>
  );
}

function LogisticsAIInsights() {
  const [activeTab, setActiveTab] = useState('overview');
  const { shipments, deliveryPartners, getAnalytics } = useLogistics();
  const analytics = getAnalytics();

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab analytics={analytics} />;
      case 'demand-forecast':
        return <DemandForecastTab analytics={analytics} shipments={shipments} />;
      case 'price-trends':
        return <PriceTrendsTab />;
      case 'partner-capacity':
        return <PartnerCapacityTab deliveryPartners={deliveryPartners} />;
      case 'route-optimization':
        return <RouteOptimizationTab shipments={shipments} />;
      case 'cost-analysis':
        return <CostAnalysisTab shipments={shipments} deliveryCharges={analytics?.deliveryCharges} />;
      case 'ai-insights':
        return <AIInsightsTab analytics={analytics} shipments={shipments} deliveryPartners={deliveryPartners} />;
      default:
        return <OverviewTab analytics={analytics} />;
    }
  };

  return (
    <section className="ks-ai-insights">
      <h2 className="ks-ai-insights__title">Logistics AI Insights</h2>

      <div className="ks-ai-insights__tabs" role="tablist">
        {tabConfig.map((tab) => (
          <Tab
            key={tab.id}
            id={tab.id}
            label={tab.label}
            isActive={activeTab === tab.id}
            onClick={handleTabChange}
          />
        ))}
      </div>

      <AnimatePresence initial={false}>
        <motion.div
          key={activeTab}
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {renderTabContent()}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

export default LogisticsAIInsights;