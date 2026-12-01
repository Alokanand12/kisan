import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock3, Package, ShoppingCart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useProducts } from '../../context/ProductContext';
import { useCart } from '../../context/CartContext';
import { useNotifications } from '../../context/NotificationContext';
import { getCustomerStorageKey } from '../../utils/customerDashboardData';
import { isMarketplaceProductVisible } from '../../utils/productVisibility';
import { getMinimumOrderQuantity } from '../../utils/bulkPricing';

function ProductImage({ product }) {
  return product.image && /^https?:\/\//i.test(product.image)
    ? <img src={product.image} alt="" loading="lazy" />
    : <Package size={28} aria-hidden="true" />;
}

export default function CustomerRecentlyViewed() {
  const { user } = useAuth();
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { addNotification } = useNotifications();
  const storageKey = getCustomerStorageKey('kisansetu_recently_viewed', user);
  const [ids, setIds] = useState([]);
  useEffect(() => {
    const read = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
        setIds(Array.isArray(saved) ? saved : []);
      } catch {
        setIds([]);
      }
    };
    read();
    window.addEventListener('storage', read);
    return () => window.removeEventListener('storage', read);
  }, [storageKey]);
  const viewedProducts = useMemo(
    () => ids.map((id) => products.find((product) => String(product.id) === String(id) && isMarketplaceProductVisible(product))).filter(Boolean),
    [ids, products],
  );

  const handleAdd = (product) => {
    if (!isMarketplaceProductVisible(product) || product.status === 'Out of Stock' || Number(product.quantity ?? product.stock ?? 1) < 1) return;
    if (addToCart(product, getMinimumOrderQuantity(product))) {
      addNotification({ type: 'success', title: 'Added to cart', message: product.name });
    } else {
      addNotification({ type: 'warning', title: 'Unable to add item', message: `${product.name} is unavailable in the requested quantity.` });
    }
  };

  return (
    <div className="ks-cd-page">
      <div className="ks-cd-page-heading"><div><span className="ks-cd-eyebrow">YOUR BROWSING</span><h1>Recently viewed</h1><p>Products viewed on this customer account, resolved from the current marketplace catalog.</p></div></div>
      {viewedProducts.length ? (
        <div className="ks-cd-product-grid">
          {viewedProducts.map((product) => {
            const available = isMarketplaceProductVisible(product) && product.status !== 'Out of Stock' && Number(product.quantity ?? product.stock ?? 1) > 0;
            return (
              <article className="ks-cd-product-card" key={product.id}>
                <Link to={`/product/${encodeURIComponent(product.id)}`} className="ks-cd-product-card__image"><ProductImage product={product} /></Link>
                <div className="ks-cd-product-card__body">
                  <span className="ks-cd-product-category">{product.category || 'Farm fresh'}</span>
                  <Link to={`/product/${encodeURIComponent(product.id)}`} className="ks-cd-product-title">{product.name}</Link>
                  <span className="ks-cd-product-farmer">{product.farmerName || 'Local farmer'}</span>
                  <div className="ks-cd-product-price"><strong>₹{Number(product.price ?? product.pricePerKg ?? product.pricePerUnit ?? 0).toLocaleString('en-IN')}</strong><span>/{product.unit || 'kg'}</span></div>
                  <button type="button" className="ks-cd-button ks-cd-button--primary" disabled={!available} onClick={() => handleAdd(product)}><ShoppingCart size={15} /> {available ? 'Add to cart' : 'Unavailable'}</button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="ks-cd-panel ks-cd-empty-state"><span className="ks-cd-empty-state__icon"><Clock3 size={25} /></span><h2>No recently viewed products</h2><p>Products you open while signed in will appear here.</p><Link className="ks-cd-button ks-cd-button--primary" to="/marketplace">Browse marketplace</Link></section>
      )}
    </div>
  );
}
