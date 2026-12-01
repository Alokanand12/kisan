import { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  PackageCheck,
  Package,
  Megaphone,
  Sprout,
  Trash2,
  Truck,
  Heart,
  Info,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useLanguage } from '../../context/LanguageContext';

const iconByType = {
  order: PackageCheck,
  delivery: Truck,
  wishlist: Heart,
  product: Sprout,
  stock: Package,
  announcement: Megaphone,
  promotion: Info,
  promo: Info,
};

function timeLabel(value, language, t) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return t('special.timeUnavailable');
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return t('special.justNow');
  const formatter = new Intl.RelativeTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', { numeric: 'auto' });
  if (minutes < 60) return formatter.format(-minutes, 'minute');
  if (minutes < 1440) return formatter.format(-Math.floor(minutes / 60), 'hour');
  return date.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function CustomerNotifications() {
  const { t, language } = useLanguage();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
  } = useNotifications();
  const [filter, setFilter] = useState('all');
  const visibleNotifications = useMemo(() => notifications.filter((notification) => {
    if (filter === 'unread') return !notification.read;
    if (filter === 'order') return notification.type === 'order';
    if (filter === 'delivery') return notification.type === 'delivery';
    if (filter === 'wishlist') return notification.type === 'wishlist';
    if (filter === 'product') return notification.type === 'product';
    if (filter === 'stock') return notification.type === 'stock';
    if (filter === 'announcement') return notification.type === 'announcement';
    return true;
  }), [filter, notifications]);

  return (
    <div className="ks-cd-page">
      <div className="ks-cd-page-heading">
        <div><span className="ks-cd-eyebrow">ACCOUNT UPDATES</span><h1>{t('special.notificationsTitle')}</h1><p>{t('special.notificationsDescription')}</p></div>
        <div className="ks-cd-heading-actions">
          {unreadCount > 0 && <button type="button" className="ks-cd-button ks-cd-button--outline" onClick={markAllAsRead}><CheckCheck size={16} /> {t('special.markAllRead')}</button>}
          {notifications.length > 0 && <button type="button" className="ks-cd-button ks-cd-button--outline" onClick={() => { if (window.confirm(t('special.clearNotificationsConfirm'))) clearAll(); }}><Trash2 size={16} /> {t('special.clearAll')}</button>}
        </div>
      </div>
      <section className="ks-cd-panel">
        <div className="ks-cd-notification-filters" role="tablist" aria-label="Filter notifications">
          {[
            ['all', t('special.filterAll')],
            ['unread', t('special.filterUnread')],
            ['order', t('special.filterOrders')],
            ['delivery', t('special.filterDelivery')],
            ['product', t('special.filterProducts')],
            ['stock', t('special.filterStock')],
            ['wishlist', t('special.filterWishlist')],
            ['announcement', t('special.filterAnnouncements')],
          ].map(([value, label]) => <button type="button" role="tab" aria-selected={filter === value} className={filter === value ? 'is-active' : ''} key={value} onClick={() => setFilter(value)}>{label}</button>)}
        </div>
        {visibleNotifications.length ? (
          <div className="ks-cd-notification-list">
            {visibleNotifications.map((notification) => {
              const Icon = iconByType[notification.type] || Bell;
              return (
                <article className={`ks-cd-notification${notification.read ? '' : ' is-unread'}`} key={notification.id}>
                  <span className="ks-cd-notification__icon"><Icon size={18} /></span>
                  <div className="ks-cd-notification__copy"><div><strong>{notification.title || t('special.notificationAccountUpdate')}</strong><time>{timeLabel(notification.timestamp || notification.createdAt, language, t)}</time></div><p>{notification.message || t('special.notificationFallback')}</p>{notification.orderId && <small>{t('special.orderStatus')} {notification.orderId}</small>}</div>
                  <div className="ks-cd-notification__actions">
                    {!notification.read && <button type="button" className="ks-cd-icon-button" aria-label="Mark notification as read" onClick={() => markAsRead(notification.id)}><Check size={16} /></button>}
                    <button type="button" className="ks-cd-icon-button" aria-label="Delete notification" onClick={() => deleteNotification(notification.id)}><Trash2 size={16} /></button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="ks-cd-empty-state"><span className="ks-cd-empty-state__icon"><Bell size={25} /></span><h2>{filter === 'unread' ? t('special.noUnreadNotifications') : t('special.noNotifications')}</h2><p>{t('special.notificationsEmptyDescription')}</p></div>
        )}
      </section>
    </div>
  );
}
