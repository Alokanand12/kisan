import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  PackageCheck,
  Truck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLogistics } from '../../context/LogisticsContext';
import useCustomerOrders from '../../hooks/useCustomerOrders';

const STEPS = [
  { key: 'placed', title: 'Order placed', description: 'Your order was received.', icon: Package },
  { key: 'confirmed', title: 'Order confirmed', description: 'The farmer is preparing your order.', icon: CheckCircle2 },
  { key: 'preparing', title: 'Preparing / packed', description: 'Your produce is being packed for dispatch.', icon: PackageCheck },
  { key: 'shipped', title: 'Shipped', description: 'Your order is on its way.', icon: PackageCheck },
  { key: 'out_for_delivery', title: 'Out for delivery', description: 'The delivery partner is bringing your order.', icon: Truck },
  { key: 'delivered', title: 'Delivered', description: 'Your order has been delivered.', icon: MapPin },
];

const SHIPMENT_STEP = {
  order_placed: 0,
  order_confirmed: 1,
  assigned: 2,
  picked_up: 3,
  in_transit: 3,
  out_for_delivery: 4,
  attempted: 4,
  delivered: 5,
  packed: 2,
  preparing: 2,
};

function isMatchingShipment(shipment, order, user) {
  const ids = [shipment.orderId, ...(Array.isArray(shipment.orderIds) ? shipment.orderIds : [])]
    .filter(Boolean)
    .map(String);
  if (!ids.includes(String(order.id))) return false;
  if (shipment.customerId != null && order.customerId != null && String(shipment.customerId) !== String(order.customerId)) return false;
  if (shipment.customerId != null && order.customerId == null && user?.id != null && String(shipment.customerId) !== String(user.id)) return false;
  if (shipment.customerEmail && user?.email && shipment.customerEmail.trim().toLowerCase() !== user.email.trim().toLowerCase()) return false;
  return true;
}

function getOrderStep(order, shipment) {
  const shipmentStatus = shipment?.status || order.shipmentStatus;
  if (Number.isInteger(SHIPMENT_STEP[shipmentStatus])) return SHIPMENT_STEP[shipmentStatus];
  if (order.status === 'delivered') return 5;
  if (['out_for_delivery', 'attempted'].includes(order.status)) return 4;
  if (['shipped', 'in_transit', 'picked_up'].includes(order.status)) return 3;
  if (['packed', 'preparing', 'assigned'].includes(order.status)) return 2;
  if (['processing', 'order_confirmed', 'confirmed'].includes(order.status)) return 1;
  return 0;
}

function formatAddress(address) {
  if (!address) return 'No delivery address recorded';
  if (typeof address === 'string') return address;
  return [address.street, [address.city, address.state].filter(Boolean).join(', '), address.pincode]
    .filter(Boolean)
    .join(', ');
}

function formatDate(value) {
  if (!value) return 'Pending';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Pending' : date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function OrderTracking() {
  const orders = useCustomerOrders();
  const { shipments } = useLogistics();
  const { user } = useAuth();
  const [selectedId, setSelectedId] = useState('');
  const activeOrders = useMemo(
    () => orders.filter((order) => !['cancelled', 'failed', 'returned'].includes(order.status)),
    [orders],
  );
  const selectedOrder = activeOrders.find((order) => String(order.id) === String(selectedId)) || activeOrders[0];
  const shipment = selectedOrder
    ? shipments.find((candidate) => isMatchingShipment(candidate, selectedOrder, user))
    : null;
  const currentStep = selectedOrder ? getOrderStep(selectedOrder, shipment) : -1;
  const shipmentHistory = shipment?.statusHistory || [];
  const statusToStep = {
    order_placed: 0,
    order_confirmed: 1,
    assigned: 2,
    packed: 2,
    preparing: 2,
    picked_up: 3,
    in_transit: 3,
    out_for_delivery: 4,
    attempted: 4,
    delivered: 5,
  };
  const estimatedDelivery = shipment?.estimatedDelivery ||
    selectedOrder?.estimatedDelivery ||
    (selectedOrder?.date ? new Date(new Date(selectedOrder.date).getTime() + 4 * 24 * 60 * 60 * 1000).toISOString() : null);
  const deliveryAddress = shipment?.deliveryAddress || selectedOrder?.address || selectedOrder?.shippingAddress;

  return (
    <div className="ks-cd-page">
      <div className="ks-cd-page-heading">
        <div>
          <span className="ks-cd-eyebrow">DELIVERY STATUS</span>
          <h1>Track orders</h1>
          <p>Follow order progress from confirmation through delivery.</p>
        </div>
        {selectedOrder && <span className="ks-cd-demo-label"><Clock3 size={14} /> Simulated demo tracking</span>}
      </div>

      {activeOrders.length ? (
        <>
          <section className="ks-cd-panel ks-cd-tracking-selector">
            <label htmlFor="ks-cd-track-order">Choose an order</label>
            <select id="ks-cd-track-order" value={selectedOrder?.id || ''} onChange={(event) => setSelectedId(event.target.value)}>
              {activeOrders.map((order) => (
                <option key={order.id} value={order.id}>{order.id} · {order.items[0]?.name || 'Order'} · ₹{Number(order.total || 0).toLocaleString('en-IN')}</option>
              ))}
            </select>
          </section>

          {selectedOrder && (
            <section className="ks-cd-tracking-layout">
              <article className="ks-cd-panel">
                <div className="ks-cd-panel-heading">
                  <div><span className="ks-cd-eyebrow">ORDER {selectedOrder.id}</span><h2>Delivery timeline</h2></div>
                  <span className={`ks-cd-status ks-cd-status--${currentStep === 5 ? 'delivered' : 'processing'}`}>
                    {currentStep === 5 ? 'Delivered' : STEPS[currentStep]?.title || 'Order placed'}
                  </span>
                </div>
                <div className="ks-cd-timeline">
                  {STEPS.map((step, index) => {
                    const Icon = step.icon;
                    const completed = index < currentStep;
                    const current = index === currentStep;
                    const milestone = shipmentHistory.find((entry) => statusToStep[entry.status] === index);
                    const time = milestone?.timestamp || (index === 0 ? selectedOrder.date : null);
                    return (
                      <div className={`ks-cd-timeline-step${completed ? ' is-complete' : ''}${current ? ' is-current' : ''}`} key={step.key}>
                        <span className="ks-cd-timeline-marker">{completed ? <Check size={16} /> : <Icon size={16} />}</span>
                        <div>
                          <strong>{step.title}</strong>
                          <p>{step.description}</p>
                          <small>{time ? formatDate(time) : 'Awaiting update'}</small>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="ks-cd-footnote">Status is based on the shared local order record and any matching local shipment. No live carrier tracking service is connected.</p>
              </article>

              <aside className="ks-cd-panel ks-cd-tracking-details">
                <div className="ks-cd-panel-heading"><div><span className="ks-cd-eyebrow">SHIPMENT SUMMARY</span><h2>Order details</h2></div></div>
                <dl>
                  <div><dt>Order ID</dt><dd>{selectedOrder.id}</dd></div>
                  <div><dt>Farmer</dt><dd>{selectedOrder.farmer}</dd></div>
                  <div><dt>Products</dt><dd>{selectedOrder.items.length} product{selectedOrder.items.length === 1 ? '' : 's'}</dd></div>
                  <div><dt>Order total</dt><dd>₹{Number(selectedOrder.total || 0).toLocaleString('en-IN')}</dd></div>
                  <div><dt>Est. delivery (demo)</dt><dd>{estimatedDelivery ? formatDate(estimatedDelivery) : 'Not provided'}</dd></div>
                  {shipment?.trackingNumber && <div><dt>Tracking reference</dt><dd className="ks-cd-mono">{shipment.trackingNumber}</dd></div>}
                  <div><dt>Delivery address</dt><dd>{formatAddress(deliveryAddress)}</dd></div>
                </dl>
                <Link to="/customer-dashboard/orders" className="ks-cd-text-link">View full order <PackageCheck size={15} /></Link>
              </aside>
            </section>
          )}
        </>
      ) : (
        <section className="ks-cd-panel ks-cd-empty-state">
          <span className="ks-cd-empty-state__icon"><Truck size={25} /></span>
          <h2>No active orders to track</h2>
          <p>Orders created while signed in will show delivery progress here. Delivered and cancelled orders remain in your order history.</p>
          <Link className="ks-cd-button ks-cd-button--primary" to="/customer-dashboard/orders">View my orders</Link>
        </section>
      )}
    </div>
  );
}
