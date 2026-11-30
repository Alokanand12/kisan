import { motion } from 'framer-motion';
import { Bell, CheckCheck } from 'lucide-react';
import Button from '../ui/Button';

function NotificationPanel({ notifications, onMarkRead, onMarkAllRead }) {
  return (
    <div className="ks-fd-panel">
      <div className="ks-fd-panel__header">
        <div>
          <h3>Notifications</h3>
          <p className="ks-fd-muted">Account-specific dashboard notifications stored in this browser.</p>
        </div>
        {notifications.some((notification) => !notification.read) && (
          <Button variant="outline" onClick={onMarkAllRead}>
            <CheckCheck size={16} aria-hidden="true" />
            <span>Mark all read</span>
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="ks-fd-empty">
          <Bell size={27} aria-hidden="true" />
          <h3>You’re all caught up</h3>
          <p>Farmer account notifications will appear here when available.</p>
        </div>
      ) : <div className="ks-fd-notif-list">
        {notifications.map((notif) => (
          <motion.div
            key={notif.id}
            layout
            className={`ks-fd-notif-item ${
              notif.read ? 'ks-fd-notif-item--read' : ''
            }`}
          >
            <div className="ks-fd-notif-item__icon" aria-hidden="true">
              <Bell size={16} />
            </div>
            <div className="ks-fd-notif-item__body">
              <div className="ks-fd-notif-item__title">{notif.title}</div>
              <p className="ks-fd-notif-item__msg">{notif.message}</p>
              <span className="ks-fd-notif-item__time">{notif.time}</span>
            </div>
            {!notif.read && (
              <Button
                variant="secondary"
                onClick={() => onMarkRead(notif.id)}
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
              >
                Mark read
              </Button>
            )}
          </motion.div>
        ))}
      </div>}
    </div>
  );
}

export default NotificationPanel;
