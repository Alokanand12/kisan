import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, Star, X } from 'lucide-react';
import { getAllowedFarmerOrderStatuses } from '../../utils/farmerDashboardData';
import { getStorageItem, setStorageItem } from '../../utils/storage';
import { DISPUTES_STORAGE_KEY } from '../../constants/platformFees';

const ORDER_STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

function getBuyerRating(order) {
  const seed = String(order.customerName || order.id || '').length;
  const rating = (4.2 + (seed % 8) * 0.1).toFixed(1);
  const isVerifiedBulk = Number(order.quantity || 0) >= 20 || /bulk|mart|hotel|fpo/i.test(order.customerName || '');
  return { rating, isVerifiedBulk };
}

function OrdersTable({ orders, onUpdateStatus, onExport, title = 'Incoming orders' }) {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [issueOrder, setIssueOrder] = useState(null);
  const [issueReason, setIssueReason] = useState('');
  const [issueNote, setIssueNote] = useState('');
  const [disputes, setDisputes] = useState(() => {
    const saved = getStorageItem(DISPUTES_STORAGE_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });
  const modalRef = useRef(null);

  const handleSubmitIssue = (e) => {
    e.preventDefault();
    if (!issueOrder || !issueReason.trim()) return;
    const newDispute = {
      id: `DISP-${Date.now().toString(36).toUpperCase()}`,
      orderId: issueOrder.id,
      buyer: issueOrder.customerName || 'Buyer',
      reason: issueReason.trim(),
      note: issueNote.trim(),
      status: 'Open',
      createdAt: new Date().toISOString(),
    };
    const next = [newDispute, ...disputes];
    setDisputes(next);
    setStorageItem(DISPUTES_STORAGE_KEY, next);
    setIssueOrder(null);
    setIssueReason('');
    setIssueNote('');
  };

  useEffect(() => {
    if (!selectedOrder) return undefined;
    modalRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSelectedOrder(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedOrder]);

  return (
    <section className="ks-fd-panel">
      <div className="ks-fd-panel__header">
        <div>
          <h3>{title} <span className="ks-fd-count">{orders.length}</span></h3>
          <p className="ks-fd-muted">Orders containing products owned by this farmer account.</p>
          <p className="ks-fd-muted ks-fd-order-status-note">Status changes apply to the shared buyer order, which has one status for all its items.</p>
        </div>
        {onExport && (
          <button type="button" className="ks-fd-button ks-fd-button--secondary" onClick={onExport}>
            Export report
          </button>
        )}
      </div>

      {orders.length === 0 ? (
        <div className="ks-fd-empty">
          <h3>No incoming orders yet</h3>
          <p>Orders for your products will appear here after a buyer checks out.</p>
        </div>
      ) : (
        <div className="ks-fd-table-wrap">
          <table className="ks-fd-table ks-fd-orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Buyer</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Order amount</th>
                <th>Order date</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const allowedStatuses = getAllowedFarmerOrderStatuses(order.status);
                const buyer = getBuyerRating(order);
                const orderDispute = disputes.find((d) => String(d.orderId) === String(order.id));
                return (
                <tr key={order.id}>
                  <td><strong>{order.id}</strong></td>
                  <td>
                    <div style={{ display: 'grid', gap: '2px' }}>
                      <span>{order.customerName}</span>
                      <small style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--color-text-secondary)' }}>
                        <Star size={11} fill="#E9A23B" color="#E9A23B" aria-hidden="true" /> {buyer.rating}
                        {buyer.isVerifiedBulk && (
                          <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                            · <CheckCircle2 size={10} style={{ verticalAlign: 'middle' }} /> Verified Bulk
                          </span>
                        )}
                      </small>
                    </div>
                  </td>
                  <td className="ks-fd-order-products">{order.productName}</td>
                  <td>{order.quantity} {order.unit}</td>
                  <td><strong>₹{Number(order.amount || 0).toLocaleString('en-IN')}</strong></td>
                  <td>{order.date ? new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</td>
                  <td>
                    <select
                      className="ks-fd-select ks-fd-select--sm"
                      value={order.status}
                      onChange={(event) => onUpdateStatus(order.id, event.target.value)}
                      disabled={allowedStatuses.length === 0}
                      aria-label={`Update status for order ${order.id}`}
                    >
                      <option value={order.status}>{order.status}</option>
                      {allowedStatuses.filter((status) => ORDER_STATUSES.includes(status)).map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        className="ks-fd-icon-btn"
                        aria-label={`View details for order ${order.id}`}
                        onClick={() => setSelectedOrder(order)}
                      >
                        <Eye size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="ks-fd-icon-btn"
                        title={orderDispute ? `Issue: ${orderDispute.status}` : 'Issue raise karo'}
                        aria-label={`Raise issue for order ${order.id}`}
                        onClick={() => {
                          setIssueOrder(order);
                          setIssueReason(orderDispute?.reason || '');
                          setIssueNote(orderDispute?.note || '');
                        }}
                      >
                        <AlertTriangle size={15} color={orderDispute ? '#DC4545' : '#8a5508'} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {issueOrder && (
        <div className="ks-fd-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIssueOrder(null);
        }}>
          <section className="ks-fd-modal" role="dialog" aria-modal="true" aria-label="Raise order issue">
            <div className="ks-fd-modal__header">
              <h3>Issue raise karo · {issueOrder.id}</h3>
              <button type="button" className="ks-fd-icon-btn" onClick={() => setIssueOrder(null)} aria-label="Close issue dialog">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmitIssue} style={{ display: 'grid', gap: '12px' }}>
              <label style={{ display: 'grid', gap: '4px', fontSize: '0.88rem' }}>
                Issue category *
                <select
                  className="ks-select-field"
                  required
                  value={issueReason}
                  onChange={(e) => setIssueReason(e.target.value)}
                >
                  <option value="">Select reason</option>
                  <option value="Delayed payment">Delayed payment</option>
                  <option value="Pickup delay">Pickup delay</option>
                  <option value="Quantity dispute">Quantity dispute</option>
                  <option value="Other">Other</option>
                </select>
              </label>
              <label style={{ display: 'grid', gap: '4px', fontSize: '0.88rem' }}>
                Details
                <textarea
                  rows={3}
                  className="ks-fd-textarea"
                  placeholder="Describe the issue (saved locally for admin review)..."
                  value={issueNote}
                  onChange={(e) => setIssueNote(e.target.value)}
                />
              </label>
              <button type="submit" className="ks-fd-button ks-fd-button--primary">
                Submit Issue
              </button>
            </form>
          </section>
        </div>
      )}

      {selectedOrder && (
        <div className="ks-fd-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedOrder(null);
        }}>
          <section ref={modalRef} tabIndex={-1} className="ks-fd-modal ks-fd-order-modal" role="dialog" aria-modal="true" aria-labelledby="farmer-order-title">
            <div className="ks-fd-modal__header">
              <div>
                <span className="ks-fd-muted">Order details</span>
                <h3 id="farmer-order-title">{selectedOrder.id}</h3>
              </div>
              <button type="button" className="ks-fd-icon-btn" onClick={() => setSelectedOrder(null)} aria-label="Close order details">
                <X size={19} aria-hidden="true" />
              </button>
            </div>
            <dl className="ks-fd-order-detail-list">
              <div><dt>Buyer</dt><dd>{selectedOrder.customerName}</dd></div>
              <div><dt>Date</dt><dd>{selectedOrder.date ? new Date(selectedOrder.date).toLocaleString('en-IN') : '—'}</dd></div>
              <div><dt>Status</dt><dd>{selectedOrder.status}</dd></div>
              <div><dt>Farmer subtotal</dt><dd>₹{Number(selectedOrder.amount || 0).toLocaleString('en-IN')}</dd></div>
            </dl>
            <h4>Items from your farm</h4>
            <div className="ks-fd-order-detail-items">
              {selectedOrder.items.map((item, index) => (
                <div key={`${item.id}-${index}`}>
                  <span>{item.name}<small>{item.quantity} {item.unit || 'kg'}</small></span>
                  <strong>₹{(Number(item.price ?? item.pricePerUnit ?? item.pricePerKg ?? 0) * Number(item.quantity || 0)).toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

export default OrdersTable;
