import { useContext, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, X, Check, Home, MapPin, User, Building, Mail, Phone, CreditCard, Shield, Calendar, Clock, ShoppingCartPlus, Wifi } from 'lucide-react';
import { CartContext } from '../../context/CartContext';
import { AddressContext } from '../../context/AddressContext';
import { NotificationContext } from '../../context/NotificationContext';
import '../../pages/Checkout.css';
import { useLanguage } from '../../context/LanguageContext';

const PaymentMethod = ({ onPlaceOrder, hasItems, selectedAddress }) => {
  const { t } = useLanguage();
  const { items } = useContext(CartContext);
  const { addresses, getDefaultAddress } = useContext(AddressContext);
  const { addNotification } = useContext(NotificationContext);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePaymentChange = (e) => {
    setPaymentMethod(e.target.value);
  };

  const handlePlaceOrder = () => {
    // Validate address
    const deliveryAddress = selectedAddress || getDefaultAddress();
    if (!deliveryAddress) {
      addNotification({
        title: t('pages.checkout.noAddress'),
        message: t('pages.checkout.addAddressFirst'),
        type: 'error',
      });
      return;
    }

    // Validate cart
    if (!hasItems || !items || items.length === 0) {
      addNotification({
        title: t('pages.checkout.emptyCart'),
        message: t('pages.checkout.emptyCartText'),
        type: 'error',
      });
      return;
    }

    setIsProcessing(true);

    // Simulate order placement
    setTimeout(() => {
      // Reset state
      setIsProcessing(false);
      setPaymentMethod('cod');

      // Call the parent's onPlaceOrder if available
      if (onPlaceOrder) {
        onPlaceOrder(paymentMethod);
      }
    }, 1500);
  };

  return (
    <motion.div
      className="payment-method-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h3>{t('pages.checkout.paymentMethod')}</h3>

      {selectedAddress || (addresses && addresses.length > 0) ? (
        <p className="payment-instruction">
          {t('pages.checkout.deliverTo').replace('{name}', (selectedAddress || getDefaultAddress()).name)}
        </p>
      ) : (
        <p className="payment-instruction">
          {t('pages.checkout.addAddressFirst')}
        </p>
      )}

      {/* Cash on Delivery */}
      <div
        className="payment-option"
        onClick={() => setPaymentMethod('cod')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setPaymentMethod('cod');
          }
        }}
        role="radio"
        aria-checked={paymentMethod === 'cod'}
        tabIndex={0}
      >
        <div className="payment-option-icon">
          <CreditCard size={20} />
        </div>
        <div className="payment-option-text">
          <h4>{t('pages.checkout.cod')}</h4>
          <p>
            {t('pages.checkout.codText')}
          </p>
        </div>
      </div>

      {/* Online Payment (Demo) */}
      <div
        className="payment-option"
        onClick={() => setPaymentMethod('online')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setPaymentMethod('online');
          }
        }}
        role="radio"
        aria-checked={paymentMethod === 'online'}
        tabIndex={0}
      >
        <div className="payment-option-icon">
          <Wifi size={20} />
        </div>
        <div className="payment-option-text">
          <h4>{t('pages.checkout.online')}</h4>
          <p>
            {t('pages.checkout.onlineText')}
          </p>
        </div>
      </div>

      {paymentMethod === 'online' && !hasItems && (
        <p className="online-payment-warning">
          {t('pages.checkout.addItemsOnline')}
        </p>
      )}

      {/* Place Order Button */}
      <button
        className="place-order-btn"
        onClick={handlePlaceOrder}
        disabled={isProcessing || !hasItems || !items || items.length === 0}
      >
        {isProcessing ? (
          <>
            <Clock size={16} /> {t('pages.checkout.placingOrder')}
          </>
        ) : (
          <>
            <ShoppingCartPlus size={14} /> {t('pages.checkout.placeOrder')}
          </>
        )}
      </button>

      {/* Demo notice */}
      <p className="demo-notice">
        <Shield size={12} /> {t('pages.checkout.demoNotice')}
      </p>
    </motion.div>
  );
};

export default PaymentMethod;