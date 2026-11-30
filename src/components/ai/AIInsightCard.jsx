import React from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Lightbulb,
  Target,
  Clock,
  Zap,
  Leaf,
} from 'lucide-react';
import '../../styles/variables.css';

/**
 * AIInsightCard - Displays a single AI-generated insight with priority, type, and actionable recommendation
 * All predictions are clearly labeled as "Simulated Demo Predictions"
 */
const AIInsightCard = ({
  insight,
  onDismiss,
  onAction,
  showActions = true,
  compact = false,
}) => {
  const getSeverityConfig = (severity) => {
    const configs = {
      critical: {
        icon: AlertTriangle,
        iconColor: 'var(--color-error)',
        bgColor: 'var(--color-error-light)',
        borderColor: 'var(--color-error)',
        label: 'Critical',
        pulse: true,
      },
      high: {
        icon: Zap,
        iconColor: 'var(--color-warning)',
        bgColor: 'var(--color-warning-light)',
        borderColor: 'var(--color-warning)',
        label: 'High',
        pulse: false,
      },
      medium: {
        icon: Lightbulb,
        iconColor: 'var(--color-primary)',
        bgColor: 'var(--color-primary-light)',
        borderColor: 'var(--color-primary)',
        label: 'Medium',
        pulse: false,
      },
      low: {
        icon: Target,
        iconColor: 'var(--color-success)',
        bgColor: 'var(--color-success-light)',
        borderColor: 'var(--color-success)',
        label: 'Low',
        pulse: false,
      },
    };
    return configs[severity] || configs.medium;
  };

  const getTypeConfig = (type) => {
    const configs = {
      opportunity: { icon: TrendingUp, label: 'Opportunity', color: 'var(--color-success)' },
      warning: { icon: TrendingDown, label: 'Warning', color: 'var(--color-error)' },
      seasonal: { icon: Leaf, label: 'Seasonal', color: 'var(--color-primary)' },
      'demand-surge': { icon: Zap, label: 'Demand Surge', color: 'var(--color-warning)' },
      'stock-critical': { icon: AlertTriangle, label: 'Stock Critical', color: 'var(--color-error)' },
      'expiry-warning': { icon: Clock, label: 'Expiry Warning', color: 'var(--color-error)' },
      overstock: { icon: TrendingDown, label: 'Overstock', color: 'var(--color-info)' },
      'slow-moving': { icon: Clock, label: 'Slow Moving', color: 'var(--color-text-muted)' },
      'price-surge': { icon: TrendingUp, label: 'Price Surge', color: 'var(--color-warning)' },
      'price-drop': { icon: TrendingDown, label: 'Price Drop', color: 'var(--color-success)' },
      'seasonal-transition': { icon: Leaf, label: 'Seasonal Transition', color: 'var(--color-primary)' },
    };
    return configs[type] || { icon: Lightbulb, label: 'Insight', color: 'var(--color-primary)' };
  };

  const severityConfig = getSeverityConfig(insight.severity);
  const typeConfig = getTypeConfig(insight.type);
  const IconComponent = severityConfig.icon;
  const TypeIconComponent = typeConfig.icon;

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="ai-insight-card ai-insight-card--compact"
        style={{
          borderLeft: `4px solid ${severityConfig.borderColor}`,
          background: severityConfig.bgColor,
        }}
      >
        <div className="ai-insight-card__header">
          <IconComponent
            className="ai-insight-card__severity-icon"
            style={{ color: severityConfig.iconColor }}
            size={16}
          />
          <span className="ai-insight-card__type-badge" style={{ background: typeConfig.color }}>
            <TypeIconComponent size={10} />
            {typeConfig.label}
          </span>
          {onDismiss && (
            <button
              className="ai-insight-card__dismiss"
              onClick={onDismiss}
              aria-label="Dismiss insight"
            >
              ×
            </button>
          )}
        </div>
        <p className="ai-insight-card__message">{insight.message}</p>
        {showActions && insight.recommendedAction && (
          <button
            className="ai-insight-card__action-btn"
            onClick={() => onAction?.(insight)}
            style={{ borderColor: severityConfig.borderColor, color: severityConfig.borderColor }}
          >
            {insight.recommendedAction}
          </button>
        )}
        <div className="ai-insight-card__demo-badge">Simulated Demo Prediction</div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="ai-insight-card"
      style={{
        borderLeft: `4px solid ${severityConfig.borderColor}`,
        background: severityConfig.bgColor,
      }}
    >
      <div className="ai-insight-card__header">
        <div className="ai-insight-card__severity">
          <IconComponent
            className={`ai-insight-card__severity-icon ${severityConfig.pulse ? 'pulse' : ''}`}
            style={{ color: severityConfig.iconColor }}
            size={20}
          />
          <span
            className="ai-insight-card__severity-label"
            style={{ background: severityConfig.borderColor, color: 'white' }}
          >
            {severityConfig.label}
          </span>
        </div>
        <div className="ai-insight-card__type">
          <span
            className="ai-insight-card__type-badge"
            style={{ background: typeConfig.color, color: 'white' }}
          >
            <TypeIconComponent size={12} />
            {typeConfig.label}
          </span>
        </div>
        {onDismiss && (
          <button
            className="ai-insight-card__dismiss"
            onClick={onDismiss}
            aria-label="Dismiss insight"
          >
            ×
          </button>
        )}
      </div>

      <div className="ai-insight-card__content">
        <p className="ai-insight-card__message">{insight.message}</p>

        {insight.predictedGrowth !== undefined && (
          <div className="ai-insight-card__metric">
            <span className="ai-insight-card__metric-label">Predicted Growth</span>
            <span
              className="ai-insight-card__metric-value"
              style={{ color: insight.predictedGrowth >= 0 ? 'var(--color-success)' : 'var(--color-error)' }}
            >
              {insight.predictedGrowth >= 0 ? '+' : ''}{insight.predictedGrowth}%
            </span>
          </div>
        )}

        {insight.daysRemaining !== undefined && (
          <div className="ai-insight-card__metric">
            <span className="ai-insight-card__metric-label">Days Remaining</span>
            <span
              className="ai-insight-card__metric-value"
              style={{ color: insight.daysRemaining <= 5 ? 'var(--color-error)' : 'var(--color-primary)' }}
            >
              {insight.daysRemaining} days
            </span>
          </div>
        )}

        {insight.currentStock !== undefined && insight.reorderPoint !== undefined && (
          <div className="ai-insight-card__metric">
            <span className="ai-insight-card__metric-label">Current / Reorder Point</span>
            <span className="ai-insight-card__metric-value">
              {insight.currentStock} / {insight.reorderPoint}
            </span>
          </div>
        )}

        {insight.suggestedQuantity && insight.suggestedQuantity > 0 && (
          <div className="ai-insight-card__metric">
            <span className="ai-insight-card__metric-label">Suggested Quantity</span>
            <span className="ai-insight-card__metric-value">{insight.suggestedQuantity}</span>
          </div>
        )}

        {insight.estimatedProfit !== undefined && (
          <div className="ai-insight-card__metric">
            <span className="ai-insight-card__metric-label">Est. Profit</span>
            <span className="ai-insight-card__metric-value" style={{ color: 'var(--color-success)' }}>
              ₹{insight.estimatedProfit.toLocaleString()}
            </span>
          </div>
        )}
      </div>

      {showActions && (insight.recommendedAction || insight.action) && (
        <div className="ai-insight-card__actions">
          <button
            className="ai-insight-card__btn ai-insight-card__btn--primary"
            onClick={() => onAction?.(insight)}
            style={{ background: severityConfig.borderColor, borderColor: severityConfig.borderColor }}
          >
            {insight.recommendedAction || insight.action}
          </button>
          {insight.suggestedDiscount && (
            <button
              className="ai-insight-card__btn ai-insight-card__btn--secondary"
              onClick={() => onAction?.({ ...insight, action: 'apply-discount' })}
            >
              Apply {insight.suggestedDiscount}% Discount
            </button>
          )}
        </div>
      )}

      <div className="ai-insight-card__footer">
        <span className="ai-insight-card__demo-badge">
          <span className="ai-insight-card__demo-dot" /> Simulated Demo Prediction
        </span>
        {insight.timestamp && (
          <span className="ai-insight-card__timestamp">
            {new Date(insight.timestamp).toLocaleString()}
          </span>
        )}
      </div>
    </motion.div>
  );
};

export default AIInsightCard;