import { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  PackageCheck,
  Trash2,
  Truck,
  Heart,
  Info,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';

const iconByType = {
  order: PackageCheck,
  delivery: Truck,
  wishlist: Heart,
  promotion: Info,
  promo: Info,
};

function timeLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Time unavailable';
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function CustomerNotifications() {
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
    return true;
  }), [filter, notifications]);

  return (
    <div className="ks-cd-page">
      <div className="ks-cd-page-heading">
        <div><span className="ks-cd-eyebrow">ACCOUNT UPDATES</span><h1>Notifications</h1><p>Order and wishlist updates saved for this customer account.</p></div>
        <div className="ks-cd-heading-actions">
          {unreadCount > 0 && <button type="button" className="ks-cd-button ks-cd-button--outline" onClick={markAllAsRead}><CheckCheck size={16} /> Mark all read</button>}
          {notifications.length > 0 && <button type="button" className="ks-cd-button ks-cd-button--outline" onClick={() => { if (window.confirm('Clear all notifications for this account?')) clearAll(); }}><Trash2 size={16} /> Clear all</button>}
        </div>
      </div>
      <section className="ks-cd-panel">
        <div className="ks-cd-notification-filters" role="tablist" aria-label="Filter notifications">
          {[
            ['all', 'All'],
            ['unread', 'Unread'],
            ['order', 'Orders'],
            ['delivery', 'Delivery'],
            ['wishlist', 'Wishlist'],
          ].map(([value, label]) => <button type="button" role="tab" aria-selected={filter === value} className={filter === value ? 'is-active' : ''} key={value} onClick={() => setFilter(value)}>{label}</button>)}
        </div>
        {visibleNotifications.length ? (
          <div className="ks-cd-notification-list">
            {visibleNotifications.map((notification) => {
              const Icon = iconByType[notification.type] || Bell;
              return (
                <article className={`ks-cd-notification${notification.read ? '' : ' is-unread'}`} key={notification.id}>
                  <span className="ks-cd-notification__icon"><Icon size={18} /></span>
                  <div className="ks-cd-notification__copy"><div><strong>{notification.title || 'Account update'}</strong><time>{timeLabel(notification.timestamp || notification.createdAt)}</time></div><p>{notification.message || 'An update is available.'}</p>{notification.orderId && <small>Order {notification.orderId}</small>}</div>
                  <div className="ks-cd-notification__actions">
                    {!notification.read && <button type="button" className="ks-cd-icon-button" aria-label="Mark notification as read" onClick={() => markAsRead(notification.id)}><Check size={16} /></button>}
                    <button type="button" className="ks-cd-icon-button" aria-label="Delete notification" onClick={() => deleteNotification(notification.id)}><Trash2 size={16} /></button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="ks-cd-empty-state"><span className="ks-cd-empty-state__icon"><Bell size={25} /></span><h2>{filter === 'unread' ? 'You’re all caught up' : 'No notifications yet'}</h2><p>Relevant local demo updates will appear here after activity on this account.</p></div>
        )}
      </section>
    </div>
  );
}
