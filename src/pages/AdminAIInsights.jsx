import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Package,
  DollarSign,
  Calendar,
  Leaf,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Download,
  Filter,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Users,
  BarChart3,
  Warehouse,
  Target,
  IndianRupee,
} from 'lucide-react';
import DemandForecastChart from '../components/ai/DemandForecastChart';
import PriceTrendChart from '../components/ai/PriceTrendChart';
import SeasonalInsights from '../components/ai/SeasonalInsights';
import StockAlertCard from '../components/ai/StockAlertCard';
import SmartRecommendationCard from '../components/ai/SmartRecommendationCard';
import AIInsightCard from '../components/ai/AIInsightCard';
import ForecastFilters from '../components/ai/ForecastFilters';
import AIExplanation from '../components/ai/AIExplanation';
import { generateFarmerDemandForecast, generatePriceTrendAnalysis, generateStockInsights, generateFarmerRecommendations, generateFarmerInsights } from '../utils/demandForecast';
import { generateSeasonalData } from '../utils/recommendationEngine';
import './AdminAIInsights.css';

const AdminAIInsights = ({ farmerId = 'admin-platform', farmerProducts = [] }) => {
  const [timeRange, setTimeRange] = useState('6m');
  const [season, setSeason] = useState('all');
  const [category, setCategory] = useState('all');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [demandForecast, setDemandForecast] = useState(null);
  const [priceTrends, setPriceTrends] = useState(null);
  const [stockAlerts, setStockAlerts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [insights, setInsights] = useState([]);
  const [seasonalData, setSeasonalData] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showExplanation, setShowExplanation] = useState({ demand: false, price: false, stock: false });
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const tabs = [
    { id: 'overview', label: 'Platform Overview', icon: BarChart3 },
    { id: 'demand', label: 'Platform Demand', icon: TrendingUp },
    { id: 'price', label: 'Price Trends', icon: DollarSign },
    { id: 'inventory', label: 'Inventory Health', icon: Warehouse },
    { id: 'revenue', label: 'Revenue Forecast', icon: IndianRupee },
    { id: 'seasonal', label: 'Seasonal Guide', icon: Leaf },
    { id: 'insights', label: 'AI Insights', icon: AlertTriangle },
  ];

  useEffect(() => {
    loadAIData();
  }, [timeRange, season, category]);

  const loadAIData = async () => {
    setIsLoading(true);
    try {
      const products = getMockPlatformProducts();

      const demandData = generateFarmerDemandForecast('admin-platform', products, { timeRange, season, category });
      const priceData = generatePriceTrendAnalysis(products, { timeRange, season, category });
      const stockData = generateStockInsights('admin-platform', products);
      const recData = generateFarmerRecommendations('admin-platform', products);
      const insightData = generateFarmerInsights('admin-platform', products, demandData, priceData, stockData);
      const seasonal = generateSeasonalData(category !== 'all' ? category : undefined);

      setDemandForecast(demandData);
      setPriceTrends(priceData);
      setStockAlerts(stockData.alerts);
      setRecommendations(recData);
      setInsights(insightData);
      setSeasonalData(seasonal);
    } catch (error) {
      console.error('Error loading AI data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getMockPlatformProducts = () => [
    { id: 'prod-1', name: 'Basmati Rice', variety: 'Pusa Basmati 1121', category: 'Grains', basePrice: 85, unit: 'kg', currentStock: 5000, reorderPoint: 1000, maxStock: 20000, farmerName: 'Multiple Farmers', location: 'Punjab, Haryana', rating: 4.5, reviewCount: 1200, image: null },
    { id: 'prod-2', name: 'Alphonso Mango', variety: 'Ratnagiri Alphonso', category: 'Fruits', basePrice: 350, unit: 'kg', currentStock: 2000, reorderPoint: 500, maxStock: 10000, farmerName: 'Multiple Farmers', location: 'Maharashtra', rating: 4.8, reviewCount: 2000, image: null },
    { id: 'prod-3', name: 'Organic Tomatoes', variety: 'Hybrid Cherry', category: 'Vegetables', basePrice: 45, unit: 'kg', currentStock: 1500, reorderPoint: 300, maxStock: 5000, farmerName: 'Multiple Farmers', location: 'Karnataka, Maharashtra', rating: 4.3, reviewCount: 850, image: null },
    { id: 'prod-4', name: 'Turmeric Powder', variety: 'Lakadong', category: 'Spices', basePrice: 450, unit: 'kg', currentStock: 800, reorderPoint: 200, maxStock: 3000, farmerName: 'Multiple Farmers', location: 'Meghalaya', rating: 4.7, reviewCount: 950, image: null },
    { id: 'prod-5', name: 'Fresh Milk', variety: 'A2 Gir Cow', category: 'Dairy', basePrice: 65, unit: 'liter', currentStock: 1000, reorderPoint: 200, maxStock: 5000, farmerName: 'Multiple Farmers', location: 'Gujarat', rating: 4.6, reviewCount: 1500, image: null },
    { id: 'prod-6', name: 'Wheat Flour', variety: 'Sharbati', category: 'Grains', basePrice: 42, unit: 'kg', currentStock: 8000, reorderPoint: 1500, maxStock: 25000, farmerName: 'Multiple Farmers', location: 'Madhya Pradesh, UP', rating: 4.4, reviewCount: 1100, image: null },
    { id: 'prod-7', name: 'Red Onions', variety: 'Nashik Red', category: 'Vegetables', basePrice: 28, unit: 'kg', currentStock: 3000, reorderPoint: 600, maxStock: 10000, farmerName: 'Multiple Farmers', location: 'Maharashtra', rating: 4.2, reviewCount: 750, image: null },
    { id: 'prod-8', name: 'Kesar Mango', variety: 'Gir Kesar', category: 'Fruits', basePrice: 280, unit: 'kg', currentStock: 1200, reorderPoint: 300, maxStock: 6000, farmerName: 'Multiple Farmers', location: 'Gujarat', rating: 4.6, reviewCount: 800, image: null },
  ];

  const filteredProducts = useMemo(() => {
    let products = getMockPlatformProducts();
    if (category !== 'all') {
      products = products.filter(p => p.category === category);
    }
    return products;
  }, [category]);

  const handleRestock = (alert) => {
    console.log('Platform restock requested:', alert);
    alert(`Platform restock order placed for ${alert.suggestedQuantity} ${alert.product.unit} of ${alert.product.name}`);
  };

  const handleAdjustPrice = (alert) => {
    console.log('Platform price adjustment requested:', alert);
    alert(`${alert.suggestedDiscount}% discount applied to ${alert.product.name} across platform`);
  };

  const handleAction = (alert) => {
    console.log('Platform action requested:', alert);
    alert(`Platform action: ${alert.suggestedAction} for ${alert.product.name}`);
  };

  const handleAddToCart = (product) => {
    console.log('Platform add to cart:', product);
    alert(`Added ${product.name} to procurement list`);
  };

  const handleViewProduct = (product) => {
    console.log('Platform view product:', product);
    alert(`Viewing platform analytics for ${product.name}`);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverviewTab();
      case 'demand':
        return renderDemandTab();
      case 'price':
        return renderPriceTab();
      case 'inventory':
        return renderInventoryTab();
      case 'revenue':
        return renderRevenueTab();
      case 'seasonal':
        return renderSeasonalTab();
      case 'insights':
        return renderInsightsTab();
      default:
        return renderOverviewTab();
    }
  };

  const renderOverviewTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="admin-ai-insights__tab-content"
    >
      <div className="admin-ai-insights__overview-grid">
        <div className="admin-ai-insights__overview-main">
          <div className="admin-ai-insights__kpi-row">
            <div className="admin-ai-insights__kpi-card">
              <TrendingUp className="admin-ai-insights__kpi-icon" size={24} />
              <div>
                <span className="admin-ai-insights__kpi-value">{demandForecast?.platformSummary?.totalProjectedDemand?.toLocaleString() || '12,450'}</span>
                <span className="admin-ai-insights__kpi-label">Total Projected Demand (6mo)</span>
              </div>
            </div>
            <div className="admin-ai-insights__kpi-card">
              <IndianRupee className="admin-ai-insights__kpi-icon" size={24} />
              <div>
                <span className="admin-ai-insights__kpi-value">₹{demandForecast?.platformSummary?.projectedRevenue?.toLocaleString() || '2.4Cr'}</span>
                <span className="admin-ai-insights__kpi-label">Projected Revenue (6mo)</span>
              </div>
            </div>
            <div className="admin-ai-insights__kpi-card">
              <Package className="admin-ai-insights__kpi-icon" size={24} />
              <div>
                <span className="admin-ai-insights__kpi-value">{stockAlerts?.filter(a => ['critical', 'expiring'].includes(a.status)).length || 3}</span>
                <span className="admin-ai-insights__kpi-label">Critical Stock Alerts</span>
              </div>
            </div>
            <div className="admin-ai-insights__kpi-card">
              <Users className="admin-ai-insights__kpi-icon" size={24} />
              <div>
                <span className="admin-ai-insights__kpi-value">{insights?.filter(i => i.priority === 'high' || i.priority === 'critical').length || 5}</span>
                <span className="admin-ai-insights__kpi-label">High Priority Insights</span>
              </div>
            </div>
          </div>

          {demandForecast && (
            <div className="admin-ai-insights__chart-section">
              <div className="admin-ai-insights__chart-header">
                <h3>
                  <TrendingUp className="admin-ai-insights__chart-icon" size={20} />
                  Platform Demand Forecast
                </h3>
                <ForecastFilters
                  compact
                  timeRange={timeRange}
                  onTimeRangeChange={setTimeRange}
                  season={season}
                  onSeasonChange={setSeason}
                  category={category}
                  onCategoryChange={setCategory}
                  forecastType="demand"
                />
              </div>
              <DemandForecastChart
                data={demandForecast}
                height={350}
                showConfidenceInterval={true}
                compact={false}
              />
            </div>
          )}

          {priceTrends && (
            <div className="admin-ai-insights__chart-section">
              <div className="admin-ai-insights__chart-header">
                <h3>
                  <DollarSign className="admin-ai-insights__chart-icon" size={20} />
                  Platform Price Trend Summary
                </h3>
                <ForecastFilters
                  compact
                  timeRange={timeRange}
                  onTimeRangeChange={setTimeRange}
                  season={season}
                  onSeasonChange={setSeason}
                  category={category}
                  onCategoryChange={setCategory}
                  forecastType="price"
                />
              </div>
              <PriceTrendChart
                data={priceTrends}
                height={350}
                showConfidenceInterval={true}
                compact={false}
              />
            </div>
          )}

          {stockAlerts.length > 0 && (
            <div className="admin-ai-insights__chart-section">
              <div className="admin-ai-insights__chart-header">
                <h3>
                  <Warehouse className="admin-ai-insights__chart-icon" size={20} />
                  Critical Inventory Alerts
                </h3>
              </div>
              <div className="admin-ai-insights__alerts-grid">
                {stockAlerts
                  .filter(a => ['critical', 'expiring', 'low'].includes(a.status))
                  .slice(0, 3)
                  .map((alert, index) => (
                    <StockAlertCard
                      key={alert.id}
                      alert={alert}
                      variant="compact"
                      index={index}
                      onRestock={handleRestock}
                      onAdjustPrice={handleAdjustPrice}
                      onAction={handleAction}
                    />
                  ))}
              </div>
            </div>
          )}
        </div>

        <div className="admin-ai-insights__overview-sidebar">
          <div className="admin-ai-insights__sidebar-card">
            <h4>
              <Target className="admin-ai-insights__sidebar-icon" size={18} />
              Top Platform Opportunities
            </h4>
            <div className="admin-ai-insights__rec-list">
              {recommendations.slice(0, 3).map((rec, index) => (
                <SmartRecommendationCard
                  key={`rec-${rec.product.id}`}
                  recommendation={rec}
                  variant="compact"
                  index={index}
                  onAddToCart={handleAddToCart}
                  onViewProduct={handleViewProduct}
                />
              ))}
            </div>
          </div>

          <div className="admin-ai-insights__sidebar-card">
            <h4>
              <Leaf className="admin-ai-insights__sidebar-icon" size={18} />
              Current Season
            </h4>
            {seasonalData && (
              <SeasonalInsights
                category={category !== 'all' ? category : 'Vegetables'}
                compact
                currentSeason={seasonalData.currentSeason}
                seasonalMultiplier={seasonalData.multiplier}
                festivalBoost={seasonalData.festivalBoost}
              />
            )}
          </div>

          <div className="admin-ai-insights__sidebar-card">
            <h4>
              <AlertTriangle className="admin-ai-insights__sidebar-icon" size={18} />
              Priority Platform Insights
            </h4>
            <div className="admin-ai-insights__insights-list">
              {insights
                .filter(i => i.priority === 'high' || i.priority === 'critical')
                .slice(0, 3)
                .map((insight, index) => (
                  <AIInsightCard
                    key={insight.id}
                    insight={insight}
                    variant="compact"
                    index={index}
                  />
                ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderDemandTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="admin-ai-insights__tab-content"
    >
      <div className="admin-ai-insights__demand-page">
        <div className="admin-ai-insights__page-header">
          <div>
            <h2>Platform Demand Forecast Analysis</h2>
            <p>AI-powered demand predictions across all categories and farmers</p>
          </div>
          <div className="admin-ai-insights__page-actions">
            <button className="admin-ai-insights__btn admin-ai-insights__btn--secondary" onClick={loadAIData}>
              <RefreshCw size={16} /> Refresh
            </button>
            <button className="admin-ai-insights__btn admin-ai-insights__btn--primary">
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
          forecastType="demand"
        />

        <div className="admin-ai-insights__charts-container">
          {demandForecast ? (
            <>
              <DemandForecastChart
                data={demandForecast}
                height={500}
                showConfidenceInterval={true}
                showSeasonalBaseline={showAdvanced}
                onExplanationToggle={() => setShowExplanation(prev => ({ ...prev, demand: !prev.demand }))}
                showExplanation={showExplanation.demand}
              />
              {showExplanation.demand && (
                <AIExplanation
                  type="demand"
                  expanded={showExplanation.demand}
                  onToggle={() => setShowExplanation(prev => ({ ...prev, demand: !prev.demand }))}
                />
              )}
            </>
          ) : (
            <div className="admin-ai-insights__loading">
              <RefreshCw className="admin-ai-insights__loading-spin" size={48} />
              <p>Generating platform demand forecast...</p>
            </div>
          )}

          {filteredProducts.length > 1 && demandForecast && (
            <div className="admin-ai-insights__product-comparison">
              <h3>Category Comparison</h3>
              <div className="admin-ai-insights__comparison-grid">
                {filteredProducts.map((product, index) => {
                  const productForecast = demandForecast.products?.find(p => p.productId === product.id);
                  return productForecast ? (
                    <div key={product.id} className="admin-ai-insights__comparison-card">
                      <h4>{product.name} ({product.category})</h4>
                      <p className="admin-ai-insights__forecast-value">
                        {productForecast.forecastSummary?.nextMonth} {product.unit}/month
                      </p>
                      <p className={`admin-ai-insights__trend ${productForecast.trend}`}>
                        {productForecast.trend === 'rising' ? '📈' : productForecast.trend === 'falling' ? '📉' : '➡️'} {productForecast.trend}
                      </p>
                    </div>
                  ) : null;
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );

  const renderPriceTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="admin-ai-insights__tab-content"
    >
      <div className="admin-ai-insights__price-page">
        <div className="admin-ai-insights__page-header">
          <div>
            <h2>Platform Price Trend Analysis</h2>
            <p>Market price forecasts and procurement recommendations across categories</p>
          </div>
          <div className="admin-ai-insights__page-actions">
            <button className="admin-ai-insights__btn admin-ai-insights__btn--secondary" onClick={loadAIData}>
              <RefreshCw size={16} /> Refresh
            </button>
            <button className="admin-ai-insights__btn admin-ai-insights__btn--primary">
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

        <div className="admin-ai-insights__charts-container">
          {priceTrends && priceTrends.products && priceTrends.products.length > 0 ? (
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
                    trend: productTrend.trend,
                    changePct: productTrend.priceChange / 3,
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
              {showExplanation.price && (
                <AIExplanation
                  type="price"
                  expanded={showExplanation.price}
                  onToggle={() => setShowExplanation(prev => ({ ...prev, price: !prev.price }))}
                />
              )}
            </>
          ) : (
            <div className="admin-ai-insights__loading">
              <RefreshCw className="admin-ai-insights__loading-spin" size={48} />
              <p>Generating platform price trends...</p>
            </div>
          )}

          {priceTrends && priceTrends.alerts && priceTrends.alerts.length > 0 && (
            <div className="admin-ai-insights__price-alerts">
              <h3>Platform Price Alerts</h3>
              <div className="admin-ai-insights__alerts-list">
                {priceTrends.alerts.map((alert) => (
                  <div key={alert.id} className={`admin-ai-insights__alert-item admin-ai-insights__alert-item--${alert.severity}`}>
                    <span className="admin-ai-insights__alert-icon">{alert.icon}</span>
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

  const renderInventoryTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="admin-ai-insights__tab-content"
    >
      <div className="admin-ai-insights__stock-page">
        <div className="admin-ai-insights__page-header">
          <div>
            <h2>Platform Inventory Health</h2>
            <p>Real-time inventory monitoring with AI-powered restock & optimization recommendations</p>
          </div>
          <button className="admin-ai-insights__btn admin-ai-insights__btn--secondary" onClick={loadAIData}>
            <RefreshCw size={16} /> Refresh Alerts
          </button>
        </div>

        <div className="admin-ai-insights__stock-filters">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="admin-ai-insights__filter-select"
          >
            <option value="all">All Categories</option>
            <option value="Vegetables">Vegetables</option>
            <option value="Fruits">Fruits</option>
            <option value="Grains">Grains</option>
            <option value="Pulses">Pulses</option>
            <option value="Spices">Spices</option>
            <option value="Dairy">Dairy</option>
          </select>
        </div>

        <div className="admin-ai-insights__stock-summary">
          <div className="admin-ai-insights__summary-card critical">
            <AlertTriangle size={24} />
            <div>
              <span className="admin-ai-insights__summary-count">
                {stockAlerts.filter(a => a.status === 'critical' || a.status === 'expiring').length}
              </span>
              <span className="admin-ai-insights__summary-label">Critical</span>
            </div>
          </div>
          <div className="admin-ai-insights__summary-card warning">
            <AlertTriangle size={24} />
            <div>
              <span className="admin-ai-insights__summary-count">
                {stockAlerts.filter(a => a.status === 'low' || a.status === 'expiry-warning').length}
              </span>
              <span className="admin-ai-insights__summary-label">Warning</span>
            </div>
          </div>
          <div className="admin-ai-insights__summary-card info">
            <Package size={24} />
            <div>
              <span className="admin-ai-insights__summary-count">
                {stockAlerts.filter(a => a.status === 'reorder' || a.status === 'seasonal-low').length}
              </span>
              <span className="admin-ai-insights__summary-label">Reorder Needed</span>
            </div>
          </div>
          <div className="admin-ai-insights__summary-card success">
            <Package size={24} />
            <div>
              <span className="admin-ai-insights__summary-count">
                {stockAlerts.filter(a => a.status === 'healthy').length}
              </span>
              <span className="admin-ai-insights__summary-label">Healthy</span>
            </div>
          </div>
          <div className="admin-ai-insights__summary-card overstock">
            <Warehouse size={24} />
            <div>
              <span className="admin-ai-insights__summary-count">
                {stockAlerts.filter(a => a.status === 'overstock' || a.status === 'slow-moving').length}
              </span>
              <span className="admin-ai-insights__summary-label">Overstock</span>
            </div>
          </div>
        </div>

        <div className="admin-ai-insights__stock-tabs">
          <button
            className={`admin-ai-insights__stock-tab ${activeTab === 'stock-all' ? 'active' : ''}`}
            onClick={() => setActiveTab('stock-all')}
          >
            All Alerts
          </button>
          <button
            className={`admin-ai-insights__stock-tab ${activeTab === 'stock-critical' ? 'active' : ''}`}
            onClick={() => setActiveTab('stock-critical')}
          >
            Critical
          </button>
          <button
            className={`admin-ai-insights__stock-tab ${activeTab === 'stock-expiring' ? 'active' : ''}`}
            onClick={() => setActiveTab('stock-expiring')}
          >
            Expiring
          </button>
          <button
            className={`admin-ai-insights__stock-tab ${activeTab === 'stock-overstock' ? 'active' : ''}`}
            onClick={() => setActiveTab('stock-overstock')}
          >
            Overstock
          </button>
        </div>

        {stockAlerts.length === 0 ? (
          <div className="admin-ai-insights__empty-state">
            <Package size={64} />
            <h3>No Stock Alerts</h3>
            <p>All platform inventory levels are healthy</p>
          </div>
        ) : (
          <div className="admin-ai-insights__stock-grid">
            {stockAlerts
              .filter(alert => {
                switch (activeTab) {
                  case 'stock-critical': return ['critical', 'expiring'].includes(alert.status);
                  case 'stock-expiring': return ['expiring', 'expiry-warning'].includes(alert.status);
                  case 'stock-overstock': return ['overstock', 'slow-moving'].includes(alert.status);
                  default: return true;
                }
              })
              .map((alert, index) => (
                <StockAlertCard
                  key={alert.id}
                  alert={alert}
                  variant="default"
                  index={index}
                  onRestock={handleRestock}
                  onAdjustPrice={handleAdjustPrice}
                  onAction={handleAction}
                  onDismiss={() => console.log('Dismiss:', alert.id)}
                />
              ))}
          </div>
        )}
      </div>
    </motion.div>
  );

  const renderRevenueTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="admin-ai-insights__tab-content"
    >
      <div className="admin-ai-insights__revenue-page">
        <div className="admin-ai-insights__page-header">
          <div>
            <h2>Platform Revenue Forecast</h2>
            <p>AI-powered revenue projections with category breakdown and growth analysis</p>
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
          forecastType="revenue"
        />

        <div className="admin-ai-insights__revenue-grid">
          <div className="admin-ai-insights__revenue-main">
            <div className="admin-ai-insights__chart-section">
              <h3>Revenue Projection (6 Months)</h3>
              <div className="admin-ai-insights__revenue-chart-placeholder">
                <BarChart3 size={64} style={{ color: 'var(--color-primary)', opacity: 0.3 }} />
                <p>Revenue forecast chart - integrates with DemandForecastChart</p>
                <p className="admin-ai-insights__muted">Projected: ₹{demandForecast?.platformSummary?.projectedRevenue?.toLocaleString() || '2.4Cr'} over 6 months</p>
              </div>
            </div>
          </div>

          <div className="admin-ai-insights__revenue-sidebar">
            <div className="admin-ai-insights__sidebar-card">
              <h4>
                <TrendingUp className="admin-ai-insights__sidebar-icon" size={18} />
                Top Revenue Categories
              </h4>
              <div className="admin-ai-insights__category-revenue">
                {['Grains', 'Fruits', 'Vegetables', 'Spices', 'Dairy'].map((cat, i) => (
                  <div key={cat} className="admin-ai-insights__category-row">
                    <span>{cat}</span>
                    <span>₹{(Math.random() * 50 + 10).toFixed(1)}L</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="admin-ai-insights__sidebar-card">
              <h4>
                <Target className="admin-ai-insights__sidebar-icon" size={18} />
                Growth Opportunities
              </h4>
              <div className="admin-ai-insights__growth-list">
                {recommendations.slice(0, 3).map((rec, index) => (
                  <div key={`growth-${rec.product.id}`} className="admin-ai-insights__growth-item">
                    <span className="admin-ai-insights__growth-name">{rec.product.name}</span>
                    <span className="admin-ai-insights__growth-score">{rec.matchScore}% match</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderSeasonalTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="admin-ai-insights__tab-content"
    >
      <div className="admin-ai-insights__seasonal-page">
        <div className="admin-ai-insights__page-header">
          <div>
            <h2>Platform Seasonal Guide</h2>
            <p>AI-powered seasonal insights for platform-wide procurement and inventory planning</p>
          </div>
        </div>

        <div className="admin-ai-insights__seasonal-filters">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="admin-ai-insights__filter-select"
          >
            <option value="all">All Categories</option>
            <option value="Vegetables">Vegetables</option>
            <option value="Fruits">Fruits</option>
            <option value="Grains">Grains</option>
            <option value="Pulses">Pulses</option>
            <option value="Spices">Spices</option>
            <option value="Dairy">Dairy</option>
          </select>
        </div>

        {seasonalData && (
          <SeasonalInsights
            category={category !== 'all' ? category : 'Vegetables'}
            currentSeason={seasonalData.currentSeason}
            seasonalMultiplier={seasonalData.multiplier}
            festivalBoost={seasonalData.festivalBoost}
            forecastMonths={6}
            onViewDetails={() => setActiveTab('demand')}
          />
        )}

        <div className="admin-ai-insights__planting-calendar">
          <h3>Procurement Calendar for {category !== 'all' ? category : 'All Categories'}</h3>
          <div className="admin-ai-insights__calendar-grid">
            {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((month, index) => (
              <div key={`calendar-month-${month}`} className="admin-ai-insights__calendar-month">
                <span className="admin-ai-insights__month-name">{month}</span>
                <span className="admin-ai-insights__month-season">{getSeasonForMonth(index + 1)}</span>
                <div className="admin-ai-insights__month-activities">
                  {getProcurementActivitiesForMonth(category !== 'all' ? category : 'Vegetables', index + 1).map((activity, i) => (
                    <span key={`activity-${month}-${i}`} className="admin-ai-insights__activity-tag">{activity}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderInsightsTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="admin-ai-insights__tab-content"
    >
      <div className="admin-ai-insights__insights-page">
        <div className="admin-ai-insights__page-header">
          <div>
            <h2>Platform AI-Generated Insights</h2>
            <p>Actionable intelligence for platform operations and strategy</p>
          </div>
          <button className="admin-ai-insights__btn admin-ai-insights__btn--secondary" onClick={loadAIData}>
            <RefreshCw size={16} /> Refresh Insights
          </button>
        </div>

        <div className="admin-ai-insights__insights-filters">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="admin-ai-insights__filter-select"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>

        <div className="admin-ai-insights__insights-grid">
          {insights.map((insight, index) => (
            <AIInsightCard
              key={insight.id}
              insight={insight}
              variant="default"
              index={index}
              onAction={() => console.log('Action:', insight.action)}
              onDismiss={() => console.log('Dismiss:', insight.id)}
            />
          ))}
        </div>

        {insights.length === 0 && (
          <div className="admin-ai-insights__empty-state">
            <Brain size={64} />
            <h3>No Insights Available</h3>
            <p>Generate more platform data to get AI insights</p>
          </div>
        )}
      </div>
    </motion.div>
  );

  const getSeasonForMonth = (month) => {
    if (month >= 6 && month <= 10) return 'Kharif';
    if (month >= 11 || month <= 3) return 'Rabi';
    return 'Zaid';
  };

  const getProcurementActivitiesForMonth = (category, month) => {
    const activities = {
      Vegetables: {
        1: ['Procure rabi vegetables', 'Plan spring onion stock'],
        2: ['Prepare for summer procurement', 'Tomato seedling orders'],
        3: ['Procure summer vegetables', 'Holi festival stock prep'],
        4: ['Cucumber/gourd procurement', 'Eid festival prep'],
        5: ['Early summer harvest', 'Monsoon procurement prep'],
        6: ['Kharif vegetable procurement', 'Monsoon planting orders'],
        7: ['Rice procurement', 'Weed management supplies'],
        8: ['Leafy greens procurement', 'Onam festival prep'],
        9: ['Kharif vegetable harvest', 'Navratri stock prep'],
        10: ['Rabi vegetable procurement', 'Diwali festival prep'],
        11: ['Winter vegetable procurement', 'Frost protection supplies'],
        12: ['Winter veg harvest', 'Christmas festival prep'],
      },
      Fruits: {
        1: ['Citrus procurement', 'Pongal festival prep'],
        2: ['Fruit tree supplies', 'Flowering season prep'],
        3: ['Early mango procurement', 'Holi festival prep'],
        4: ['Mango harvest procurement', 'Eid festival prep'],
        5: ['Summer fruit procurement', 'Pre-monsoon care supplies'],
        6: ['Mango sapling orders', 'Monsoon planting'],
        7: ['Orchard maintenance supplies', 'Pest control orders'],
        8: ['Jamun/litchi procurement', 'Onam festival prep'],
        9: ['Post-harvest supplies', 'Navratri prep'],
        10: ['Orchard prep supplies', 'Diwali festival prep'],
        11: ['Citrus sapling orders', 'Winter protection'],
        12: ['Guava procurement', 'Christmas festival prep'],
      },
      Grains: {
        1: ['Rabi grain procurement', 'Pongal festival prep'],
        2: ['Wheat grain monitoring', 'Irrigation supplies'],
        3: ['Wheat harvest procurement', 'Holi festival prep'],
        4: ['Field prep supplies', 'Eid festival prep'],
        5: ['Pre-monsoon supplies', 'Seed procurement'],
        6: ['Kharif grain procurement', 'Monsoon sowing orders'],
        7: ['Rice procurement', 'Water management supplies'],
        8: ['Crop monitoring supplies', 'Onam festival prep'],
        9: ['Kharif grain monitoring', 'Navratri prep'],
        10: ['Kharif grain harvest', 'Diwali festival prep'],
        11: ['Rabi grain procurement', 'Rabi sowing orders'],
        12: ['Wheat monitoring', 'Christmas festival prep'],
      },
      default: {
        1: ['Plan quarterly procurement', 'Pongal festival prep'],
        2: ['Supplier reviews', 'Quality audits'],
        3: ['Holi festival stock', 'Seasonal planning'],
        4: ['Eid festival prep', 'Monsoon readiness'],
        5: ['Pre-monsoon procurement', 'Stock optimization'],
        6: ['Monsoon procurement', 'Farmer onboarding'],
        7: ['Mid-season review', 'Quality checks'],
        8: ['Onam festival prep', 'Inventory audit'],
        9: ['Navratri festival stock', 'Harvest monitoring'],
        10: ['Diwali festival prep', 'Year-end planning'],
        11: ['Winter procurement', 'Supplier contracts'],
        12: ['Christmas festival prep', 'Annual review'],
      },
    };
    return activities[category]?.[month] || activities.default[month];
  };

  return (
    <div className="admin-ai-insights">
      <div className="admin-ai-insights__header">
        <div className="admin-ai-insights__header-left">
          <h1 className="admin-ai-insights__title">
            <Brain className="admin-ai-insights__title-icon" size={28} />
            Platform AI Insights
          </h1>
          <p className="admin-ai-insights__subtitle">Simulated Demo Predictions - Powered by AI for demonstration purposes</p>
        </div>
        <div className="admin-ai-insights__header-right">
          <button className="admin-ai-insights__btn admin-ai-insights__btn--ghost" onClick={loadAIData}>
            <RefreshCw size={18} /> Refresh All
          </button>
        </div>
      </div>

      <div className="admin-ai-insights__tabs" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`admin-ai-insights__tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon className="admin-ai-insights__tab-icon" size={18} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="admin-ai-insights__loading-overlay">
          <RefreshCw className="admin-ai-insights__loading-spin" size={48} />
          <p>Loading platform AI insights...</p>
        </div>
      ) : (
        renderTabContent()
      )}
    </div>
  );
};

export default AdminAIInsights;