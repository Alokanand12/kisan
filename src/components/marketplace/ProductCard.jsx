import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Scale, ShoppingCart, Star } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { applyProductImageFallback } from '../../utils/productImageFallback';

const CATEGORY_KEYS = {
  Vegetables: 'vegetables',
  Fruits: 'fruits',
  Grains: 'grains',
  Pulses: 'pulses',
  Spices: 'spices',
  'Dairy Products': 'dairy',
};

const PRICE_TIERS = [
  { quantity: 10, discount: 5 },
  { quantity: 25, discount: 10 },
];

export function ProductCard({
  product,
  inWishlist,
  onToggleWishlist,
  onAddToCart,
  isComparing = false,
  onToggleCompare,
}) {
  const { t } = useTranslation('marketplace');
  const [quantity, setQuantity] = useState(1);
  const price = Number(product.pricePerUnit ?? product.pricePerKg ?? product.price ?? 0);
  const unit = product.unit || 'kg';
  const location = [product.farmerVillage, product.location].filter(Boolean).join(', ');
  const image = product.image || '';
  const stock = Number(product.quantity ?? product.stock ?? 0);
  const isAvailable =
    product.status?.toLowerCase() !== 'out of stock' &&
    !product.availability?.toLowerCase().includes('out of stock') &&
    (stock > 0 || (product.quantity == null && product.stock == null));
  const wishlistActive = inWishlist?.(product.id) || false;
  const detailPath = `/product/${encodeURIComponent(product.id)}`;
  const activeTier = [...PRICE_TIERS].reverse().find((tier) => quantity >= tier.quantity);
  const estimatedBulkPrice = activeTier
    ? (price * (1 - activeTier.discount / 100)).toFixed(2)
    : null;

  const changeQuantity = (nextQuantity) => {
    const parsed = Number(nextQuantity);
    if (!Number.isFinite(parsed)) return;
    setQuantity(Math.max(1, Math.min(stock || 9999, Math.floor(parsed))));
  };

  const categoryLabel = CATEGORY_KEYS[product.category]
    ? t(CATEGORY_KEYS[product.category])
    : product.category;

  return (
    <article className="marketplace-product-card">
      <div className="product-card-image-wrapper">
        <Link to={detailPath} className="ks-marketplace__image-link" aria-label={`${t('viewProduct')} ${product.name}`}>
          <img
            src={image}
            alt={product.name}
            className="product-card-image"
            loading="lazy"
            decoding="async"
            width="640"
            height="480"
            onError={(event) => applyProductImageFallback(event, product.category, product.name)}
          />
        </Link>
        <div className="ks-marketplace__card-top">
          <span className="ks-marketplace__product-category">{categoryLabel}</span>
          <button
            type="button"
            className={`wishlist-btn ${wishlistActive ? 'active' : ''}`}
            onClick={() => onToggleWishlist?.(product)}
            aria-label={wishlistActive ? t('removeFromWishlist') : t('addToWishlist')}
            aria-pressed={wishlistActive}
          >
            <Heart size={18} fill={wishlistActive ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        </div>
        {(product.organic || product.seasonal) && (
          <div className="ks-marketplace__badges">
            {product.organic && <span>{t('organic')}</span>}
            {product.seasonal && <span>{t('seasonal')}</span>}
          </div>
        )}
      </div>

      <div className="product-info ks-marketplace__card-content">
        <div className="ks-marketplace__product-heading">
          <div>
            <Link to={detailPath} className="product-name ks-marketplace__product-name">
              {product.name}
            </Link>
            {product.variety && <p className="product-variety">{product.variety}</p>}
          </div>
          {typeof product.rating === 'number' && product.rating > 0 && (
            <span className="ks-marketplace__rating">
              <Star size={14} fill="currentColor" aria-hidden="true" />
              {product.rating.toFixed(1)}
              {product.reviewCount > 0 && <small>({product.reviewCount})</small>}
            </span>
          )}
        </div>

        <div className="ks-marketplace__farmer">
          <span><strong>{product.farmerName || t('farmer')}</strong></span>
          {location && (
            <span className="ks-marketplace__farmer-location">
              <MapPin size={13} aria-hidden="true" />{location}
            </span>
          )}
        </div>

        <div className="ks-marketplace__price-row">
          <strong>₹{price.toLocaleString('en-IN')}</strong>
          <span>/{unit}</span>
          <span className={`ks-marketplace__availability ${isAvailable ? 'in-stock' : 'out-of-stock'}`}>
            {isAvailable ? t('inStock') : t('outOfStock')}
          </span>
        </div>

        <div className="ks-marketplace__bulk">
          <label htmlFor={`quantity-${product.id}`}>
            <Scale size={14} aria-hidden="true" />
            {t('quantity')}
          </label>
          <div className="ks-marketplace__quantity-control">
            <button type="button" onClick={() => changeQuantity(quantity - 1)} aria-label={t('decreaseQuantity')} disabled={quantity <= 1}>−</button>
            <input
              id={`quantity-${product.id}`}
              type="number"
              min="1"
              max={stock || undefined}
              value={quantity}
              onChange={(event) => changeQuantity(event.target.value)}
              aria-label={`${t('quantity')} ${product.name}`}
            />
            <button type="button" onClick={() => changeQuantity(quantity + 1)} aria-label={t('increaseQuantity')} disabled={stock > 0 && quantity >= stock}>+</button>
          </div>
          <p>
            {t('bulkTiersIllustrative')}:{' '}
            {PRICE_TIERS.map((tier, index) => (
              <span className={quantity >= tier.quantity ? 'active' : ''} key={tier.quantity}>
                {index > 0 ? ' · ' : ''}{tier.quantity}+ {t('savePercent').replace('{percent}', String(tier.discount))}
              </span>
            ))}
          </p>
          {estimatedBulkPrice && (
            <p className="ks-marketplace__bulk-estimate">
              {t('bulkEstimateNotApplied')
                .replace('{price}', `₹${estimatedBulkPrice}`)
                .replace('{unit}', unit)}
            </p>
          )}
        </div>

        <div className="ks-marketplace__card-actions">
          <button
            type="button"
            className="ks-marketplace__add-button"
            onClick={() => onAddToCart?.(product, quantity)}
            disabled={!isAvailable}
          >
            <ShoppingCart size={16} aria-hidden="true" />
            {t('addToCart')}
          </button>
          <label className="ks-marketplace__compare-check">
            <input
              type="checkbox"
              checked={isComparing}
              onChange={() => onToggleCompare?.(product)}
              aria-label={`${t('compareProducts')} ${product.name}`}
            />
            <span>{t('compare')}</span>
          </label>
        </div>
      </div>
    </article>
  );
}
