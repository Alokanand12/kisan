import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpDown,
  FileText,
  Package,
  Printer,
  Search,
  ShoppingCart,
  Truck,
  X,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useProducts } from '../../context/ProductContext';
import { useNotifications } from '../../context/NotificationContext';
import useCustomerOrders from '../../hooks/useCustomerOrders';

const currency = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const dateLabel = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

function statusGroup(status) {
  if (['order_placed', 'pending'].includes(status)) return 'pending';
  if (['processing', 'order_confirmed', 'assigned', 'packed'].includes(status)) return 'processing';
  if (['shipped', 'in_transit', 'picked_up', 'out_for_delivery', 'attempted'].includes(status)) return 'shipped';
  if (['delivered'].includes(status)) return 'delivered';
  if (['cancelled', 'failed', 'returned'].includes(status)) return 'cancelled';
  return 'pending';
}

function statusLabel(status) {
  return String(status || 'pending').replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function OrderImage({ image, name }) {
  if (image && /^https?:\/\//i.test(image)) return <img src={image} alt={name} loading="lazy" />;
  return <Package size={18} aria-hidden="true" />;
}

function formatAddress(address) {
  if (!address) return 'No delivery address recorded';
  if (typeof address === 'string') return address;
  return [address.street, [address.city, address.state].filter(Boolean).join(', '), address.pincode]
    .filter(Boolean)
    .join(', ');
}

export default function CustomerOrders() {
  const orders = useCustomerOrders();
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { addNotification } = useNotifications();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [visibleCount, setVisibleCount] = useState(6);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const filteredOrders = useMemo(() => {
    const term = query.trim().toLowerCase();
    return orders
      .filter((order) => {
        const searchable = [
          order.id,
          order.farmer,
          ...order.items.map((item) => item.name),
        ].join(' ').toLowerCase();
        return (!term || searchable.includes(term)) &&
          (statusFilter === 'all' || statusGroup(order.status) === statusFilter);
      })
      .sort((left, right) => {
        const delta = new Date(left.date || 0) - new Date(right.date || 0);
        return sortOrder === 'newest' ? -delta : delta;
      });
  }, [orders, query, sortOrder, statusFilter]);

  const handleReorder = (order) => {
    const availableItems = [];
    order.items.forEach((item) => {
      const currentProduct = products.find((product) => String(product.id) === String(item.id));
      if (!currentProduct || currentProduct.status === 'Out of Stock' || Number(currentProduct.quantity ?? currentProduct.stock ?? 0) < 1) return;
      addToCart(currentProduct, Math.max(1, Number(item.quantity) || 1));
      availableItems.push(item.name);
    });

    if (!availableItems.length) {
      addNotification({
        title: 'Items unavailable',
        message: 'None of the products from this order are currently available to reorder.',
        type: 'warning',
      });
      return;
    }

    addNotification({
      title: 'Items added to cart',
      message: `${availableItems.length} available product${availableItems.length === 1 ? '' : 's'} from ${order.id} added to your cart.`,
      type: 'success',
    });
    setSelectedOrder(null);
  };

  const printInvoice = () => window.print();

  return (
    <div className="ks-cd-page">
      <div className="ks-cd-page-heading">
        <div>
          <span className="ks-cd-eyebrow">YOUR PURCHASES</span>
          <h1>My Orders</h1>
          <p>Review purchases placed through your customer account.</p>
        </div>
        <Link className="ks-cd-button ks-cd-button--primary" to="/marketplace">
          <ShoppingCart size={17} /> Continue shopping
        </Link>
      </div>

      <section className="ks-cd-panel">
        <div className="ks-cd-orders-toolbar">
          <label className="ks-cd-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => { setQuery(event.target.value); setVisibleCount(6); }}
              placeholder="Search order ID, product, or farmer"
              aria-label="Search your orders"
            />
          </label>
          <label className="ks-cd-select-wrap">
            <span className="ks-cd-sr-only">Filter by status</span>
            <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setVisibleCount(6); }}>
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled / returned</option>
            </select>
          </label>
          <button
            type="button"
            className="ks-cd-button ks-cd-button--outline"
            onClick={() => setSortOrder((current) => current === 'newest' ? 'oldest' : 'newest')}
            aria-label={`Sort by date, currently ${sortOrder === 'newest' ? 'newest first' : 'oldest first'}`}
          >
            <ArrowUpDown size={16} /> {sortOrder === 'newest' ? 'Newest first' : 'Oldest first'}
          </button>
        </div>

        {filteredOrders.length ? (
          <>
            <div className="ks-cd-table-scroll">
              <table className="ks-cd-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Product</th>
                    <th>Farmer</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th><span className="ks-cd-sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.slice(0, visibleCount).map((order) => {
                    const firstItem = order.items[0];
                    return (
                      <tr key={order.id}>
                        <td><strong className="ks-cd-order-id">{order.id}</strong></td>
                        <td>
                          <span className="ks-cd-table-product">
                            <span className="ks-cd-table-product__image"><OrderImage image={firstItem?.image} name={firstItem?.name || 'Product'} /></span>
                            <span><strong>{firstItem?.name || 'Order items'}</strong><small>{order.items.length > 1 ? `+${order.items.length - 1} more item${order.items.length === 2 ? '' : 's'}` : `${firstItem?.quantity || 0} ${firstItem?.unit || 'kg'}`}</small></span>
                          </span>
                        </td>
                        <td>{order.farmer}</td>
                        <td><strong>{currency(order.total)}</strong></td>
                        <td>{dateLabel(order.date)}</td>
                        <td><span className={`ks-cd-status ks-cd-status--${statusGroup(order.status)}`}>{statusLabel(order.status)}</span></td>
                        <td>
                          <button type="button" className="ks-cd-button ks-cd-button--small ks-cd-button--outline" onClick={() => setSelectedOrder(order)}>
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {visibleCount < filteredOrders.length && (
              <button type="button" className="ks-cd-button ks-cd-button--outline ks-cd-load-more" onClick={() => setVisibleCount((count) => count + 6)}>
                Load more orders
              </button>
            )}
          </>
        ) : (
          <div className="ks-cd-empty-state">
            <span className="ks-cd-empty-state__icon"><Package size={25} /></span>
            <h2>{orders.length ? 'No matching orders' : 'No orders yet'}</h2>
            <p>{orders.length ? 'Try another search or status filter.' : 'Orders placed while signed in will appear here. Other accounts’ and unowned demo orders are intentionally not shown.'}</p>
            {!orders.length && <Link className="ks-cd-button ks-cd-button--primary" to="/marketplace">Browse marketplace</Link>}
          </div>
        )}
      </section>

      {selectedOrder && (
        <div className="ks-cd-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setSelectedOrder(null)}>
          <section className="ks-cd-modal" role="dialog" aria-modal="true" aria-labelledby="order-modal-title">
            <div className="ks-cd-modal__header">
              <div><span className="ks-cd-eyebrow">ORDER DETAILS</span><h2 id="order-modal-title">{selectedOrder.id}</h2></div>
              <button type="button" className="ks-cd-icon-button" aria-label="Close order details" onClick={() => setSelectedOrder(null)}><X size={19} /></button>
            </div>
            <div className="ks-cd-modal__body">
              <div className="ks-cd-detail-grid">
                <div><small>Order date</small><strong>{dateLabel(selectedOrder.date)}</strong></div>
                <div><small>Status</small><strong>{statusLabel(selectedOrder.status)}</strong></div>
                <div><small>Farmer</small><strong>{selectedOrder.farmer}</strong></div>
                <div><small>Deliver to</small><strong>{formatAddress(selectedOrder.address || selectedOrder.shippingAddress)}</strong></div>
              </div>
              <div className="ks-cd-modal-items">
                {selectedOrder.items.map((item, index) => (
                  <div className="ks-cd-modal-item" key={`${item.id || item.name}-${index}`}>
                    <span className="ks-cd-table-product__image"><OrderImage image={item.image} name={item.name} /></span>
                    <span><strong>{item.name}</strong><small>{item.quantity} {item.unit} × {currency(item.price)}</small></span>
                    <strong>{currency(item.price * item.quantity)}</strong>
                  </div>
                ))}
                <div className="ks-cd-order-total"><span>Order total</span><strong>{currency(selectedOrder.total)}</strong></div>
              </div>
            </div>
            <div className="ks-cd-modal__actions">
              <button type="button" className="ks-cd-button ks-cd-button--outline" onClick={() => setInvoiceOrder(selectedOrder)}><FileText size={16} /> Invoice</button>
              {statusGroup(selectedOrder.status) !== 'cancelled' && (
                <Link to="/customer-dashboard/track" className="ks-cd-button ks-cd-button--outline" onClick={() => setSelectedOrder(null)}><Truck size={16} /> Track order</Link>
              )}
              <button type="button" className="ks-cd-button ks-cd-button--primary" onClick={() => handleReorder(selectedOrder)}><ShoppingCart size={16} /> Reorder</button>
            </div>
          </section>
        </div>
      )}

      {invoiceOrder && (
        <div className="ks-cd-modal-backdrop ks-cd-invoice-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setInvoiceOrder(null)}>
          <section className="ks-cd-modal ks-cd-invoice-modal" role="dialog" aria-modal="true" aria-labelledby="invoice-title">
            <div className="ks-cd-modal__header ks-cd-invoice-controls">
              <div><span className="ks-cd-eyebrow">KISANSETU PURCHASE RECORD</span><h2 id="invoice-title">Invoice {invoiceOrder.id}</h2></div>
              <div>
                <button type="button" className="ks-cd-button ks-cd-button--primary" onClick={printInvoice}><Printer size={16} /> Print / Save PDF</button>
                <button type="button" className="ks-cd-icon-button" aria-label="Close invoice" onClick={() => setInvoiceOrder(null)}><X size={19} /></button>
              </div>
            </div>
            <div className="ks-cd-invoice-print">
              <div className="ks-cd-invoice-brand"><strong>KisanSetu</strong><span>Farm-fresh marketplace · Demo invoice</span></div>
              <div className="ks-cd-invoice-meta"><span><small>Invoice / order</small><strong>{invoiceOrder.id}</strong></span><span><small>Order date</small><strong>{dateLabel(invoiceOrder.date)}</strong></span></div>
              <p><strong>Customer:</strong> {invoiceOrder.customerName || 'Customer'}<br /><strong>Delivery address:</strong> {formatAddress(invoiceOrder.address || invoiceOrder.shippingAddress)}</p>
              <div className="ks-cd-table-scroll">
                <table className="ks-cd-table">
                  <thead><tr><th>Product</th><th>Farmer</th><th>Qty</th><th>Unit price</th><th>Line total</th></tr></thead>
                  <tbody>{invoiceOrder.items.map((item, index) => <tr key={`${item.id || item.name}-${index}`}><td>{item.name}</td><td>{item.farmerName || invoiceOrder.farmer}</td><td>{item.quantity} {item.unit}</td><td>{currency(item.price)}</td><td>{currency(item.price * item.quantity)}</td></tr>)}</tbody>
                </table>
              </div>
              <div className="ks-cd-order-total"><span>Total paid (demo record)</span><strong>{currency(invoiceOrder.total)}</strong></div>
              <p className="ks-cd-footnote">This browser-generated invoice is a printable local demo record, not a tax invoice.</p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
