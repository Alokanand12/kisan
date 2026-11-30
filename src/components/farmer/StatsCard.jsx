import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';

function StatsCard({ title, value, subtitle, icon: Icon, accent = false, change }) {
  return (
    <motion.div
      className="ks-fd-stat-card"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -3 }}
    >
      <div className="ks-fd-stat-card__top">
        <span className="ks-fd-stat-card__title">{title}</span>
        <span
          className={`ks-fd-stat-card__icon ${accent ? 'ks-fd-stat-card__icon--accent' : ''}`}
          aria-hidden="true"
        >
          {Icon && <Icon size={18} />}
        </span>
      </div>
      <div className="ks-fd-stat-card__value">{value}</div>
      <div className="ks-fd-stat-card__foot">
        {change && (
          <span className={`ks-fd-stat-card__change ${change.direction}`}>
            {change.direction === 'up' ? <ArrowUpRight size={14} /> : change.direction === 'down' ? <ArrowDownRight size={14} /> : <Minus size={14} />}
            {change.label}
          </span>
        )}
        {subtitle && <div className="ks-fd-stat-card__sub">{subtitle}</div>}
      </div>
    </motion.div>
  );
}

export default StatsCard;
