import { useState, useMemo, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  TrendingUp,
  AlertTriangle,
  Package,
  DollarSign,
  Leaf,
  Sparkles,
  RefreshCw,
  Download,
} from 'lucide-react';
import DemandForecastChart from '../components/ai/DemandForecastChart';
import PriceTrendChart from '../components/ai/PriceTrendChart';
import SeasonalInsights from '../components/ai/SeasonalInsights';
import StockAlertCard from '../components/ai/StockAlertCard';
import SmartRecommendationCard from '../components/ai/SmartRecommendationCard';
import AIInsightCard from '../components/ai/AIInsightCard';
import ForecastFilters from '../components/ai/ForecastFilters';
import AIExplanation from '../components/ai/AIExplanation';
import AIIntelligenceCenter from '../components/ai/AIIntelligenceCenter';
import { generateFarmerDemandForecast, generatePriceTrendAnalysis, generateStockInsights, generateFarmerRecommendations, generateFarmerInsights } from '../utils/demandForecast';
import { generateSeasonalData } from '../utils/recommendationEngine';
import { downloadAiCsvReport } from '../utils/aiReportExport';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { getFarmerAccountKey, getFarmerProducts } from '../utils/farmerDashboardData';
import './FarmerAIInsights.css';

const FarmerAIInsights = ({ farmerId, farmerProducts }) => {
  const { user } = useAuth();
  const { products: catalogProducts } = useProducts();
  const ownedProducts = useMemo(
    () => farmerProducts ?? getFarmerProducts(catalogProducts, user),
    [farmerProducts, catalogProducts, user],
  );
  const normalizedProducts = useMemo(
    () => ownedProducts.map((product) => {
      const currentStock = Number(product.quantity ?? product.currentStock ?? 0);
      return {
        ...product,
        variety: product.variety || product.name,
        basePrice: Number(product.basePrice ?? product.pricePerUnit ?? product.pricePerKg ?? 0),
        currentStock,
        reorderPoint: Number(product.reorderPoint ?? Math.floor(currentStock * 0.3)),
        maxStock: Number(product.maxStock ?? currentStock * 3),
      };
    }),
    [ownedProducts],
  );
  const effectiveFarmerId = farmerId || getFarmerAccountKey(user);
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
  const [showExplanation, setShowExplanation] = useState({ demand: false, price: false, stock: false });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeTab, setActiveTab] = useState(() => {
    const savedTab = window.sessionStorage.getItem('kisansetu-farmer-ai-tab');
    return ['intelligence', 'overview', 'demand', 'price', 'stock', 'seasonal', 'recommendations', 'insights'].includes(savedTab)
      ? savedTab
      : 'intelligence';
  });
  const [stockFilter, setStockFilter] = useState('all');
  const [recommendationType, setRecommendationType] = useState('all');
  const [insightPriority, setInsightPriority] = useState('all');

  const tabs = [
    { id: 'intelligence', label: 'AI Intelligence Center', icon: Brain },
    { id: 'overview', label: 'Overview', icon: Brain },
    { id: 'demand', label: 'Demand Forecast', icon: TrendingUp },
    { id: 'price', label: 'Price Trends', icon: DollarSign },
    { id: 'stock', label: 'Stock Alerts', icon: Package },
    { id: 'seasonal', label: 'Seasonal Guide', icon: Leaf },
    { id: 'recommendations', label: 'Smart Recommendations', icon: Sparkles },
    { id: 'insights', label: 'AI Insights', icon: AlertTriangle },
  ];

  const loadAIData = useCallback(async () => {
    setLoadError('');
    try {
      const demandData = generateFarmerDemandForecast(effectiveFarmerId, normalizedProducts, { timeRange, season, category });
      const priceData = generatePriceTrendAnalysis(normalizedProducts, { timeRange, season, category });
      const stockData = generateStockInsights(effectiveFarmerId, normalizedProducts);
      const recData = generateFarmerRecommendations(effectiveFarmerId, normalizedProducts);
      const insightData = generateFarmerInsights(effectiveFarmerId, normalizedProducts);
      const seasonal = generateSeasonalData(category !== 'all' ? category : undefined);

      setDemandForecast(demandData);
      setPriceTrends(priceData);
      setStockAlerts(stockData.alerts);
      setRecommendations(recData);
      setInsights(insightData);
      setSeasonalData(seasonal);
    } catch (error) {
      console.error('Error loading AI data:', error);
      setLoadError('Local demo insights could not be calculated. Please retry.');
    } finally {
      setIsLoading(false);
    }
  }, [effectiveFarmerId, normalizedProducts, timeRange, season, category]);

  useEffect(() => {
    loadAIData();
  }, [loadAIData]);

  useEffect(() => {
    window.sessionStorage.setItem('kisansetu-farmer-ai-tab', activeTab);
  }, [activeTab]);

  const filteredProducts = useMemo(() => {
    let products = normalizedProducts;
    if (category !== 'all') {
      products = products.filter(p => p.category === category);
    }
    return products;
  }, [category, normalizedProducts]);
  const filteredStockAlerts = useMemo(
    () => stockAlerts.filter((alert) => category === 'all' || alert.product.category === category),
    [category, stockAlerts],
  );

  const handleRestock = (alert) => {
    window.alert(`SIMULATED AI DEMO: No inventory change was made. Suggested restock: ${alert.suggestedQuantity} ${alert.product.unit} of ${alert.product.name}.`);
  };

  const handleAdjustPrice = (alert) => {
    window.alert(`SIMULATED AI DEMO: No listing price was changed. Illustrative suggestion: ${alert.suggestedDiscount}% for ${alert.product.name}.`);
  };

  const handleAction = (alert) => {
    window.alert(`SIMULATED AI DEMO: This recommendation does not change inventory. Suggestion: ${alert.suggestedAction} for ${alert.product.name}.`);
  };

  const handleAddToCart = (product) => {
    window.alert(`SIMULATED AI DEMO: No cart changes were made for ${product.name}.`);
  };

  const handleViewProduct = (product) => {
    window.alert(`SIMULATED AI DEMO: Product navigation is not available from this recommendation (${product.name}).`);
  };

  const exportDemandReport = () => downloadAiCsvReport(
    `kisansetu-farmer-demand-sample-${timeRange}.csv`,
    (demandForecast || []).map((product) => ({
      demo_notice: 'SIMULATED AI DEMO — Sample data, not live forecasts.',
      crop: product.productName,
      variety: product.variety,
      category: product.category,
      average_monthly_demand: product.avgMonthlyDemand,
      projected_sample_demand: product.totalPredictedDemand,
      next_month_sample_demand: product.forecastSummary?.nextMonth,
      trend: product.trend,
    })),
  );

  const exportPriceReport = () => downloadAiCsvReport(
    `kisansetu-farmer-price-sample-${timeRange}.csv`,
    (priceTrends?.products || []).map((product) => ({
      demo_notice: 'SIMULATED AI DEMO — Sample data, not live forecasts.',
      crop: product.productName,
      variety: product.variety,
      category: product.category,
      current_sample_price: product.currentPrice,
      historical_sample_change_pct: product.priceChange,
      next_month_illustrative_price: product.forecast?.[0]?.predictedPrice,
      next_month_change_pct: product.forecast?.[0]?.changePct,
      trend: product.forecast?.[0]?.trend,
    })),
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'intelligence':
        return <AIIntelligenceCenter />;
      case 'overview':
        return renderOverviewTab();
      case 'demand':
        return renderDemandTab();
      case 'price':
        return renderPriceTab();
      case 'stock':
        return renderStockTab();
      case 'seasonal':
        return renderSeasonalTab();
      case 'recommendations':
        return renderRecommendationsTab();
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
      className="farmer-ai-insights__tab-content"
    >
      <div className="farmer-ai-insights__overview-grid">
        <div className="farmer-ai-insights__overview-main">
          {demandForecast && (
            <div className="farmer-ai-insights__chart-section">
              <div className="farmer-ai-insights__chart-header">
                <h3>
                  <TrendingUp className="farmer-ai-insights__chart-icon" size={20} />
                  Demand Forecast Summary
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
            <div className="farmer-ai-insights__chart-section">
              <div className="farmer-ai-insights__chart-header">
                <h3>
                  <DollarSign className="farmer-ai-insights__chart-icon" size={20} />
                  Price Trend Summary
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
            <div className="farmer-ai-insights__chart-section">
              <div className="farmer-ai-insights__chart-header">
                <h3>
                  <Package className="farmer-ai-insights__chart-icon" size={20} />
                  Critical Stock Alerts
                </h3>
              </div>
              <div className="farmer-ai-insights__alerts-grid">
                {stockAlerts
                  .filter(a => ['critical', 'expiring', 'low'].includes(a.status))
                  .slice(0, 3)
                  .map((alert, index) => (
                    <StockAlertCard
                      key={alert.id || `stock-${alert.productId}`}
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

        <div className="farmer-ai-insights__overview-sidebar">
          <div className="farmer-ai-insights__sidebar-card">
            <h4>
              <Sparkles className="farmer-ai-insights__sidebar-icon" size={18} />
              Top Recommendations
            </h4>
            <div className="farmer-ai-insights__rec-list">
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

          <div className="farmer-ai-insights__sidebar-card">
            <h4>
              <Leaf className="farmer-ai-insights__sidebar-icon" size={18} />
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

          <div className="farmer-ai-insights__sidebar-card">
            <h4>
              <AlertTriangle className="farmer-ai-insights__sidebar-icon" size={18} />
              Priority Insights
            </h4>
            <div className="farmer-ai-insights__insights-list">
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
      className="farmer-ai-insights__tab-content"
    >
      <div className="farmer-ai-insights__demand-page">
        <div className="farmer-ai-insights__page-header">
          <div>
            <h2>Demand Forecast Analysis</h2>
            <p>Sample demand estimates for your products; not verified forecasts.</p>
          </div>
          <div className="farmer-ai-insights__page-actions">
            <button className="farmer-ai-insights__btn farmer-ai-insights__btn--secondary" onClick={loadAIData}>
              <RefreshCw size={16} /> Refresh
            </button>
            <button className="farmer-ai-insights__btn farmer-ai-insights__btn--primary" onClick={exportDemandReport}>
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

        <div className="farmer-ai-insights__charts-container">
          {Array.isArray(demandForecast) ? (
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
          ) : isLoading ? (
            <div className="farmer-ai-insights__loading">
              <RefreshCw className="farmer-ai-insights__loading-spin" size={48} />
              <p>Generating demand forecast...</p>
            </div>
          ) : (
            <div className="farmer-ai-insights__empty">
              <p>{loadError || 'No sample demand data matches the selected filters.'}</p>
            </div>
          )}

          {filteredProducts.length > 1 && demandForecast && (
            <div className="farmer-ai-insights__product-comparison">
              <h3>Product Comparison</h3>
              <div className="farmer-ai-insights__comparison-grid">
                {filteredProducts.map((product) => {
                  const productForecast = demandForecast.find(p => p.productId === product.id);
                  return productForecast ? (
                    <div key={product.id} className="farmer-ai-insights__comparison-card">
                      <h4>{product.name} ({product.variety})</h4>
                      <p className="farmer-ai-insights__forecast-value">
                        {productForecast.forecastSummary?.nextMonth ?? '—'} {product.unit}/month
                      </p>
                      <p className={`farmer-ai-insights__trend ${productForecast.trend}`}>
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
      className="farmer-ai-insights__tab-content"
    >
      <div className="farmer-ai-insights__price-page">
        <div className="farmer-ai-insights__page-header">
          <div>
            <h2>Price Trend Analysis</h2>
            <p>Illustrative sample prices and selling comparisons; not live market data.</p>
          </div>
          <div className="farmer-ai-insights__page-actions">
            <button className="farmer-ai-insights__btn farmer-ai-insights__btn--secondary" onClick={loadAIData}>
              <RefreshCw size={16} /> Refresh
            </button>
            <button className="farmer-ai-insights__btn farmer-ai-insights__btn--primary" onClick={exportPriceReport}>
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

        <div className="farmer-ai-insights__charts-container">
          {priceTrends?.products?.length > 0 ? (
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
              {showExplanation.price && (
                <AIExplanation
                  type="price"
                  expanded={showExplanation.price}
                  onToggle={() => setShowExplanation(prev => ({ ...prev, price: !prev.price }))}
                />
              )}
            </>
          ) : isLoading ? (
            <div className="farmer-ai-insights__loading">
              <RefreshCw className="farmer-ai-insights__loading-spin" size={48} />
              <p>Generating price trends...</p>
            </div>
          ) : (
            <div className="farmer-ai-insights__empty">
              {loadError || 'No sample price data matches the selected filters.'}
            </div>
          )}

          {priceTrends && priceTrends.alerts && priceTrends.alerts.length > 0 && (
            <div className="farmer-ai-insights__price-alerts">
              <h3>Price Alerts</h3>
              <div className="farmer-ai-insights__alerts-list">
                {priceTrends.alerts.map((alert, index) => (
                  <div key={alert.id || `${alert.productId}-${index}`} className={`farmer-ai-insights__alert-item farmer-ai-insights__alert-item--${({ critical: 'high', warning: 'medium', info: 'low' })[alert.severity] || 'low'}`}>
                    <span className="farmer-ai-insights__alert-icon">{alert.icon}</span>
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

  const renderStockTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="farmer-ai-insights__tab-content"
    >
      <div className="farmer-ai-insights__stock-page">
        <div className="farmer-ai-insights__page-header">
          <div>
            <h2>Stock Alerts & Inventory Management</h2>
            <p>Illustrative inventory monitoring with sample restock recommendations</p>
          </div>
          <button className="farmer-ai-insights__btn farmer-ai-insights__btn--secondary" onClick={loadAIData}>
            <RefreshCw size={16} /> Refresh Alerts
          </button>
        </div>

        <div className="farmer-ai-insights__stock-filters">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="farmer-ai-insights__filter-select"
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

        <div className="farmer-ai-insights__stock-summary">
          <div className="farmer-ai-insights__summary-card critical">
            <AlertTriangle size={24} />
            <div>
              <span className="farmer-ai-insights__summary-count">
                {filteredStockAlerts.filter(a => ['out_of_stock', 'critical_low'].includes(a.status)).length}
              </span>
              <span className="farmer-ai-insights__summary-label">Critical</span>
            </div>
          </div>
          <div className="farmer-ai-insights__summary-card warning">
            <AlertTriangle size={24} />
            <div>
              <span className="farmer-ai-insights__summary-count">
                {filteredStockAlerts.filter(a => a.status === 'low_stock').length}
              </span>
              <span className="farmer-ai-insights__summary-label">Warning</span>
            </div>
          </div>
          <div className="farmer-ai-insights__summary-card info">
            <Package size={24} />
            <div>
              <span className="farmer-ai-insights__summary-count">
                {filteredStockAlerts.filter(a => a.status === 'low_stock').length}
              </span>
              <span className="farmer-ai-insights__summary-label">Reorder Needed</span>
            </div>
          </div>
          <div className="farmer-ai-insights__summary-card success">
            <Package size={24} />
            <div>
              <span className="farmer-ai-insights__summary-count">
                {Math.max(0, filteredProducts.length - filteredStockAlerts.length)}
              </span>
              <span className="farmer-ai-insights__summary-label">Healthy</span>
            </div>
          </div>
        </div>

        <div className="farmer-ai-insights__stock-tabs">
          <button
            className={`farmer-ai-insights__stock-tab ${stockFilter === 'all' ? 'active' : ''}`}
            onClick={() => setStockFilter('all')}
          >
            All Alerts
          </button>
          <button
            className={`farmer-ai-insights__stock-tab ${stockFilter === 'critical' ? 'active' : ''}`}
            onClick={() => setStockFilter('critical')}
          >
            Critical
          </button>
          <button
            className={`farmer-ai-insights__stock-tab ${stockFilter === 'expiring' ? 'active' : ''}`}
            onClick={() => setStockFilter('expiring')}
          >
            Low Stock
          </button>
          <button
            className={`farmer-ai-insights__stock-tab ${stockFilter === 'overstock' ? 'active' : ''}`}
            onClick={() => setStockFilter('overstock')}
          >
            Overstock
          </button>
        </div>

        {filteredStockAlerts.length === 0 ? (
          <div className="farmer-ai-insights__empty-state">
            <Package size={64} />
            <h3>No Stock Alerts</h3>
            <p>All your inventory levels are healthy</p>
          </div>
        ) : (
          <div className="farmer-ai-insights__stock-grid">
            {filteredStockAlerts
              .filter(alert => {
                switch (stockFilter) {
                  case 'critical': return ['out_of_stock', 'critical_low'].includes(alert.status);
                  case 'expiring': return alert.status === 'low_stock';
                  case 'overstock': return ['overstocked', 'excess'].includes(alert.status);
                  default: return true;
                }
              })
              .map((alert, index) => (
                <StockAlertCard
                  key={alert.id || `stock-${alert.productId}`}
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

  const renderSeasonalTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="farmer-ai-insights__tab-content"
    >
      <div className="farmer-ai-insights__seasonal-page">
        <div className="farmer-ai-insights__page-header">
          <div>
            <h2>Seasonal Planting & Harvesting Guide</h2>
            <p>Seasonal planning guidance based on sample data; confirm locally before acting.</p>
          </div>
        </div>

        <div className="farmer-ai-insights__seasonal-filters">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="farmer-ai-insights__filter-select"
          >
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
            category={category}
            currentSeason={seasonalData.currentSeason}
            seasonalMultiplier={seasonalData.multiplier}
            festivalBoost={seasonalData.festivalBoost}
            forecastMonths={6}
            onViewDetails={() => setActiveTab('demand')}
          />
        )}

        <div className="farmer-ai-insights__planting-calendar">
          <h3>Planting Calendar for {category}</h3>
          <div className="farmer-ai-insights__calendar-grid">
            {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((month, index) => (
              <div key={month} className="farmer-ai-insights__calendar-month">
                <span className="farmer-ai-insights__month-name">{month}</span>
                <span className="farmer-ai-insights__month-season">{getSeasonForMonth(index + 1)}</span>
                <div className="farmer-ai-insights__month-activities">
                  {getActivitiesForMonth(category, index + 1).map((activity, i) => (
                    <span key={`activity-${month}-${i}`} className="farmer-ai-insights__activity-tag">{activity}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderRecommendationsTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="farmer-ai-insights__tab-content"
    >
      <div className="farmer-ai-insights__recommendations-page">
        <div className="farmer-ai-insights__page-header">
          <div>
            <h2>Smart Recommendations</h2>
            <p>Illustrative suggestions based on your sample product data.</p>
          </div>
        </div>

        <div className="farmer-ai-insights__rec-filters">
          <select
            value={recommendationType}
            onChange={(e) => setRecommendationType(e.target.value)}
            className="farmer-ai-insights__filter-select"
          >
            <option value="all">All Types</option>
            <option value="expansion">Expand Production</option>
            <option value="diversification">Diversify Crops</option>
            <option value="seasonal">Seasonal Opportunities</option>
            <option value="production">Production planning</option>
          </select>
        </div>

        <div className="farmer-ai-insights__rec-carousel">
          {recommendations.filter((rec) => recommendationType === 'all' || rec.type === recommendationType).map((rec, index) => (
            <SmartRecommendationCard
              key={`carousel-${rec.product.id}`}
              recommendation={rec}
              variant="carousel"
              index={index}
              onAddToCart={handleAddToCart}
              onViewProduct={handleViewProduct}
              onDismiss={() => console.log('Dismiss:', rec.product.id)}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );

  const renderInsightsTab = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="farmer-ai-insights__tab-content"
    >
      <div className="farmer-ai-insights__insights-page">
        <div className="farmer-ai-insights__page-header">
          <div>
            <h2>AI-Generated Insights</h2>
            <p>Actionable intelligence for your farming decisions</p>
          </div>
          <button className="farmer-ai-insights__btn farmer-ai-insights__btn--secondary" onClick={loadAIData}>
            <RefreshCw size={16} /> Refresh Insights
          </button>
        </div>

        <div className="farmer-ai-insights__insights-filters">
          <select
            value={insightPriority}
            onChange={(e) => setInsightPriority(e.target.value)}
            className="farmer-ai-insights__filter-select"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>

        <div className="farmer-ai-insights__insights-grid">
          {insights.filter((insight) => insightPriority === 'all' || insight.priority === insightPriority).map((insight, index) => (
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
          <div className="farmer-ai-insights__empty-state">
            <Brain size={64} />
            <h3>No Insights Available</h3>
            <p>Generate more data to get AI insights</p>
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

  const getActivitiesForMonth = (category, month) => {
    const activities = {
      Vegetables: {
        1: ['Harvest rabi vegetables', 'Plant spring onions'],
        2: ['Prepare beds for summer', 'Start tomato seedlings'],
        3: ['Plant summer vegetables', 'Holi festival prep'],
        4: ['Plant cucumber, gourds', 'Eid festival prep'],
        5: ['Harvest early summer', 'Monsoon prep'],
        6: ['Plant kharif vegetables', 'Monsoon planting'],
        7: ['Transplant rice', 'Weed management'],
        8: ['Plant leafy greens', 'Onam festival prep'],
        9: ['Harvest kharif vegetables', 'Navratri prep'],
        10: ['Plant rabi vegetables', 'Diwali festival prep'],
        11: ['Plant winter vegetables', 'Frost protection'],
        12: ['Harvest winter veg', 'Christmas prep'],
      },
      Fruits: {
        1: ['Harvest citrus', 'Pongal prep'],
        2: ['Prune fruit trees', 'Flowering season'],
        3: ['Harvest mango (early)', 'Holi prep'],
        4: ['Harvest mango', 'Eid prep'],
        5: ['Harvest summer fruits', 'Pre-monsoon care'],
        6: ['Plant mango saplings', 'Monsoon planting'],
        7: ['Orchard maintenance', 'Pest control'],
        8: ['Harvest jamun, litchi', 'Onam prep'],
        9: ['Post-harvest care', 'Navratri prep'],
        10: ['Orchard prep', 'Diwali prep'],
        11: ['Plant citrus', 'Winter protection'],
        12: ['Harvest guava', 'Christmas prep'],
      },
      Grains: {
        1: ['Harvest rabi grains', 'Pongal prep'],
        2: ['Wheat grain filling', 'Irrigation critical'],
        3: ['Harvest wheat', 'Holi prep'],
        4: ['Field preparation', 'Eid prep'],
        5: ['Pre-monsoon prep', 'Seed procurement'],
        6: ['Sow kharif grains', 'Monsoon sowing'],
        7: ['Rice transplanting', 'Water management'],
        8: ['Crop monitoring', 'Onam prep'],
        9: ['Kharif grain filling', 'Navratri prep'],
        10: ['Harvest kharif grains', 'Diwali prep'],
        11: ['Sow rabi grains', 'Rabi sowing'],
        12: ['Wheat tillering', 'Christmas prep'],
      },
    };
    return activities[category]?.[month] || ['Consult local officer'];
  };

  return (
    <div className="farmer-ai-insights">
      {activeTab !== 'intelligence' && (
      <div className="farmer-ai-insights__header">
        <div className="farmer-ai-insights__header-left">
          <h1 className="farmer-ai-insights__title">
            <Brain className="farmer-ai-insights__title-icon" size={28} />
            AI Insights Dashboard
          </h1>
          <p className="farmer-ai-insights__subtitle">SIMULATED AI DEMO — illustrative local calculations, not live forecasts or an external AI service.</p>
        </div>
        <div className="farmer-ai-insights__header-right">
          <button className="farmer-ai-insights__btn farmer-ai-insights__btn--ghost" onClick={loadAIData}>
            <RefreshCw size={18} /> Refresh All
          </button>
        </div>
      </div>
      )}

      <div className="farmer-ai-insights__tabs" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`farmer-ai-insights__tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon className="farmer-ai-insights__tab-icon" size={18} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {normalizedProducts.length === 0 && activeTab !== 'intelligence' && (
        <div className="ks-fd-feedback" role="status">
          No farmer listings are available for the legacy product-specific insights. The AI Intelligence Center uses a separate, clearly labeled sample dataset.
        </div>
      )}

      {loadError && (
        <div className="ks-fd-feedback ks-fd-feedback--error" role="alert">
          <span>{loadError}</span>
          <button type="button" onClick={loadAIData}>Retry</button>
        </div>
      )}

      {isLoading ? (
        <div className="farmer-ai-insights__loading-overlay">
          <RefreshCw className="farmer-ai-insights__loading-spin" size={48} />
          <p>Loading AI insights...</p>
        </div>
      ) : (
        renderTabContent()
      )}
    </div>
  );
};

export default FarmerAIInsights;