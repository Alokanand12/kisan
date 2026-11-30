import { motion } from 'framer-motion';
import './AdminStatCard.css';

function AdminStatCard({ title, value, change, changeType, icon: Icon, trend, children, className = '' }) {
  const isPositive = changeType === 'positive';
  const isNegative = changeType === 'negative';

  return (
    <motion.div
      className={`admin-stat-card ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      <div className="admin-stat-card__header">
        <div className="admin-stat-card__title">{title}</div>
        {Icon && (
          <div className="admin-stat-card__icon" aria-hidden="true">
            <Icon size={24} />
          </div>
        )}
      </div>
      <div className="admin-stat-card__value">{value}</div>
      {(change || trend) && (
        <div className="admin-stat-card__change">
          {trend && (
            <div className="admin-stat-card__trend" aria-hidden="true">
              {trend.map((point, i) => (
                <div
                  key={i}
                  className="admin-stat-card__trend-point"
                  style={{ height: `${Math.max(20, point * 100)}%` }}
                />
              ))}
            </div>
          )}
          {change && (
            <span className={`admin-stat-card__change-value ${isPositive ? 'positive' : ''} ${isNegative ? 'negative' : ''}`}>
              {isPositive && '↑ '}{isNegative && '↓ '}{change}
            </span>
          )}
        </div>
      )}
      {children && <div className="admin-stat-card__children">{children}</div>}
    </motion.div>
  );
}

export default AdminStatCard;