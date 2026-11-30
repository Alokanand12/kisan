import { motion } from 'framer-motion';
import { useContext } from 'react';
import { ShoppingCartPlus, Truck, MapPin, User, Heart } from 'lucide-react';
import { CartContext } from '../../context/CartContext';
import '../../pages/Checkout.css';

const CheckoutItems = ({ items, onRemove }) => {
  const { items: cartItems, setItems: setCartItems } = useContext(CartContext);

  // Use passed items or fall back to cart context
  const displayedItems = items || cartItems || [];

  if (!displayedItems || displayedItems.length === 0) return null;

  return (
    <motion.div
      className="checkout-items"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <h3>Your Items</h3>

      {displayedItems.map((item, index) => (
        <motion.div
          key={item.id}
          className="item-row"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.08 }}
        >
          <div className="item-image">
            <img
              src={item.image}
              alt={item.name}
              width={80}
              height={80}
              className="item-thumbnail"
            />
          </div>

          <div className="item-details">
            <div className="item-name">{item.name}</div>
            <div className="item-farmer">
              {item.farmerName ? (
                <span>
                  <User size={12} className="farmer-icon" /> {item.farmerName}
                </span>
              ) : (
                <MapPin size={12} className="farmer-icon" />
              )}
            </div>
          </div>

          <div className="item-qty">
            <button
              className="qty-btn qty-decrease"
              onClick={() => {
                const newQty = item.quantity - 1;
                if (newQty > 0) {
                  setCartItems(prev =>
                    prev.map(i => i.id === item.id ? { ...i, quantity: newQty } : i)
                  );
                } else {
                  setCartItems(prev =>
                    prev.filter(i => i.id !== item.id)
                  );
                }
              }}
            >
              <ShoppingCartPlus size={14} />
            </button>
            <span className="qty-value">{item.quantity}</span>
            <button
              className="qty-btn qty-increase"
              onClick={() => {
                setCartItems(prev =>
                  prev.map(i =>
                    i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
                  )
                );
              }}
            >
              <ShoppingCartPlus size={14} />
            </button>
          </div>

          <div className="item-price">₹{item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0}</div>

          {item.farmerName && (
            <button
              className="item-wishlist-btn"
              title="Add to wishlist"
            >
              <Heart size={14} />
            </button>
          )}
        </motion.div>
      ))}
    </motion.div>
  );
};

export default CheckoutItems;