import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Scale, ShoppingCart, Star } from 'lucide-react';
import { useTranslation } from '../../hooks/useTranslation';
import { applyProductImageFallback, getProductImageSource } from '../../utils/productImageFallback';
import { DEMO_BULK_PRICE_TIERS, getBulkTier, getBulkUnitPrice } from '../../utils/bulkPricing';

const CATEGORY_KEYS = {
  Vegetables: 'vegetables',
  Fruits: 'fruits',
  Grains: 'grains',
  Pulses: 'pulses',
  Spices: 'spices',
  'Dairy Products': 'dairy',
};

export function ProductCard({
  product,
  inWishlist,
  onToggleWishlist,
  onAddToCart,
  isComparing = false,
  onToggleCompare,
}) {
  const { t } = useTranslation('marketplace');
  const minimumQuantity = Math.max(1, Number(product.minimumOrderQuantity ?? product.minOrderQuantity) || 1);
  const [quantity, setQuantity] = useState(minimumQuantity);
  const price = Number(product.pricePerUnit ?? product.pricePerKg ?? product.price ?? 0);
  const unit = product.unit || 'kg';
  const location = [product.farmerVillage, product.location].filter(Boolean).join(', ');
  const image = getProductImageSource(product.category, product.name, product.image);
  const stock = Number(product.quantity ?? product.stock ?? 0);
  const isAvailable =
    product.status?.toLowerCase() !== 'out of stock' &&
    !product.availability?.toLowerCase().includes('out of stock') &&
    (stock > 0 || (product.quantity == null && product.stock == null));
  const wishlistActive = inWishlist?.(product.id) || false;
  const detailPath = `/product/${encodeURIComponent(product.id)}`;
  const priceTiers = Array.isArray(product.bulkPriceTiers) ? product.bulkPriceTiers : DEMO_BULK_PRICE_TIERS;
  const activeTier = getBulkTier(quantity, priceTiers);
  const estimatedBulkPrice = activeTier ? getBulkUnitPrice(price, quantity, priceTiers).toFixed(2) : null;

  const changeQuantity = (nextQuantity) => {
    const parsed = Number(nextQuantity);
    if (!Number.isFinite(parsed)) return;
    setQuantity(Math.max(minimumQuantity, Math.min(stock || 9999, Math.floor(parsed))));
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
        {product.fpoLot && <span className="ks-marketplace__fpo-badge">FPO Collective Lot</span>}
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
            <button type="button" onClick={() => changeQuantity(quantity - 1)} aria-label={t('decreaseQuantity')} disabled={quantity <= minimumQuantity}>−</button>
            <input
              id={`quantity-${product.id}`}
              type="number"
              min={minimumQuantity}
              max={stock || undefined}
              value={quantity}
              onChange={(event) => changeQuantity(event.target.value)}
              aria-label={`${t('quantity')} ${product.name}`}
            />
            <button type="button" onClick={() => changeQuantity(quantity + 1)} aria-label={t('increaseQuantity')} disabled={stock > 0 && quantity >= stock}>+</button>
          </div>
          <p>
            {t('bulkTiersIllustrative')}:{' '}
            {priceTiers.map((tier, index) => (
              <span className={quantity >= Number(tier.minQuantity ?? tier.quantity) ? 'active' : ''} key={tier.minQuantity ?? tier.quantity}>
                {index > 0 ? ' · ' : ''}{tier.minQuantity ?? tier.quantity}+ {t('savePercent').replace('{percent}', String(tier.discountPercent ?? tier.discount))}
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
            onClick={() => onAddToCart?.(product, quantity, { applyBulkPricing: true })}
            disabled={!isAvailable || stock < minimumQuantity || quantity < minimumQuantity}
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
