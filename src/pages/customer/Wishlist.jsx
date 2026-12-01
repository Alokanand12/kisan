import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Heart,
  Package,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useProducts } from '../../context/ProductContext';
import { useNotifications } from '../../context/NotificationContext';
import { isMarketplaceProductVisible } from '../../utils/productVisibility';

const priceOf = (product) => Number(product.price ?? product.pricePerUnit ?? product.pricePerKg ?? 0);
const isAvailable = (product) => isMarketplaceProductVisible(product)
  && product.status !== 'Out of Stock'
  && Number(product.quantity ?? product.stock ?? 1) > 0;

function ProductImage({ product }) {
  return product.image && /^https?:\/\//i.test(product.image)
    ? <img src={product.image} alt={product.name} loading="lazy" />
    : <Package size={28} aria-hidden="true" />;
}

export default function Wishlist() {
  const { items, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { products } = useProducts();
  const { addNotification } = useNotifications();
  const [message, setMessage] = useState('');
  const resolvedItems = useMemo(() => items.map((saved) => {
    const current = products.find((product) => String(product.id) === String(saved.id));
    return current ? { ...saved, ...current } : saved;
  }), [items, products]);

  const handleAddToCart = (product) => {
    if (!isAvailable(product)) return;
    const quantity = Math.max(1, Number(product.minimumOrderQuantity ?? product.minOrderQuantity) || 1);
    if (!addToCart(product, quantity)) {
      addNotification({
        type: 'warning',
        title: 'Unable to add to cart',
        message: `Check the minimum order quantity and available stock for ${product.name}.`,
      });
      return;
    }
    addNotification({ type: 'success', title: 'Added to cart', message: product.name });
  };

  const handleShare = async () => {
    const list = resolvedItems.map((product) => `${product.name} — ₹${priceOf(product)}/${product.unit || 'kg'}`).join('\n');
    try {
      await navigator.clipboard.writeText(`My KisanSetu wishlist\n${list}`);
      setMessage('Wishlist copied to clipboard.');
    } catch {
      setMessage('Clipboard access is unavailable in this browser.');
    }
  };

  return (
    <div className="ks-cd-page">
      <div className="ks-cd-page-heading">
        <div>
          <span className="ks-cd-eyebrow">SAVED PRODUCTS</span>
          <h1>My wishlist</h1>
          <p>{resolvedItems.length} saved product{resolvedItems.length === 1 ? '' : 's'} from the shared marketplace catalog.</p>
        </div>
        <div className="ks-cd-heading-actions">
          {resolvedItems.length > 0 && (
            <>
              <button type="button" className="ks-cd-button ks-cd-button--outline" onClick={handleShare}>Share list</button>
              <button type="button" className="ks-cd-button ks-cd-button--outline" onClick={clearWishlist}><Trash2 size={16} /> Clear list</button>
            </>
          )}
          <Link className="ks-cd-button ks-cd-button--primary" to="/marketplace"><ShoppingCart size={17} /> Find products</Link>
        </div>
      </div>
      {message && <p className="ks-cd-inline-message" role="status">{message}</p>}

      {resolvedItems.length ? (
        <div className="ks-cd-product-grid">
          {resolvedItems.map((product) => {
            const available = isAvailable(product);
            return (
              <article className="ks-cd-product-card" key={product.id}>
                <Link to={`/product/${encodeURIComponent(product.id)}`} className="ks-cd-product-card__image">
                  <ProductImage product={product} />
                  {!available && <span className="ks-cd-product-ribbon">Out of stock</span>}
                </Link>
                <div className="ks-cd-product-card__body">
                  <span className="ks-cd-product-category">{product.category || 'Farm fresh'}</span>
                  <Link to={`/product/${encodeURIComponent(product.id)}`} className="ks-cd-product-title">{product.name}</Link>
                  <span className="ks-cd-product-farmer">{product.farmerName || product.farmer || 'Local farmer'}</span>
                  <div className="ks-cd-product-price">
                    <strong>₹{priceOf(product).toLocaleString('en-IN')}</strong>
                    <span>/{product.unit || 'kg'}</span>
                  </div>
                  {available
                    ? <span className="ks-cd-availability"><span /> Available in marketplace</span>
                    : <span className="ks-cd-availability is-unavailable"><span /> Currently unavailable</span>}
                  <div className="ks-cd-product-actions">
                    <button type="button" className="ks-cd-button ks-cd-button--primary" onClick={() => handleAddToCart(product)} disabled={!available}>
                      <ShoppingCart size={16} /> Add to cart
                    </button>
                    <button type="button" className="ks-cd-icon-button" aria-label={`Remove ${product.name} from wishlist`} onClick={() => removeFromWishlist(product.id)}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="ks-cd-panel ks-cd-empty-state">
          <span className="ks-cd-empty-state__icon"><Heart size={25} /></span>
          <h2>Your wishlist is empty</h2>
          <p>Save products from the marketplace and they’ll stay here for this customer account.</p>
          <Link className="ks-cd-button ks-cd-button--primary" to="/marketplace">Explore products</Link>
        </section>
      )}

      {resolvedItems.some((product) => !isAvailable(product)) && (
        <p className="ks-cd-notice"><AlertCircle size={16} /> Availability reflects the current shared product catalog. Wishlist alerts are local demo notifications only.</p>
      )}
    </div>
  );
}
