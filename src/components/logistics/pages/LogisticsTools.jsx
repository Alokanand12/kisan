import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  Route,
  Truck,
  XCircle,
} from 'lucide-react';
import { useLogistics } from '../../../context/LogisticsContext';
import {
  estimateRouteDistanceKm,
  formatLogisticsLocation,
  LOGISTICS_SAMPLE_LOCATIONS,
} from '../../../utils/logisticsCalculations';
import './LogisticsTools.css';

const TIMELINE_STAGES = [
  { status: 'order_placed', label: 'Order Confirmed' },
  { status: 'order_confirmed', label: 'Shipment Prepared' },
  { status: 'assigned', label: 'Partner Assigned' },
  { status: 'picked_up', label: 'Picked Up' },
  { status: 'in_transit', label: 'In Transit' },
  { status: 'out_for_delivery', label: 'Out for Delivery' },
  { status: 'delivered', label: 'Delivered' },
];

const STATUS_LABELS = {
  order_placed: 'Order placed',
  order_confirmed: 'Shipment prepared',
  assigned: 'Partner assigned',
  picked_up: 'Picked up',
  in_transit: 'In transit',
  out_for_delivery: 'Out for delivery',
  attempted: 'Delivery attempted',
  delivered: 'Delivered',
  failed: 'Delivery failed',
  returned: 'Returned',
  cancelled: 'Cancelled',
};

const formatDate = (value) => {
  if (!value) return 'Not scheduled';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Not scheduled'
    : date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
};

function getSupportedSampleCity(city, fallback) {
  return LOGISTICS_SAMPLE_LOCATIONS
    .find((location) => location.city.toLowerCase() === String(city || '').toLowerCase())?.city || fallback;
}

function InfoCard({ label, value }) {
  return (
    <div className="logistics-tools__info-card">
      <span>{label}</span>
      <strong>{value || '—'}</strong>
    </div>
  );
}

export function ShipmentDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    shipments,
    updateShipmentStatus,
    getValidNextStatuses,
  } = useLogistics();
  const shipment = shipments.find((record) => record.id === id);
  const [message, setMessage] = useState('');
  const stageIndex = TIMELINE_STAGES.findIndex((stage) => stage.status === shipment?.status);
  const reachedStatuses = new Set((shipment?.statusHistory || []).map((entry) => entry.status));
  const nextStatuses = shipment ? getValidNextStatuses(shipment.status) : [];

  if (!shipment) {
    return (
      <section className="logistics-tools">
        <div className="logistics-tools__empty">
          <Package size={38} />
          <h1>Shipment not found</h1>
          <p>This shipment may have been removed or the link may be incorrect.</p>
          <Link className="logistics-tools__button" to="/admin/logistics/shipments">Back to shipments</Link>
        </div>
      </section>
    );
  }

  const updateStatus = (status) => {
    const updated = updateShipmentStatus(shipment.id, status);
    setMessage(updated
      ? `Status updated to ${STATUS_LABELS[status] || status}.`
      : 'This status change is not available from the current shipment state.');
  };

  return (
    <section className="logistics-tools">
      <div className="logistics-tools__page-header">
        <button className="logistics-tools__back" onClick={() => navigate(-1)} aria-label="Go back">
          <ArrowLeft size={18} />
        </button>
        <div>
          <p className="logistics-tools__eyebrow">Shipment tracking</p>
          <h1>{shipment.trackingNumber}</h1>
          <p>Order {shipment.orderId} · {shipment.isDemo ? 'Demo shipment' : 'Marketplace shipment'}</p>
        </div>
        <span className={`logistics-tools__status logistics-tools__status--${shipment.status}`}>
          {STATUS_LABELS[shipment.status] || shipment.status}
        </span>
      </div>

      <div className="logistics-tools__grid logistics-tools__grid--two">
        <article className="logistics-tools__panel">
          <div className="logistics-tools__panel-heading">
            <div>
              <h2>Tracking timeline</h2>
              <p>Shipment events recorded by this demo workflow.</p>
            </div>
          </div>
          {['failed', 'returned', 'cancelled'].includes(shipment.status) && (
            <div className="logistics-tools__notice logistics-tools__notice--warning">
              <XCircle size={18} />
              <span>Current shipment outcome: {STATUS_LABELS[shipment.status]}.</span>
            </div>
          )}
          <ol className="logistics-tools__timeline">
            {TIMELINE_STAGES.map((stage, index) => {
              const isComplete = reachedStatuses.has(stage.status) || (stageIndex >= 0 && index < stageIndex);
              const isCurrent = stage.status === shipment.status
                || (shipment.status === 'attempted' && stage.status === 'out_for_delivery');
              const event = [...(shipment.statusHistory || [])].reverse()
                .find((entry) => entry.status === stage.status);
              return (
                <li
                  key={stage.status}
                  className={`logistics-tools__timeline-item${isComplete ? ' is-complete' : ''}${isCurrent ? ' is-current' : ''}`}
                >
                  <span className="logistics-tools__timeline-marker">
                    {isComplete ? <CheckCircle2 size={17} /> : <Clock3 size={17} />}
                  </span>
                  <div>
                    <strong>{stage.label}</strong>
                    <span>{event ? formatDate(event.timestamp) : isCurrent ? 'Current stage' : 'Upcoming'}</span>
                    {event?.note && <small>{event.note}</small>}
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="logistics-tools__status-actions">
            {nextStatuses.filter((status) => status !== 'assigned').map((status) => (
              <button
                key={status}
                className="logistics-tools__button logistics-tools__button--secondary"
                onClick={() => updateStatus(status)}
              >
                Mark {STATUS_LABELS[status] || status}
              </button>
            ))}
            {nextStatuses.includes('assigned') && (
              <Link
                className="logistics-tools__button"
                to={`/admin/logistics/dispatch?shipment=${encodeURIComponent(shipment.id)}`}
              >
                Assign partner
              </Link>
            )}
          </div>
          {message && <p className="logistics-tools__form-message" role="status">{message}</p>}
        </article>

        <article className="logistics-tools__panel">
          <div className="logistics-tools__panel-heading">
            <div>
              <h2>Shipment details</h2>
              <p>Locations and order information from shared marketplace records.</p>
            </div>
          </div>
          <div className="logistics-tools__info-grid">
            <InfoCard label="Customer" value={shipment.customerName} />
            <InfoCard label="Customer contact" value={shipment.customerPhone || shipment.customerEmail} />
            <InfoCard label="Farmer / seller" value={shipment.farmerName} />
            <InfoCard label="Delivery partner" value={shipment.assignedPartnerName || 'Not assigned'} />
            <InfoCard label="Pickup location" value={formatLogisticsLocation(shipment.pickupAddress)} />
            <InfoCard label="Destination" value={formatLogisticsLocation(shipment.deliveryAddress)} />
            <InfoCard label="Shipping date" value={formatDate(shipment.shippingDate)} />
            <InfoCard label="Estimated delivery" value={formatDate(shipment.estimatedDeliveryDate)} />
            <InfoCard label="Distance estimate" value={shipment.distance ? `${shipment.distance} km (demo)` : 'Not estimated'} />
            <InfoCard label="Shipping cost" value={`₹${Number(shipment.deliveryCharge || 0).toLocaleString('en-IN')}`} />
          </div>
        </article>
      </div>
    </section>
  );
}

export function DispatchManagement() {
  const { search } = useLocation();
  const query = useMemo(() => new URLSearchParams(search), [search]);
  const requestedShipmentIds = useMemo(() => {
    const ids = query.get('shipments')?.split(',').filter(Boolean) || [];
    if (!ids.length && query.get('shipment')) ids.push(query.get('shipment'));
    return [...new Set(ids)];
  }, [query]);
  const { shipments, deliveryPartners, assignPartner, getAvailablePartnersForShipment, estimateShipping } = useLogistics();
  const dispatchable = shipments.filter((shipment) => ['order_placed', 'order_confirmed'].includes(shipment.status));
  const [selectedIds, setSelectedIds] = useState(requestedShipmentIds);
  const [selectedPartnerId, setSelectedPartnerId] = useState('');
  const [dispatchDate, setDispatchDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [pickupCityOverride, setPickupCityOverride] = useState('');
  const [destinationCityOverride, setDestinationCityOverride] = useState('');
  const [message, setMessage] = useState('');
  const selectedShipments = dispatchable.filter((shipment) => selectedIds.includes(shipment.id));
  const selectedShipment = selectedShipments[0];
  const batchMode = requestedShipmentIds.length > 1;
  const pickupCity = pickupCityOverride
    || getSupportedSampleCity(selectedShipment?.pickupAddress?.city, LOGISTICS_SAMPLE_LOCATIONS[0].city);
  const destinationCity = destinationCityOverride
    || getSupportedSampleCity(selectedShipment?.deliveryAddress?.city, LOGISTICS_SAMPLE_LOCATIONS[2].city);
  const selectedDistance = estimateRouteDistanceKm(pickupCity, destinationCity)
    || selectedShipment?.distance
    || 35;
  const eligiblePartners = selectedShipments.length
    ? getAvailablePartnersForShipment(!batchMode && selectedShipments.length === 1
      ? { ...selectedShipments[0], deliveryAddress: { ...selectedShipments[0].deliveryAddress, city: destinationCity } }
      : selectedShipments[0]).filter((partner) =>
      selectedShipments.slice(1).every((shipment) =>
        getAvailablePartnersForShipment(shipment).some((available) => available.id === partner.id)))
    : [];
  const selectedPartner = deliveryPartners.find((partner) => partner.id === selectedPartnerId);
  const estimates = selectedShipments.map((shipment) => ({
    shipment,
    estimate: estimateShipping({
      distanceKm: !batchMode && selectedShipments.length === 1 ? selectedDistance : (shipment.distance || 35),
      weightKg: shipment.weight || 1,
      deliveryType: 'standard',
    }),
  }));
  const estimatedTotal = estimates.reduce((total, entry) => total + (entry.estimate.valid ? entry.estimate.total : 0), 0);
  const estimatedHours = estimates.reduce((maximum, entry) =>
    entry.estimate.valid ? Math.max(maximum, entry.estimate.estimatedHours) : maximum, 0);

  const confirmDispatch = (event) => {
    event.preventDefault();
    if (!selectedShipments.length || !selectedPartner || !dispatchDate || estimates.some((entry) => !entry.estimate.valid)) {
      setMessage(estimates.find((entry) => !entry.estimate.valid)?.estimate.error
        || 'Select a dispatchable shipment, an available partner, and a dispatch date.');
      return;
    }
    if (selectedPartner.currentLoad + selectedShipments.length > selectedPartner.capacity) {
      setMessage('The selected partner does not have enough remaining capacity for this batch.');
      return;
    }
    let dispatched = 0;
    estimates.forEach(({ shipment, estimate: shippingEstimate }) => {
      const estimatedDeliveryDate = new Date(
        new Date(`${dispatchDate}T09:00:00`).getTime() + shippingEstimate.estimatedHours * 60 * 60 * 1000,
      ).toISOString();
      if (assignPartner(shipment.id, selectedPartner.id, {
        dispatchDate: new Date(`${dispatchDate}T09:00:00`).toISOString(),
        estimatedDeliveryDate,
        deliveryCharge: shippingEstimate.total,
        shippingCost: shippingEstimate.total,
        ...(!batchMode && selectedShipments.length === 1 ? {
          pickupAddress: { ...shipment.pickupAddress, city: pickupCity },
          deliveryAddress: { ...shipment.deliveryAddress, city: destinationCity },
          distance: selectedDistance,
        } : {}),
        serviceType: 'standard',
      })) dispatched += 1;
    });
    setMessage(dispatched
      ? `${dispatched} shipment${dispatched === 1 ? '' : 's'} assigned to ${selectedPartner.name}.`
      : 'Dispatch was not completed. Check the shipment and partner availability.');
    if (dispatched) {
      setSelectedIds([]);
      setSelectedPartnerId('');
    }
  };

  return (
    <section className="logistics-tools">
      <div className="logistics-tools__page-header">
        <div>
          <p className="logistics-tools__eyebrow">Shared order queue</p>
          <h1>Dispatch management</h1>
          <p>Assign a demo delivery partner to an existing marketplace order.</p>
        </div>
        <span className="logistics-tools__demo-label">DEMO DISPATCH</span>
      </div>
      <div className="logistics-tools__grid logistics-tools__grid--two">
        <article className="logistics-tools__panel">
          <h2>Orders awaiting dispatch</h2>
          <p className="logistics-tools__muted">No separate dispatch order is created; each row references a shared order shipment.</p>
          {dispatchable.length ? (
            <div className="logistics-tools__dispatch-list">
              {dispatchable.map((shipment) => (
                <button
                  key={shipment.id}
                  className={`logistics-tools__dispatch-row${selectedIds.includes(shipment.id) ? ' is-selected' : ''}`}
                  onClick={() => {
                    setSelectedIds((current) => batchMode
                      ? (current.includes(shipment.id) ? current.filter((id) => id !== shipment.id) : [...current, shipment.id])
                      : [shipment.id]);
                    setPickupCityOverride('');
                    setDestinationCityOverride('');
                    setSelectedPartnerId('');
                    setMessage('');
                  }}
                  type="button"
                >
                  <span className="logistics-tools__dispatch-icon"><Package size={18} /></span>
                  <span>
                    <strong>{shipment.orderId || shipment.trackingNumber}</strong>
                    <small>{shipment.customerName} · {formatLogisticsLocation(shipment.deliveryAddress)}</small>
                  </span>
                  <span className="logistics-tools__status logistics-tools__status--order_placed">
                    {STATUS_LABELS[shipment.status]}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="logistics-tools__empty logistics-tools__empty--compact">
              <CheckCircle2 size={28} />
              <p>All available orders have been dispatched.</p>
            </div>
          )}
        </article>

        <form className="logistics-tools__panel logistics-tools__form" onSubmit={confirmDispatch}>
          <h2>Confirm dispatch</h2>
          {batchMode ? (
            <div className="logistics-tools__selected-batch">
              <strong>{selectedShipments.length} selected for dispatch</strong>
              <span>Select or clear rows in the queue to change this batch.</span>
            </div>
          ) : (
            <label>
              Shipment
              <select value={selectedIds[0] || ''} onChange={(event) => {
                setSelectedIds(event.target.value ? [event.target.value] : []);
                setPickupCityOverride('');
                setDestinationCityOverride('');
                setSelectedPartnerId('');
                setMessage('');
              }}>
                <option value="">Select an order</option>
                {dispatchable.map((shipment) => (
                  <option key={shipment.id} value={shipment.id}>{shipment.orderId} · {shipment.customerName}</option>
                ))}
              </select>
            </label>
          )}
          <label>
            Delivery partner
            <select
              value={selectedPartnerId}
              onChange={(event) => setSelectedPartnerId(event.target.value)}
              disabled={!selectedShipment}
            >
              <option value="">Select an available partner</option>
              {eligiblePartners.map((partner) => (
                <option key={partner.id} value={partner.id}>
                  {partner.name} · {partner.currentLoad}/{partner.capacity} active shipments
                </option>
              ))}
            </select>
          </label>
          {selectedShipment && !eligiblePartners.length && (
            <p className="logistics-tools__inline-warning">No active partner currently covers this destination with available capacity.</p>
          )}
          {selectedShipment && !batchMode && (
            <>
              <label>
                Pickup location
                <select value={pickupCity} onChange={(event) => setPickupCityOverride(event.target.value)}>
                  {LOGISTICS_SAMPLE_LOCATIONS.map((location) => <option key={location.city}>{location.city}</option>)}
                </select>
              </label>
              <label>
                Destination
                <select value={destinationCity} onChange={(event) => setDestinationCityOverride(event.target.value)}>
                  {LOGISTICS_SAMPLE_LOCATIONS.map((location) => <option key={location.city}>{location.city}</option>)}
                </select>
              </label>
            </>
          )}
          <label>
            Estimated dispatch date
            <input type="date" value={dispatchDate} onChange={(event) => setDispatchDate(event.target.value)} />
          </label>
          <div className="logistics-tools__estimate-box">
            <div>
              <span>Estimated demo shipping cost</span>
              <strong>{selectedShipments.length ? `₹${estimatedTotal.toLocaleString('en-IN')}` : 'Select a shipment'}</strong>
            </div>
            <div>
              <span>Estimated transit</span>
              <strong>{selectedShipments.length ? `${estimatedHours} hours max` : '—'}</strong>
            </div>
          </div>
          <button className="logistics-tools__button" type="submit" disabled={!selectedShipment || !selectedPartner}>
            <Truck size={17} /> Confirm dispatch
          </button>
          {message && <p className="logistics-tools__form-message" role="status">{message}</p>}
          <p className="logistics-tools__footnote">Cost and delivery time are sample estimates, not carrier quotes or live tracking.</p>
        </form>
      </div>
    </section>
  );
}

export function RouteManagement() {
  const { routePlans, createRoutePlan, deleteRoutePlan, shipments } = useLogistics();
  const [pickupCity, setPickupCity] = useState(LOGISTICS_SAMPLE_LOCATIONS[0].city);
  const [destinationCity, setDestinationCity] = useState(LOGISTICS_SAMPLE_LOCATIONS[2].city);
  const [stopsText, setStopsText] = useState('');
  const [dispatchDate, setDispatchDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [shipmentId, setShipmentId] = useState('');
  const [message, setMessage] = useState('');
  const distance = estimateRouteDistanceKm(pickupCity, destinationCity);
  const stops = stopsText.split(',').map((stop) => stop.trim()).filter(Boolean);

  const saveRoute = (event) => {
    event.preventDefault();
    const route = createRoutePlan({
      pickupAddress: { city: pickupCity, state: LOGISTICS_SAMPLE_LOCATIONS.find((place) => place.city === pickupCity)?.state || '' },
      destinationAddress: { city: destinationCity, state: LOGISTICS_SAMPLE_LOCATIONS.find((place) => place.city === destinationCity)?.state || '' },
      stops,
      distance,
      estimatedDispatchDate: new Date(`${dispatchDate}T09:00:00`).toISOString(),
      shipmentId: shipmentId || null,
    });
    setMessage(route ? 'Illustrative route saved.' : 'Enter a valid pickup and destination.');
  };

  return (
    <section className="logistics-tools">
      <div className="logistics-tools__page-header">
        <div>
          <p className="logistics-tools__eyebrow">Route planning</p>
          <h1>Route management</h1>
          <p>Plan sample shipment routes between supported demo locations.</p>
        </div>
        <span className="logistics-tools__demo-label">ILLUSTRATIVE ROUTE · NO LIVE GPS</span>
      </div>
      <div className="logistics-tools__grid logistics-tools__grid--two">
        <form className="logistics-tools__panel logistics-tools__form" onSubmit={saveRoute}>
          <h2>Plan a route</h2>
          <label>
            Pickup location
            <select value={pickupCity} onChange={(event) => setPickupCity(event.target.value)}>
              {LOGISTICS_SAMPLE_LOCATIONS.map((location) => <option key={location.city}>{location.city}</option>)}
            </select>
          </label>
          <label>
            Destination
            <select value={destinationCity} onChange={(event) => setDestinationCity(event.target.value)}>
              {LOGISTICS_SAMPLE_LOCATIONS.map((location) => <option key={location.city}>{location.city}</option>)}
            </select>
          </label>
          <label>
            Intermediate stops <span className="logistics-tools__label-hint">(comma separated)</span>
            <input value={stopsText} onChange={(event) => setStopsText(event.target.value)} placeholder="Anand, Nadiad" />
          </label>
          <label>
            Attach to shipment
            <select value={shipmentId} onChange={(event) => setShipmentId(event.target.value)}>
              <option value="">No shipment selected</option>
              {shipments.map((shipment) => (
                <option key={shipment.id} value={shipment.id}>{shipment.orderId} · {shipment.trackingNumber}</option>
              ))}
            </select>
          </label>
          <label>
            Estimated dispatch date
            <input type="date" value={dispatchDate} onChange={(event) => setDispatchDate(event.target.value)} />
          </label>
          <div className="logistics-tools__estimate-box">
            <div><span>Sample road-distance estimate</span><strong>{distance ? `${distance} km` : 'Choose supported cities'}</strong></div>
            <div><span>Estimated travel time</span><strong>{distance ? `${Math.max(1, Math.ceil(distance / 35))} hours` : '—'}</strong></div>
          </div>
          <button className="logistics-tools__button" type="submit"><Route size={17} /> Save route plan</button>
          {message && <p className="logistics-tools__form-message" role="status">{message}</p>}
        </form>

        <article className="logistics-tools__panel">
          <div className="logistics-tools__panel-heading">
            <div>
              <h2>Illustrative route map</h2>
              <p>Diagram is schematic and does not show real roads or vehicle location.</p>
            </div>
          </div>
          <div className="logistics-tools__route-map" aria-label={`Illustrative route from ${pickupCity} to ${destinationCity}`}>
            <div className="logistics-tools__map-grid" />
            <svg viewBox="0 0 640 260" role="img" aria-label="Illustrative route line">
              <path d="M75 190 C165 145 185 70 290 112 S445 188 565 64" />
              <circle cx="75" cy="190" r="13" className="is-start" />
              <circle cx="290" cy="112" r="10" className="is-stop" />
              <circle cx="565" cy="64" r="13" className="is-end" />
            </svg>
            <div className="logistics-tools__map-label logistics-tools__map-label--start">
              <MapPin size={15} /> {pickupCity}
            </div>
            <div className="logistics-tools__map-label logistics-tools__map-label--end">
              <MapPin size={15} /> {destinationCity}
            </div>
            {stops.map((stop) => <span className="logistics-tools__map-stop" key={stop}>{stop}</span>)}
          </div>
          <div className="logistics-tools__route-summary">
            <span><MapPin size={16} /> {pickupCity} → {destinationCity}</span>
            <strong>{distance || '—'} km</strong>
          </div>
        </article>
      </div>

      <article className="logistics-tools__panel logistics-tools__routes-list">
        <div className="logistics-tools__panel-heading">
          <div><h2>Saved route plans</h2><p>{routePlans.length} locally saved illustrative route{routePlans.length === 1 ? '' : 's'}.</p></div>
        </div>
        {routePlans.length ? routePlans.map((route) => (
          <div className="logistics-tools__saved-route" key={route.id}>
            <div className="logistics-tools__saved-route-icon"><Route size={19} /></div>
            <div>
              <strong>{route.name}</strong>
              <span>{formatLogisticsLocation(route.pickupAddress)} → {formatLogisticsLocation(route.destinationAddress)}</span>
              <small>{route.stops?.length ? `Stops: ${route.stops.join(', ')} · ` : ''}{formatDate(route.estimatedDispatchDate)}</small>
            </div>
            <span>{route.distance} km · {route.estimatedTravelTimeHours}h</span>
            <button type="button" className="logistics-tools__text-button" onClick={() => deleteRoutePlan(route.id)}>Remove</button>
          </div>
        )) : (
          <div className="logistics-tools__empty logistics-tools__empty--compact"><Route size={28} /><p>No saved route plans yet.</p></div>
        )}
      </article>
    </section>
  );
}

export function ShippingCostCalculator() {
  const { estimateShipping } = useLogistics();
  const [pickupCity, setPickupCity] = useState(LOGISTICS_SAMPLE_LOCATIONS[0].city);
  const [destinationCity, setDestinationCity] = useState(LOGISTICS_SAMPLE_LOCATIONS[1].city);
  const [distanceInput, setDistanceInput] = useState(String(
    estimateRouteDistanceKm(LOGISTICS_SAMPLE_LOCATIONS[0].city, LOGISTICS_SAMPLE_LOCATIONS[1].city) || '',
  ));
  const [weight, setWeight] = useState('10');
  const [deliveryType, setDeliveryType] = useState('standard');
  const [submitted, setSubmitted] = useState(false);
  const sampleDistance = estimateRouteDistanceKm(pickupCity, destinationCity);
  const distance = distanceInput === '' ? sampleDistance : Number(distanceInput);
  const estimate = submitted ? estimateShipping({ distanceKm: distance, weightKg: Number(weight), deliveryType }) : null;

  const calculate = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <section className="logistics-tools">
      <div className="logistics-tools__page-header">
        <div>
          <p className="logistics-tools__eyebrow">Transparent frontend estimate</p>
          <h1>Shipping cost calculator</h1>
          <p>Estimate delivery cost using configurable demo rates, distance, weight, and service type.</p>
        </div>
        <span className="logistics-tools__demo-label">SAMPLE ESTIMATE · NOT A CARRIER QUOTE</span>
      </div>
      <div className="logistics-tools__grid logistics-tools__grid--two">
        <form className="logistics-tools__panel logistics-tools__form" onSubmit={calculate}>
          <h2>Shipment details</h2>
          <label>
            Pickup location
            <select value={pickupCity} onChange={(event) => {
              const nextCity = event.target.value;
              setPickupCity(nextCity);
              setDistanceInput(String(estimateRouteDistanceKm(nextCity, destinationCity) || ''));
              setSubmitted(false);
            }}>
              {LOGISTICS_SAMPLE_LOCATIONS.map((location) => <option key={location.city}>{location.city}</option>)}
            </select>
          </label>
          <label>
            Destination
            <select value={destinationCity} onChange={(event) => {
              const nextCity = event.target.value;
              setDestinationCity(nextCity);
              setDistanceInput(String(estimateRouteDistanceKm(pickupCity, nextCity) || ''));
              setSubmitted(false);
            }}>
              {LOGISTICS_SAMPLE_LOCATIONS.map((location) => <option key={location.city}>{location.city}</option>)}
            </select>
          </label>
          <label>
            Distance (km)
            <input
              type="number"
              min="1"
              max="5000"
              step="0.1"
              value={distanceInput}
              onChange={(event) => { setDistanceInput(event.target.value); setSubmitted(false); }}
              required
            />
            <span className="logistics-tools__label-hint">Editable sample road-distance estimate.</span>
          </label>
          <label>
            Package weight (kg)
            <input type="number" min="0.1" max="5000" step="0.1" value={weight} onChange={(event) => { setWeight(event.target.value); setSubmitted(false); }} required />
          </label>
          <label>
            Delivery type
            <select value={deliveryType} onChange={(event) => { setDeliveryType(event.target.value); setSubmitted(false); }}>
              <option value="standard">Standard</option>
              <option value="express">Express</option>
              <option value="same_day">Same day</option>
              <option value="cold_chain">Cold chain</option>
              <option value="bulk">Bulk</option>
            </select>
          </label>
          <button className="logistics-tools__button" type="submit">Calculate demo estimate</button>
        </form>

        <article className="logistics-tools__panel logistics-tools__cost-result">
          <div className="logistics-tools__panel-heading">
            <div><h2>Estimated shipping cost</h2><p>{pickupCity} to {destinationCity}</p></div>
          </div>
          {!submitted ? (
            <div className="logistics-tools__empty logistics-tools__empty--compact"><Truck size={30} /><p>Enter shipment details to calculate a transparent sample estimate.</p></div>
          ) : estimate?.valid ? (
            <>
              <div className="logistics-tools__cost-total">
                <span>Illustrative total</span>
                <strong>₹{estimate.total.toLocaleString('en-IN')}</strong>
                <small>Estimated transit: {estimate.estimatedHours} hours</small>
              </div>
              <div className="logistics-tools__cost-breakdown">
                <div><span>Base charge</span><strong>₹{estimate.breakdown.baseCharge.toLocaleString('en-IN')}</strong></div>
                <div><span>Distance component</span><strong>₹{estimate.breakdown.distanceCost.toLocaleString('en-IN')}</strong></div>
                <div><span>Weight component</span><strong>₹{estimate.breakdown.weightCost.toLocaleString('en-IN')}</strong></div>
                <div><span>Distance multiplier</span><strong>×{estimate.breakdown.distanceMultiplier}</strong></div>
                <div><span>Weight multiplier</span><strong>×{estimate.breakdown.weightMultiplier}</strong></div>
                <div><span>Service multiplier</span><strong>×{estimate.breakdown.serviceMultiplier}</strong></div>
                <div><span>Applied range</span><strong>₹{estimate.breakdown.minimum}–₹{estimate.breakdown.maximum}</strong></div>
              </div>
              <p className="logistics-tools__footnote">Rates are sample frontend settings. This result is not a guaranteed shipping price or delivery promise.</p>
            </>
          ) : (
            <div className="logistics-tools__notice logistics-tools__notice--warning" role="alert">
              <XCircle size={18} /> {estimate?.error || 'Enter valid distance and weight values.'}
            </div>
          )}
        </article>
      </div>
    </section>
  );
}

export default ShipmentDetailsPage;
