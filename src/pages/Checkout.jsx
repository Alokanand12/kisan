import { motion } from 'framer-motion';
import { useContext, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { CartContext } from '../context/CartContext';
import { AddressContext } from '../context/AddressContext';
import { NotificationContext } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { validateRequired, validateMobile } from '../utils/validation';
import { getMinimumOrderQuantity } from '../utils/bulkPricing';
import { isMarketplaceProductVisible } from '../utils/productVisibility';
import AddressSelector from '../components/checkout/AddressSelector';
import OrderSummary from '../components/checkout/OrderSummary';
import PaymentMethod from '../components/checkout/PaymentMethod';
import OrderConfirmation from './OrderConfirmation';
import Input from '../components/ui/Input';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { AlertCircle, User, Building, MapPin } from 'lucide-react';
import './Checkout.css';

const Checkout = () => {
  const { t } = useLanguage();
  const { items, setItems } = useContext(CartContext);
  const { products, updateProduct } = useProducts();
  const { addresses, getDefaultAddress } = useContext(AddressContext);
  const navigate = useNavigate();
  const { addNotification } = useContext(NotificationContext);
  const { user } = useAuth();
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [error, setError] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [formData, setFormData] = useState({
    customerName: user?.fullName || user?.name || '',
    customerPhone: user?.mobile || user?.phone || '',
  });
  const [successMsg, setSuccessMsg] = useState('');
  const orderSubmissionRef = useRef(false);

  // Calculate totals from actual cart data
  const calculateTotals = () => {
    if (!items || items.length === 0) return {
      subtotal: 0,
      bulkSavings: 0,
      delivery: 50,
      discount: 0,
      total: 50,
      formattedSubtotal: '₹0',
      formattedTotal: '₹50',
    };

    const subtotal = items.reduce(
      (sum, item) =>
        sum + (item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0) * item.quantity,
      0
    );
    const regularSubtotal = items.reduce(
      (sum, item) => sum + (Number(item.basePrice) || Number(item.price) || 0) * (Number(item.quantity) || 0),
      0,
    );
    const bulkSavings = Math.max(0, regularSubtotal - subtotal);
    const delivery = 50; // Fixed delivery charge
    const discount = 0; // Demo - no discount applied
    const total = subtotal + delivery - discount;

    return {
      subtotal,
      bulkSavings,
      delivery,
      discount,
      total,
      formattedSubtotal: `₹${subtotal}`,
      formattedTotal: `₹${total}`,
    };
  };

  const { subtotal, bulkSavings, total, formattedSubtotal, formattedTotal } = calculateTotals();

  const handleInputChange = (field) => (e) => {
    setFormErrors(prev => ({ ...prev, [field]: '' }));
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  };

  const validateOrder = () => {
    const nextErrors = {};

    if (!validateRequired(formData.customerName)) {
      nextErrors.customerName = t('auth.fullNameRequired');
    }

    if (!validateRequired(formData.customerPhone) || !validateMobile(formData.customerPhone)) {
      nextErrors.customerPhone = t('auth.invalidMobile');
    }

    // Validate: must have items in cart
    if (!items || items.length === 0) {
      nextErrors.cart = 'Your cart is empty. Add items before checkout.';
    }
    const invalidItem = items.find((item) => {
      const currentProduct = products.find((product) => String(product.id) === String(item.id));
      if (!currentProduct || !isMarketplaceProductVisible(currentProduct)
        || String(currentProduct.status || '').toLowerCase() === 'out of stock') return true;
      const minimum = getMinimumOrderQuantity(currentProduct);
      const stock = Math.max(0, Number(currentProduct.stock ?? currentProduct.quantity) || 0);
      const quantity = Number(item.quantity);
      return !Number.isFinite(quantity) || quantity < minimum || quantity > stock;
    });
    if (invalidItem) {
      nextErrors.cart = t('special.cartStockChanged').replace('{product}', invalidItem.name || '');
    }

    // Validate: must have delivery address
    if (!selectedAddress && !getDefaultAddress()) {
      nextErrors.address = 'Please select or add a delivery address.';
    }

    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handlePlaceOrder = async (paymentMethod = 'cod') => {
    if (orderSubmissionRef.current) return;
    orderSubmissionRef.current = true;
    setSuccessMsg('');
    if (!validateOrder()) {
      orderSubmissionRef.current = false;
      return;
    }

    // Generate demo order ID
    const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;

    const defaultAddr = selectedAddress || getDefaultAddress();

    // Save order to localStorage via AddressContext pattern
    const orderData = {
      id: orderId,
      items: items.map((item) => ({
        basePrice: Number(item.basePrice) || Number(item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0),
        id: item.id,
        name: item.name,
        price: item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0,
        quantity: item.quantity,
        bulkDiscountPercent: Number(item.bulkDiscountPercent) || 0,
        bulkSavings: Math.max(0, (
          (Number(item.basePrice) || Number(item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0))
          - Number(item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0)
        ) * Number(item.quantity || 0)),
        farmerName: item.farmerName,
        ownerId: item.ownerId ?? item.farmerId ?? null,
        ownerEmail: item.ownerEmail ?? item.farmerEmail ?? null,
        category: item.category,
        image: item.image,
        unit: item.unit || 'kg',
      })),
      customerId: user?.id || null,
      customerEmail: user?.email || null,
      customerName: formData.customerName || user?.fullName || user?.name || '',
      total,
      subtotal,
      bulkSavings,
      paymentMethod,
      paymentStatus: paymentMethod === 'online' ? 'simulated' : 'pending',
      delivery: 50,
      discount: 0,
      address: {
        name: formData.customerName || defaultAddr.name,
        street: defaultAddr.street,
        city: defaultAddr.city,
        state: defaultAddr.state,
        pincode: defaultAddr.pincode,
        phone: formData.customerPhone || defaultAddr.phone,
      },
      status: 'Processing',
      createdAt: new Date().toISOString(),
      isDemo: true,
    };

    // Save order (we'll store in a simple orders array in localStorage)
    try {
      const existing = localStorage.getItem('kisansetu_orders');
      const savedOrders = existing ? JSON.parse(existing) : [];
      if (!Array.isArray(savedOrders)) {
        throw new TypeError('Saved order history is not an array.');
      }
      savedOrders.unshift(orderData);
      localStorage.setItem('kisansetu_orders', JSON.stringify(savedOrders));
      window.dispatchEvent(new CustomEvent('kisansetu:orders-updated'));
    } catch (e) {
      console.error('Failed to save demo order:', e);
      setError('Your order could not be saved. Please try again.');
      orderSubmissionRef.current = false;
      return;
    }

    items.forEach((item) => {
      const product = products.find((candidate) => String(candidate.id) === String(item.id));
      if (!product) return;
      const remainingStock = Math.max(
        0,
        Number(product.stock ?? product.quantity ?? 0) - Number(item.quantity || 0),
      );
      updateProduct(item.id, {
        stock: remainingStock,
        quantity: remainingStock,
        status: remainingStock === 0 ? 'Out of Stock' : product.status,
      });
    });

    // Clear cart after order
    setItems([]);
    setOrderPlaced(true);

    addNotification({
      title: 'Order Placed!',
      message: `Order ${orderId} has been placed successfully.`,
      type: 'order',
    });

    // Navigate to order confirmation
    setTimeout(() => {
      navigate('/order-confirmation', { state: { order: orderData } });
    }, 2000);
  };

  if (orderPlaced) {
    return (
      <motion.div
        className="checkout-page checkout-success"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <OrderConfirmation />
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        className="checkout-page error-state"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="error-container">
          <div className="error-icon">
            <AlertCircle size={64} />
          </div>
          <h2>Checkout Error</h2>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => setError(null)}>
            OK
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="checkout-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="checkout-container">
        {/* Left: Address & Order Details */}
        <div className="checkout-left">
          {/* Saved Addresses */}
          <AddressSelector
            onAddressSelect={(address) => {
              setSelectedAddress(address);
              setFormData((previous) => ({
                customerName: previous.customerName || address.name || '',
                customerPhone: previous.customerPhone || address.phone || '',
              }));
            }}
            showAddAddress={false}
          />

          {/* Order Details Form */}
          <div className="order-details-card">
            <h3>Order Details</h3>

            {/* Address Selection */}
            <div className="address-selector">
              <h4>Delivery Address</h4>
              {addresses.length === 0 ? (
                <p className="no-address-text">
                  No saved addresses.{' '}
                  <Link to="/customer-dashboard/addresses" className="add-address-link">
                    Add Address
                  </Link>
                </p>
              ) : (
                <div className="address-list">
                  {addresses.map((address) => (
                    <div
                      key={address.id}
                      className={`address-item ${address.isDefault ? 'default-address' : ''}`}
                      onClick={() => setSelectedAddress(address)}
                      aria-current={(selectedAddress || getDefaultAddress())?.id === address.id}
                    >
                      <span className="address-type-icon">
                        {address.type === 'home'
                          ? <User size={16} />
                          : address.type === 'work'
                          ? <Building size={16} />
                          : <MapPin size={16} />
                        }
                      </span>
                      <span className="address-name">{address.name}</span>
                      <span className="address-details">
                        {address.street}, {address.city} {address.pincode}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Customer Info */}
            <div className="customer-info">
              <div className="form-group">
                <Input
                  id="customer-name"
                  label={t('register.fullName')}
                  type="text"
                  value={formData.customerName}
                  onChange={handleInputChange('customerName')}
                  error={formErrors.customerName}
                  required
                />
              </div>

              <div className="form-group">
                <Input
                  id="customer-phone"
                  label="Phone Number"
                  type="tel"
                  value={formData.customerPhone}
                  onChange={handleInputChange('customerPhone')}
                  error={formErrors.customerPhone}
                  required
                />
              </div>
            </div>

            {formErrors.cart && <ErrorMessage message={formErrors.cart} type="error" />}
            {formErrors.address && <ErrorMessage message={formErrors.address} type="error" />}
            {successMsg && <ErrorMessage message={successMsg} type="success" />}
          </div>

          {/* Order Items Summary preview */}
          <div className="order-items-preview">
            <h3>Items ({items.length})</h3>
            {items.map((item) => (
              <div key={item.id} className="preview-item">
                <img
                  src={item.image}
                  alt={item.name}
                  className="preview-item-image"
                />
                <div className="preview-item-info">
                  <span className="preview-item-name">{item.name}</span>
                  <span className="preview-item-qty">
                    ×{item.quantity}
                  </span>
                </div>
                <span className="preview-item-price">
                  ₹{item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="checkout-right">
          <OrderSummary
            subtotal={subtotal}
            bulkSavings={bulkSavings}
            delivery={50}
            discount={0}
            total={total}
            formattedSubtotal={formattedSubtotal}
            formattedTotal={formattedTotal}
          />

          <PaymentMethod
            onPlaceOrder={handlePlaceOrder}
            selectedAddress={selectedAddress}
            hasItems={!!items && items.length > 0}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default Checkout;