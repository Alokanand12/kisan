import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  AlertCircle,
  Clock,
  TrendingDown,
  TrendingUp,
  Package,
  MinusCircle,
  PlusCircle,
  Info,
  ArrowRight,
  RotateCcw,
  Zap,
  Leaf,
  Calendar,
} from 'lucide-react';
import '../../styles/variables.css';

/**
 * StockAlertCard - Displays stock status alerts and inventory recommendations
 * All predictions are clearly labeled as "Simulated Demo Predictions"
 */
const StockAlertCard = ({
  alert,
  onDismiss,
  onAction,
  onRestock,
  onAdjustPrice,
  showActions = true,
  compact = false,
  variant = 'default', // 'default', 'compact', 'list'
  index = 0,
}) => {
  const { product, status, currentStock, reorderPoint, maxStock, daysUntilStockout, daysUntilExpiry, wasteRisk, suggestedAction, suggestedQuantity, suggestedDiscount, trend, expiryDate, batchNumber } = alert;

  // Fallback for missing product data
  const safeProduct = product || {
    name: 'Unknown Product',
    variety: 'N/A',
    category: 'N/A',
    farmerName: 'Unknown Farmer',
    unit: 'kg',
    image: null,
  };

  const getStatusConfig = (status) => {
    const configs = {
      'critical': {
        icon: AlertCircle,
        iconColor: 'var(--color-error)',
        bgColor: 'var(--color-error-light)',
        borderColor: 'var(--color-error)',
        label: 'Critical Stock',
        pulse: true,
        severity: 'critical',
      },
      'low': {
        icon: AlertTriangle,
        iconColor: 'var(--color-warning)',
        bgColor: 'var(--color-warning-light)',
        borderColor: 'var(--color-warning)',
        label: 'Low Stock',
        pulse: false,
        severity: 'high',
      },
      'reorder': {
        icon: Package,
        iconColor: 'var(--color-primary)',
        bgColor: 'var(--color-primary-light)',
        borderColor: 'var(--color-primary)',
        label: 'Reorder Needed',
        pulse: false,
        severity: 'medium',
      },
      'expiring': {
        icon: Clock,
        iconColor: 'var(--color-error)',
        bgColor: 'var(--color-error-light)',
        borderColor: 'var(--color-error)',
        label: 'Expiring Soon',
        pulse: true,
        severity: 'critical',
      },
      'expiry-warning': {
        icon: Clock,
        iconColor: 'var(--color-warning)',
        bgColor: 'var(--color-warning-light)',
        borderColor: 'var(--color-warning)',
        label: 'Expiry Warning',
        pulse: false,
        severity: 'high',
      },
      'overstock': {
        icon: TrendingDown,
        iconColor: 'var(--color-info)',
        bgColor: 'var(--color-info-light)',
        borderColor: 'var(--color-info)',
        label: 'Overstocked',
        pulse: false,
        severity: 'medium',
      },
      'slow-moving': {
        icon: RotateCcw,
        iconColor: 'var(--color-text-muted)',
        bgColor: 'var(--color-bg)',
        borderColor: 'var(--color-border)',
        label: 'Slow Moving',
        pulse: false,
        severity: 'low',
      },
      'healthy': {
        icon: PlusCircle,
        iconColor: 'var(--color-success)',
        bgColor: 'var(--color-success-light)',
        borderColor: 'var(--color-success)',
        label: 'Healthy Stock',
        pulse: false,
        severity: 'low',
      },
      'seasonal-low': {
        icon: Leaf,
        iconColor: 'var(--color-warning)',
        bgColor: 'var(--color-warning-light)',
        borderColor: 'var(--color-warning)',
        label: 'Seasonal Low',
        pulse: false,
        severity: 'medium',
      },
    };
    return configs[status] || configs.healthy;
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'rising': return <TrendingUp className="stock-alert__trend-icon stock-alert__trend-icon--up" size={12} />;
      case 'falling': return <TrendingDown className="stock-alert__trend-icon stock-alert__trend-icon--down" size={12} />;
      default: return <MinusCircle className="stock-alert__trend-icon stock-alert__trend-icon--stable" size={12} />;
    }
  };

  const config = getStatusConfig(status);
  const StatusIcon = config.icon;

  const formatNumber = (num) => {
    if (!num && num !== 0) return 'N/A';
    return num.toLocaleString();
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getStockPercentage = () => {
    if (!maxStock || maxStock === 0) return 0;
    return Math.min(100, Math.round((currentStock / maxStock) * 100));
  };

  const stockPercent = getStockPercentage();

  if (variant === 'compact') {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.05 }}
        className="stock-alert stock-alert--compact"
        style={{ borderLeftColor: config.borderColor }}
      >
        <div className="stock-alert__header">
          <StatusIcon className="stock-alert__status-icon" style={{ color: config.iconColor }} size={16} />
          <span className="stock-alert__status-label" style={{ color: config.iconColor }}>{config.label}</span>
          {onDismiss && (
            <button className="stock-alert__dismiss" onClick={onDismiss} aria-label="Dismiss alert">×</button>
          )}
        </div>
        <div className="stock-alert__product">
          <h4 className="stock-alert__product-name">{safeProduct.name}</h4>
          <p className="stock-alert__product-variety">{safeProduct.variety}</p>
        </div>
        <div className="stock-alert__metrics">
          <div className="stock-alert__metric">
            <span className="stock-alert__metric-label">Current</span>
            <span className="stock-alert__metric-value">{formatNumber(currentStock)} {safeProduct.unit}</span>
          </div>
          <div className="stock-alert__metric">
            <span className="stock-alert__metric-label">Reorder</span>
            <span className="stock-alert__metric-value">{formatNumber(reorderPoint)} {safeProduct.unit}</span>
          </div>
          {daysUntilStockout && (
            <div className="stock-alert__metric stock-alert__metric--urgent">
              <Clock size={12} /> {daysUntilStockout} days left
            </div>
          )}
          {daysUntilExpiry && (
            <div className="stock-alert__metric stock-alert__metric--urgent">
              <Clock size={12} /> Expires in {daysUntilExpiry} days
            </div>
          )}
        </div>
        {showActions && suggestedAction && (
          <button
            className="stock-alert__action-btn"
            onClick={() => onAction?.(alert)}
            style={{ borderColor: config.borderColor, color: config.borderColor }}
          >
            {suggestedAction}
          </button>
        )}
        <span className="stock-alert__demo-badge">Simulated Demo Prediction</span>
      </motion.div>
    );
  }

  if (variant === 'list') {
    return (
      <motion.tr
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.03 }}
        className="stock-alert stock-alert--list"
        style={{ borderLeft: `4px solid ${config.borderColor}` }}
      >
        <td className="stock-alert__cell">
          <StatusIcon className="stock-alert__status-icon" style={{ color: config.iconColor }} size={16} />
          <span className="stock-alert__status-label" style={{ color: config.iconColor }}>{config.label}</span>
        </td>
        <td className="stock-alert__cell">
          <div className="stock-alert__product-info">
            <span className="stock-alert__product-name">{safeProduct.name}</span>
            <span className="stock-alert__product-variety">{safeProduct.variety}</span>
          </div>
        </td>
        <td className="stock-alert__cell">
          <div className="stock-alert__stock-bar">
            <div
              className="stock-alert__stock-fill"
              style={{
                width: `${stockPercent}%`,
                background: stockPercent < 30 ? 'var(--color-error)' : stockPercent < 60 ? 'var(--color-warning)' : 'var(--color-success)',
              }}
            />
          </div>
          <span className="stock-alert__stock-text">{formatNumber(currentStock)} / {formatNumber(maxStock)} {safeProduct.unit}</span>
        </td>
        <td className="stock-alert__cell">
          {daysUntilStockout ? (
            <span className="stock-alert__days" style={{ color: daysUntilStockout <= 3 ? 'var(--color-error)' : daysUntilStockout <= 7 ? 'var(--color-warning)' : 'var(--color-success)' }}>
              <Clock size={12} /> {daysUntilStockout} days
            </span>
          ) : daysUntilExpiry ? (
            <span className="stock-alert__days" style={{ color: daysUntilExpiry <= 3 ? 'var(--color-error)' : 'var(--color-warning)' }}>
              <Clock size={12} /> {daysUntilExpiry} days
            </span>
          ) : (
            <span className="stock-alert__days">—</span>
          )}
        </td>
        <td className="stock-alert__cell">
          {trend && <span className="stock-alert__trend">{getTrendIcon(trend)} {trend}</span>}
        </td>
        <td className="stock-alert__cell">
          {showActions && (
            <div className="stock-alert__actions">
              {suggestedQuantity && onRestock && (
                <button
                  className="stock-alert__btn stock-alert__btn--restock"
                  onClick={() => onRestock(alert)}
                >
                  <Package size={12} /> Restock {formatNumber(suggestedQuantity)}
                </button>
              )}
              {suggestedDiscount && onAdjustPrice && (
                <button
                  className="stock-alert__btn stock-alert__btn--discount"
                  onClick={() => onAdjustPrice(alert)}
                >
                  <Zap size={12} /> {suggestedDiscount}% Off
                </button>
              )}
              {onAction && suggestedAction && (
                <button
                  className="stock-alert__btn stock-alert__btn--action"
                  onClick={() => onAction(alert)}
                >
                  <ArrowRight size={12} /> {suggestedAction}
                </button>
              )}
            </div>
          )}
        </td>
      </motion.tr>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="stock-alert"
      style={{ borderLeftColor: config.borderColor, background: config.bgColor }}
    >
      <div className="stock-alert__header">
        <div className="stock-alert__status">
          <StatusIcon
            className={`stock-alert__status-icon ${config.pulse ? 'pulse' : ''}`}
            style={{ color: config.iconColor }}
            size={20}
          />
          <span className="stock-alert__status-label" style={{ background: config.borderColor, color: 'white' }}>
            {config.label}
          </span>
          <span className="stock-alert__severity" style={{ background: config.borderColor }}>
            {config.severity.toUpperCase()}
          </span>
        </div>
        {onDismiss && (
          <button className="stock-alert__dismiss" onClick={onDismiss} aria-label="Dismiss alert">×</button>
        )}
      </div>

      <div className="stock-alert__body">
        <div className="stock-alert__product">
          <div className="stock-alert__product-image">
            {safeProduct.image ? (
              <img src={safeProduct.image} alt={safeProduct.name} loading="lazy" />
            ) : (
              <div className="stock-alert__product-placeholder">
                <StatusIcon size={32} style={{ color: config.iconColor }} />
              </div>
            )}
          </div>
          <div className="stock-alert__product-info">
            <h3 className="stock-alert__product-name">{safeProduct.name}</h3>
            <p className="stock-alert__product-variety">{safeProduct.variety}</p>
            <div className="stock-alert__product-meta">
              <span className="stock-alert__category">{safeProduct.category}</span>
              <span className="stock-alert__farmer">by {safeProduct.farmerName}</span>
              {batchNumber && <span className="stock-alert__batch">Batch: {batchNumber}</span>}
            </div>
          </div>
        </div>

        <div className="stock-alert__stock-visual">
          <div className="stock-alert__stock-header">
            <span className="stock-alert__stock-label">Stock Level</span>
            <span className="stock-alert__stock-percent">{stockPercent}%</span>
          </div>
          <div className="stock-alert__stock-bar-container">
            <div className="stock-alert__stock-bar-bg">
              <div
                className="stock-alert__stock-bar-fill"
                style={{
                  width: `${stockPercent}%`,
                  background: stockPercent < 30 ? 'var(--color-error)' : stockPercent < 60 ? 'var(--color-warning)' : 'var(--color-success)',
                }}
              />
              {reorderPoint && maxStock && (
                <div
                  className="stock-alert__reorder-marker"
                  style={{ left: `${Math.min(100, (reorderPoint / maxStock) * 100)}%` }}
                  title={`Reorder Point: ${formatNumber(reorderPoint)}`}
                />
              )}
            </div>
          </div>
          <div className="stock-alert__stock-values">
            <span className="stock-alert__current">Current: {formatNumber(currentStock)} {safeProduct.unit}</span>
            <span className="stock-alert__reorder">Reorder: {formatNumber(reorderPoint)} {safeProduct.unit}</span>
            <span className="stock-alert__max">Max: {formatNumber(maxStock)} {safeProduct.unit}</span>
          </div>
        </div>

        <div className="stock-alert__metrics-grid">
          {daysUntilStockout !== undefined && (
            <div className="stock-alert__metric-card">
              <div className="stock-alert__metric-icon" style={{ color: daysUntilStockout <= 3 ? 'var(--color-error)' : daysUntilStockout <= 7 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                <Clock size={20} />
              </div>
              <div className="stock-alert__metric-info">
                <span className="stock-alert__metric-value-large" style={{ color: daysUntilStockout <= 3 ? 'var(--color-error)' : daysUntilStockout <= 7 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                  {daysUntilStockout}
                </span>
                <span className="stock-alert__metric-label">Days Until Stockout</span>
              </div>
            </div>
          )}
          {daysUntilExpiry !== undefined && (
            <div className="stock-alert__metric-card">
              <div className="stock-alert__metric-icon" style={{ color: daysUntilExpiry <= 3 ? 'var(--color-error)' : 'var(--color-warning)' }}>
                <Clock size={20} />
              </div>
              <div className="stock-alert__metric-info">
                <span className="stock-alert__metric-value-large" style={{ color: daysUntilExpiry <= 3 ? 'var(--color-error)' : 'var(--color-warning)' }}>
                  {daysUntilExpiry}
                </span>
                <span className="stock-alert__metric-label">Days Until Expiry</span>
              </div>
            </div>
          )}
          {expiryDate && (
            <div className="stock-alert__metric-card">
              <div className="stock-alert__metric-icon" style={{ color: 'var(--color-info)' }}>
                <Calendar size={20} />
              </div>
              <div className="stock-alert__metric-info">
                <span className="stock-alert__metric-value-large">{formatDate(expiryDate)}</span>
                <span className="stock-alert__metric-label">Expiry Date</span>
              </div>
            </div>
          )}
          {wasteRisk !== undefined && (
            <div className="stock-alert__metric-card">
              <div className="stock-alert__metric-icon" style={{ color: wasteRisk > 50 ? 'var(--color-error)' : wasteRisk > 25 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                <AlertTriangle size={20} />
              </div>
              <div className="stock-alert__metric-info">
                <span className="stock-alert__metric-value-large" style={{ color: wasteRisk > 50 ? 'var(--color-error)' : wasteRisk > 25 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                  {wasteRisk}%
                </span>
                <span className="stock-alert__metric-label">Waste Risk</span>
              </div>
            </div>
          )}
        </div>

        {trend && (
          <div className="stock-alert__trend-info">
            <span className="stock-alert__trend-label">Demand Trend:</span>
            <span className="stock-alert__trend-value" style={{ color: trend === 'rising' ? 'var(--color-success)' : trend === 'falling' ? 'var(--color-error)' : 'var(--color-text-muted)' }}>
              {getTrendIcon(trend)} {trend.charAt(0).toUpperCase() + trend.slice(1)}
            </span>
          </div>
        )}

        {suggestedAction && (
          <div className="stock-alert__recommendation">
            <Info className="stock-alert__recommendation-icon" size={16} style={{ color: config.iconColor }} />
            <div className="stock-alert__recommendation-content">
              <span className="stock-alert__recommendation-label">Recommended Action:</span>
              <span className="stock-alert__recommendation-text">{suggestedAction}</span>
              {suggestedQuantity && (
                <span className="stock-alert__recommendation-qty">Suggested Quantity: {formatNumber(suggestedQuantity)} {safeProduct.unit}</span>
              )}
            </div>
          </div>
        )}
      </div>

      {showActions && (
        <div className="stock-alert__actions">
          {suggestedQuantity && onRestock && (
            <button
              className="stock-alert__btn stock-alert__btn--primary"
              onClick={() => onRestock(alert)}
              style={{ background: config.borderColor, borderColor: config.borderColor }}
            >
              <Package size={16} /> Restock {formatNumber(suggestedQuantity)} {safeProduct.unit}
            </button>
          )}
          {suggestedDiscount && onAdjustPrice && (
            <button
              className="stock-alert__btn stock-alert__btn--secondary"
              onClick={() => onAdjustPrice(alert)}
            >
              <Zap size={16} /> Apply {suggestedDiscount}% Discount
            </button>
          )}
          {onAction && suggestedAction && (
            <button
              className="stock-alert__btn stock-alert__btn--action"
              onClick={() => onAction(alert)}
            >
              <ArrowRight size={16} /> {suggestedAction}
            </button>
          )}
        </div>
      )}

      <div className="stock-alert__footer">
        <span className="stock-alert__demo-badge">
          <span className="stock-alert__demo-dot" /> Simulated Demo Prediction
        </span>
        {alert.timestamp && (
          <span className="stock-alert__timestamp">
            {new Date(alert.timestamp).toLocaleString()}
          </span>
        )}
      </div>
    </motion.div>
  );
};

export default StockAlertCard;