import { motion } from 'framer-motion';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Truck, CheckCircle, Home, Package, Clock, QrCode } from 'lucide-react';
import { getStorageItem } from '../utils/storage';
import { getTraceabilityId } from '../utils/traceability';
import './OrderConfirmation.css';

const OrderConfirmation = () => {
  const location = useLocation();
  const order = location.state?.order;
  const navigate = useNavigate();

  // If no order in state, try to get from localStorage
  const savedOrders = getStorageItem('kisansetu_orders', []);
  const savedOrder = order || (Array.isArray(savedOrders) ? savedOrders[0] : null);

  const handleContinueShopping = () => navigate('/marketplace');
  const handleNewOrder = () => navigate('/checkout');

  if (!savedOrder) {
    return (
      <div className="order-confirmation-page">
        <div className="confirmation-container">
          <h2>No recent order found</h2>
          <button className="btn btn-primary" onClick={() => navigate('/marketplace')}>
            <Home size={14} /> Browse Marketplace
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="order-confirmation-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="confirmation-container">
        <motion.div
          className="confirmation-checkmark"
          initial={{ scale: 0, rotation: -45 }}
          animate={{ scale: 1, rotation: 0 }}
          transition={{ type: 'spring', duration: 0.6, delay: 0.2 }}
        >
          <CheckCircle size={80} color="var(--color-primary)" />
        </motion.div>

        <div className="confirmation-details">
          <h2>Order Placed Successfully!</h2>
          <p className="order-id">Order ID: {savedOrder.id}</p>

          <div className="order-summary-mobile">
            <h3>Items Ordered</h3>
            {(Array.isArray(savedOrder.items) ? savedOrder.items : []).map((item) => (
              <div key={item.id} className="conf-item">
                <span className="conf-item-name">{item.name}</span>
                <span className="conf-item-qty">×{item.quantity}</span>
                <span className="conf-item-price">₹{item.price}</span>
              </div>
            ))}
          </div>

          <div className="order-totals">
            <div className="total-row">
              <span>Subtotal</span>
              <span>₹{savedOrder.subtotal}</span>
            </div>
            <div className="total-row">
              <span>Delivery Charges</span>
              <span>₹{savedOrder.delivery}</span>
            </div>
            {savedOrder.discount > 0 && (
              <div className="total-row">
                <span>Discount</span>
                <span>-₹{savedOrder.discount}</span>
              </div>
            )}
            <div className="total-row final">
              <span>Total Paid</span>
              <span>₹{savedOrder.total}</span>
            </div>
          </div>

          <p className="order-status">
            <span className={`status-badge status-${String(savedOrder.status || 'processing').toLowerCase()}`}>
              {savedOrder.status || 'Processing'}
            </span>
          </p>

          <address className="order-address">
            <h4>Delivery Address</h4>
            <p>
              {savedOrder.address?.name}<br />
              {savedOrder.address?.street}<br />
              {savedOrder.address?.city}, {savedOrder.address?.state} - {savedOrder.address?.pincode}<br />
              Phone: {savedOrder.address?.phone}
            </p>
          </address>

          <div className="confirmation-meta">
            <span>
              <Clock size={16} /> Order Placed {
                savedOrder.createdAt ? new Date(savedOrder.createdAt).toLocaleDateString() : 'recently'
              }
            </span>
            <span>
              <Truck size={16} /> Estimated Delivery: 3-5 business days
            </span>
          </div>
        </div>

        <div className="confirmation-actions">
          {savedOrder.items?.[0]?.id && (
            <Link
              to={`/traceability/${getTraceabilityId(savedOrder.items[0].id)}`}
              className="btn btn-outline"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <QrCode size={14} /> Scan to verify
            </Link>
          )}
          <button
            className="btn btn-primary"
            onClick={handleContinueShopping}
            aria-label="Continue shopping"
          >
            <Home size={14} /> Continue Shopping
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleNewOrder}
            aria-label="Place another order"
          >
            <Package size={14} /> New Order
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default OrderConfirmation;