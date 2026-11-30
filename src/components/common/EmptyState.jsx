import { useLanguage } from '../../context/LanguageContext';

/**
 * Reusable empty state component for lists, search results, etc.
 */
export function EmptyState({
  type = 'generic',
  title,
  description,
  actionLabel,
  onAction,
  icon,
  className = ''
}) {
  const { t } = useLanguage();

  const defaultConfig = {
    noProducts: {
      title: t('marketplace.noProducts'),
      description: t('marketplace.noProductsDesc'),
      actionLabel: t('marketplace.browseCategories'),
    },
    noSearch: {
      title: t('marketplace.noResults'),
      description: t('marketplace.noResultsDesc'),
      actionLabel: t('marketplace.clearFilters'),
    },
    noOrders: {
      title: t('orders.noOrders'),
      description: t('orders.noOrdersDesc'),
      actionLabel: t('orders.startShopping'),
    },
    noWishlist: {
      title: t('wishlist.empty'),
      description: t('wishlist.emptyDesc'),
      actionLabel: t('wishlist.browseProducts'),
    },
    noCart: {
      title: t('cart.empty'),
      description: t('cart.emptyDesc'),
      actionLabel: t('cart.continueShopping'),
    },
    generic: {
      title: t('common.noData'),
      description: t('common.noDataDesc'),
      actionLabel: null,
    },
  };

  const config = defaultConfig[type] || defaultConfig.generic;

  return (
    <div className={`empty-state empty-state--${type} ${className}`} role="status">
      {icon && <div className="empty-state__icon" aria-hidden="true">{icon}</div>}
      <h3 className="empty-state__title">{title || config.title}</h3>
      <p className="empty-state__description">{description || config.description}</p>
      {actionLabel || config.actionLabel ? (
        <button
          className="empty-state__action"
          onClick={onAction}
          type="button"
        >
          {actionLabel || config.actionLabel}
        </button>
      ) : null}
    </div>
  );
}