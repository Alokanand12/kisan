import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Heart,
  Leaf,
  Package,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import { useProducts } from '../../context/ProductContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import useCustomerOrders from '../../hooks/useCustomerOrders';
import { getCustomerStorageKey, getMostPurchasedCategories } from '../../utils/customerDashboardData';
import { getStorageItem } from '../../utils/storage';
import { isMarketplaceProductVisible } from '../../utils/productVisibility';
import { getMinimumOrderQuantity } from '../../utils/bulkPricing';

const priceOf = (product) => Number(product.price ?? product.pricePerUnit ?? product.pricePerKg ?? 0);
const available = (product) => isMarketplaceProductVisible(product)
  && product.status !== 'Out of Stock'
  && Number(product.quantity ?? product.stock ?? 1) > 0;

function ProductTile({ product }) {
  const image = product.image && /^https?:\/\//i.test(product.image);
  return (
    <Link className="ks-cd-product-card__image" to={`/product/${encodeURIComponent(product.id)}`} aria-label={`View ${product.name}`}>
      {image ? <img src={product.image} alt="" loading="lazy" /> : <Package size={28} aria-hidden="true" />}
    </Link>
  );
}

export default function Recommendations() {
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { items: wishlist, toggleWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();
  const { addNotification } = useNotifications();
  const orders = useCustomerOrders();
  const [category, setCategory] = useState('All');
  const [notice, setNotice] = useState('');
  const recentKey = getCustomerStorageKey('kisansetu_recently_viewed', user);
  const recentIds = getStorageItem(recentKey, []);
  const availableProducts = useMemo(() => products.filter(available), [products]);

  const purchaseCounts = useMemo(() => {
    const counts = new Map();
    orders.forEach((order) => order.items.forEach((item) => {
      const id = String(item.id);
      counts.set(id, (counts.get(id) || 0) + Number(item.quantity || 0));
    }));
    return counts;
  }, [orders]);
  const categoryCounts = useMemo(() => getMostPurchasedCategories(orders, products), [orders, products]);
  const topCategories = categoryCounts.slice(0, 4);
  const recentProducts = useMemo(
    () => (Array.isArray(recentIds) ? recentIds : [])
      .map((id) => products.find((product) => String(product.id) === String(id)))
      .filter((product) => product && available(product))
      .slice(0, 8),
    [products, recentIds],
  );
  const frequentProducts = useMemo(
    () => availableProducts
      .filter((product) => purchaseCounts.has(String(product.id)))
      .sort((left, right) => (purchaseCounts.get(String(right.id)) || 0) - (purchaseCounts.get(String(left.id)) || 0))
      .slice(0, 8),
    [availableProducts, purchaseCounts],
  );
  const suggestedProducts = useMemo(() => {
    const preferredCategories = new Map(topCategories.map((entry, index) => [entry.category, topCategories.length - index]));
    return availableProducts
      .filter((product) => category === 'All' || product.category === category)
      .sort((left, right) => {
        const categoryDifference = (preferredCategories.get(right.category) || 0) - (preferredCategories.get(left.category) || 0);
        if (categoryDifference) return categoryDifference;
        return Number(right.rating || 0) - Number(left.rating || 0);
      })
      .slice(0, 12);
  }, [availableProducts, category, topCategories]);
  const categories = [...new Set(availableProducts.map((product) => product.category).filter(Boolean))].sort();

  const handleAddToCart = (product) => {
    if (!addToCart(product, getMinimumOrderQuantity(product))) {
      addNotification({ type: 'warning', title: 'Unable to add item', message: `${product.name} is unavailable in the requested quantity.` });
      return;
    }
    addNotification({ type: 'success', title: 'Added to cart', message: product.name });
    setNotice(`${product.name} added to cart.`);
  };

  const handleWishlist = (product) => {
    const wasSaved = isInWishlist(product.id);
    toggleWishlist(product);
    addNotification({
      type: 'wishlist',
      title: wasSaved ? 'Removed from wishlist' : 'Added to wishlist',
      message: product.name,
    });
    setNotice(wasSaved ? 'Removed from your wishlist.' : 'Saved to your wishlist.');
  };

  const renderProducts = (list) => list.length ? (
    <div className="ks-cd-product-grid">
      {list.map((product) => (
        <article className="ks-cd-product-card" key={product.id}>
          <ProductTile product={product} />
          <div className="ks-cd-product-card__body">
            <span className="ks-cd-product-category">{product.category || 'Farm fresh'}</span>
            <Link to={`/product/${encodeURIComponent(product.id)}`} className="ks-cd-product-title">{product.name}</Link>
            <span className="ks-cd-product-farmer">{product.farmerName || 'Local farmer'}</span>
            <div className="ks-cd-product-price"><strong>₹{priceOf(product).toLocaleString('en-IN')}</strong><span>/{product.unit || 'kg'}</span></div>
            <span className="ks-cd-availability"><span /> Available now</span>
            <div className="ks-cd-product-actions">
              <button type="button" className="ks-cd-button ks-cd-button--primary" onClick={() => handleAddToCart(product)}><ShoppingCart size={15} /> Add to cart</button>
              <button type="button" className={`ks-cd-icon-button${isInWishlist(product.id) ? ' is-selected' : ''}`} onClick={() => handleWishlist(product)} aria-label={isInWishlist(product.id) ? 'Remove from wishlist' : 'Save to wishlist'}><Heart size={17} fill={isInWishlist(product.id) ? 'currentColor' : 'none'} /></button>
            </div>
          </div>
        </article>
      ))}
    </div>
  ) : (
    <div className="ks-cd-empty-inline"><Package size={21} /> No matching available products in the current catalog.</div>
  );

  return (
    <div className="ks-cd-page">
      <div className="ks-cd-page-heading">
        <div>
          <span className="ks-cd-eyebrow">PERSONALIZED DISCOVERY</span>
          <h1>Picked for you</h1>
          <p>Suggestions are calculated locally from your order history and the current marketplace catalog.</p>
        </div>
        <span className="ks-cd-demo-label"><Sparkles size={14} /> Local demo recommendations</span>
      </div>
      {notice && <p className="ks-cd-inline-message" role="status">{notice}</p>}

      <section className="ks-cd-panel ks-cd-category-panel">
        <div className="ks-cd-panel-heading">
          <div><span className="ks-cd-eyebrow">SHOP BY INTEREST</span><h2>Categories from your purchases</h2></div>
          <Link to="/marketplace" className="ks-cd-text-link">Marketplace <ArrowUpRight size={15} /></Link>
        </div>
        <div className="ks-cd-category-pills">
          <button type="button" className={category === 'All' ? 'is-active' : ''} onClick={() => setCategory('All')}>All available</button>
          {categories.map((item) => (
            <button type="button" key={item} className={category === item ? 'is-active' : ''} onClick={() => setCategory(item)}>
              <Leaf size={14} /> {item}
              {topCategories.find((entry) => entry.category === item) && <small>{topCategories.find((entry) => entry.category === item).quantity} bought</small>}
            </button>
          ))}
        </div>
      </section>

      {recentProducts.length > 0 && (
        <section className="ks-cd-discovery-section">
          <div className="ks-cd-panel-heading"><div><span className="ks-cd-eyebrow">YOUR BROWSING</span><h2>Recently viewed</h2></div><Link to="/customer-dashboard/recently-viewed" className="ks-cd-text-link">View history <ArrowUpRight size={15} /></Link></div>
          {renderProducts(recentProducts)}
        </section>
      )}

      {frequentProducts.length > 0 && (
        <section className="ks-cd-discovery-section">
          <div className="ks-cd-panel-heading"><div><span className="ks-cd-eyebrow">PAST PURCHASES</span><h2>Frequently purchased</h2></div></div>
          {renderProducts(frequentProducts)}
        </section>
      )}

      <section className="ks-cd-discovery-section">
        <div className="ks-cd-panel-heading"><div><span className="ks-cd-eyebrow">AVAILABLE NOW</span><h2>Explore the catalog</h2></div><span className="ks-cd-footnote">From the current local product catalog</span></div>
        {renderProducts(suggestedProducts)}
      </section>
      {wishlist.length > 0 && <p className="ks-cd-footnote">You have {wishlist.length} saved item{wishlist.length === 1 ? '' : 's'} in your wishlist.</p>}
    </div>
  );
}
