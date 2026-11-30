import { useContext, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, X, Check, Home, MapPin, User, Building, Mail, Phone, CreditCard, Shield, Calendar, Clock, ShoppingCartPlus, Wifi } from 'lucide-react';
import { CartContext } from '../../context/CartContext';
import { AddressContext } from '../../context/AddressContext';
import { NotificationContext } from '../../context/NotificationContext';
import { v4 as uuidv4 } from 'uuid';
import '../../pages/Checkout.css';

const PaymentMethod = ({ onPlaceOrder, hasItems }) => {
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
    const defaultAddr = getDefaultAddress();
    if (!defaultAddr) {
      addNotification({
        title: 'No Address',
        message: 'Please select or add a delivery address first.',
        type: 'error',
      });
      return;
    }

    // Validate cart
    if (!hasItems || !items || items.length === 0) {
      addNotification({
        title: 'Empty Cart',
        message: 'Your cart is empty. Add products before placing an order.',
        type: 'error',
      });
      return;
    }

    setIsProcessing(true);

    // Simulate order placement
    setTimeout(() => {
      const orderId = `ORD-${Math.random().toString(36).substr(2, 8).toUpperCase()}`;

      addNotification({
        title: 'Order Placed!',
        message: `Your order ${orderId} has been placed successfully.`,
        type: 'success',
      });

      // Reset state
      setIsProcessing(false);
      setPaymentMethod('cod');

      // Call the parent's onPlaceOrder if available
      if (onPlaceOrder) {
        onPlaceOrder();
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
      <h3>Payment Method</h3>

      {addresses && addresses.length > 0 ? (
        <p className="payment-instruction">
          Deliver to: {getDefaultAddress().name}
        </p>
      ) : (
        <p className="payment-instruction">
          Please add a delivery address first.
        </p>
      )}

      {/* Cash on Delivery */}
      <div
        className="payment-option"
        onClick={() => setPaymentMethod('cod')}
        role="radio"
        aria-checked={paymentMethod === 'cod'}
        tabIndex={0}
      >
        <div className="payment-option-icon">
          <CreditCard size={20} />
        </div>
        <div className="payment-option-text">
          <h4>Cash on Delivery</h4>
          <p>
            Pay cash on delivery. No upfront payment required.
          </p>
        </div>
      </div>

      {/* Online Payment (Demo) */}
      <div
        className="payment-option"
        onClick={() => setPaymentMethod('online')}
        role="radio"
        aria-checked={paymentMethod === 'online'}
        tabIndex={0}
      >
        <div className="payment-option-icon">
          <Wifi size={20} />
        </div>
        <div className="payment-option-text">
          <h4>Online Payment (Demo)</h4>
          <p>
            Simulated payment gateway. Card details are not collected.
          </p>
        </div>
      </div>

      {paymentMethod === 'online' && !hasItems && (
        <p className="online-payment-warning">
          Add items to your cart before proceeding with online payment.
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
            <Clock size={16} /> Placing order...
          </>
        ) : (
          <>
            <ShoppingCartPlus size={14} /> Place Order
          </>
        )}
      </button>

      {/* Demo notice */}
      <p className="demo-notice">
        <Shield size={12} /> This is a simulated demo order. No real money is transferred.
      </p>
    </motion.div>
  );
};

export default PaymentMethod;