import { useContext } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCartPlus, Truck, Gift, CheckCircle, X } from 'lucide-react';
import { CartContext } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import '../../pages/Checkout.css';

const OrderSummary = ({ subtotal, delivery, discount, total, formattedSubtotal, formattedTotal, bulkSavings = 0 }) => {
  const { items } = useContext(CartContext);
  const { t } = useLanguage();

  return (
    <motion.div
      className="order-summary-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h2>{t('pages.checkout.orderSummary')}</h2>

      {/* Subtotal */}
      <div className="summary-item">
        <span>{t('pages.checkout.subtotal')}</span>
        <span>{formattedSubtotal}</span>
      </div>

      {bulkSavings > 0 && (
        <div className="summary-item discount-item">
          <span>{t('special.bulkSavings')}</span>
          <span>₹{Number(bulkSavings).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
        </div>
      )}

      {/* Delivery Charges */}
      <div className="summary-item">
        <span>{t('pages.checkout.deliveryCharges')}</span>
        <span>₹{delivery}</span>
      </div>

      {/* Discount */}
      {discount > 0 ? (
        <div className="summary-item discount-item">
          <span>{t('pages.checkout.discount')}</span>
          <span>-₹{discount}</span>
        </div>
      ) : (
        <div className="summary-item" style={{ display: 'none' }} />
      )}

      {/* Total */}
      <div className="summary-item final-item">
        <span>{t('pages.checkout.total')}</span>
        <span>{formattedTotal}</span>
      </div>

      {/* Cart count info */}
      {items && items.length > 0 ? (
        <div className="cart-count-info">
          <span>
            <ShoppingCartPlus size={14} /> {t('pages.checkout.items').replace('{count}', String(items.reduce((count, item) => count + (item.quantity || 0), 0)))}
          </span>
        </div>
      ) : null}
    </motion.div>
  );
};

export default OrderSummary;