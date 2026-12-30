import { Component, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Package,
  Plus,
  Route,
  Sparkles,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useLogistics } from '../../../context/LogisticsContext';
import {
  estimateRouteDistanceKm,
  formatLogisticsLocation,
  LOGISTICS_SAMPLE_LOCATIONS,
  normalizeLogisticsAddress,
} from '../../../utils/logisticsCalculations';
import {
  calculateSmartRouteEstimate,
  DEMO_ROUTE_VEHICLES,
} from '../../../utils/smartRoutePlanning';
import { optimizeRouteWithComparison } from '../../../utils/routeOptimizer';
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

function hasCoordinates(point) {
  return point?.lat !== null
    && point?.lat !== undefined
    && point?.lat !== ''
    && point?.lng !== null
    && point?.lng !== undefined
    && point?.lng !== ''
    && Number.isFinite(Number(point.lat))
    && Number(point.lat) >= -90
    && Number(point.lat) <= 90
    && Number.isFinite(Number(point?.lng))
    && Number(point.lng) >= -180
    && Number(point.lng) <= 180;
}

function getShipmentMapStop(shipment) {
  const address = normalizeLogisticsAddress(shipment.deliveryAddress);
  const matchingCity = LOGISTICS_SAMPLE_LOCATIONS.find((location) => (
    location.city.toLowerCase() === String(address.city || '').toLowerCase()
  ));
  const suppliedCoordinates = shipment.deliveryCoordinates || shipment.destinationCoordinates;
  const coordinates = hasCoordinates(suppliedCoordinates)
    ? { lat: Number(suppliedCoordinates.lat), lng: Number(suppliedCoordinates.lng) }
    : matchingCity;

  if (!coordinates) return null;
  return {
    id: `shipment:${shipment.id}`,
    shipmentId: shipment.id,
    sourceType: 'shipment',
    label: shipment.orderId || shipment.trackingNumber || `Shipment ${shipment.id}`,
    city: address.city || matchingCity?.city || 'Delivery location',
    state: address.state || matchingCity?.state || '',
    address: shipment.deliveryAddress,
    lat: coordinates.lat,
    lng: coordinates.lng,
    weightKg: Math.max(0, Number(shipment.weight) || 0),
    trackingNumber: shipment.trackingNumber || '',
  };
}

class MapErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function SchematicRouteMap({ origin, candidateStops, selectedStopIds, routeStops, pickupCity, onToggleStop }) {
  const mapLocations = [
    ...LOGISTICS_SAMPLE_LOCATIONS,
    ...candidateStops,
  ];
  const minLatitude = Math.min(...mapLocations.map((location) => Number(location.lat)));
  const maxLatitude = Math.max(...mapLocations.map((location) => Number(location.lat)));
  const minLongitude = Math.min(...mapLocations.map((location) => Number(location.lng)));
  const maxLongitude = Math.max(...mapLocations.map((location) => Number(location.lng)));
  const project = (location) => ({
    x: 54 + ((Number(location.lng) - minLongitude) / Math.max(maxLongitude - minLongitude, 0.1)) * 652,
    y: 30 + ((maxLatitude - Number(location.lat)) / Math.max(maxLatitude - minLatitude, 0.1)) * 300,
  });
  const routeLocations = [origin, ...routeStops];
  const routePath = routeLocations.map((location, index) => {
    const point = project(location);
    return `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`;
  }).join(' ');
  const routeMarkers = routeStops.map((stop, index) => ({
    stop,
    index,
    point: project(stop),
  }));
  const originPoint = project(origin);

  return (
    <div className="logistics-tools__route-map" aria-label="Interactive schematic map of sample delivery locations">
      <svg viewBox="0 0 760 370" role="img" aria-label="Coordinate-based sample route map">
        <g className="logistics-tools__map-grid-lines" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((line) => (
            <line key={`horizontal-${line}`} x1="30" x2="730" y1={38 + line * 72} y2={38 + line * 72} />
          ))}
          {[0, 1, 2, 3, 4, 5].map((line) => (
            <line key={`vertical-${line}`} y1="20" y2="350" x1={54 + line * 130} x2={54 + line * 130} />
          ))}
        </g>
        {LOGISTICS_SAMPLE_LOCATIONS.map((location) => {
          const point = project(location);
          return (
            <g key={location.city} className="logistics-tools__map-city">
              <circle cx={point.x} cy={point.y} r="3" />
              <text x={point.x + 7} y={point.y - 7}>{location.city}</text>
            </g>
          );
        })}
        {routeStops.length > 0 && <path className="logistics-tools__map-route-line" d={routePath} />}
        {candidateStops.map((stop) => {
          const point = project(stop);
          const selected = selectedStopIds.includes(stop.id);
          return (
            <g
              key={stop.id}
              className={`logistics-tools__map-pickup${selected ? ' is-selected' : ''}`}
              role="button"
              tabIndex="0"
              aria-pressed={selected}
              aria-label={`${selected ? 'Remove' : 'Add'} ${stop.label}, ${stop.city}, ${stop.weightKg} kilograms`}
              onClick={() => onToggleStop(stop.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onToggleStop(stop.id);
                }
              }}
            >
              <circle cx={point.x} cy={point.y} r="9" />
              <text x={point.x} y={point.y + 3}>{stop.sourceType === 'shipment' ? 'S' : '+'}</text>
            </g>
          );
        })}
        <g className="logistics-tools__map-origin">
          <circle cx={originPoint.x} cy={originPoint.y} r="10" />
          <text x={originPoint.x + 12} y={originPoint.y - 12}>{pickupCity} · pickup</text>
        </g>
        {routeMarkers.map(({ stop, index, point }) => (
          <g className="logistics-tools__map-route-stop" key={`route-${stop.id}`}>
            <circle cx={point.x} cy={point.y} r="12" />
            <text x={point.x} y={point.y + 4}>{index + 1}</text>
          </g>
        ))}
      </svg>
      <div className="logistics-tools__map-legend" aria-label="Map legend">
        <span><i className="is-pickup" /> Pickup</span>
        <span><i className="is-delivery" /> Delivery stop</span>
        <span><i className="is-available" /> Click a marker to add or remove a stop</span>
      </div>
    </div>
  );
}

function RouteMap({
  origin,
  candidateStops,
  sampleHubs,
  selectedStopIds,
  routeStops,
  unoptimizedStops,
  pickupCity,
  onToggleStop,
}) {
  const [tileFailed, setTileFailed] = useState(false);
  const center = [Number(origin?.lat) || 20.5937, Number(origin?.lng) || 78.9629];
  const optimizedPositions = [origin, ...routeStops]
    .filter((pt) => pt && Number.isFinite(Number(pt.lat)) && Number.isFinite(Number(pt.lng)))
    .map((pt) => [Number(pt.lat), Number(pt.lng)]);
  const unoptimizedPositions = [origin, ...(unoptimizedStops || [])]
    .filter((pt) => pt && Number.isFinite(Number(pt.lat)) && Number.isFinite(Number(pt.lng)))
    .map((pt) => [Number(pt.lat), Number(pt.lng)]);

  const allMarkers = [...candidateStops, ...(sampleHubs || [])];
  const fallback = (
    <SchematicRouteMap
      origin={origin}
      candidateStops={candidateStops}
      selectedStopIds={selectedStopIds}
      routeStops={routeStops}
      pickupCity={pickupCity}
      onToggleStop={onToggleStop}
    />
  );

  if (tileFailed) {
    return (
      <div>
        <p className="logistics-tools__inline-warning" style={{ marginBottom: '0.65rem' }}>
          OpenStreetMap tiles could not load in this browser; showing coordinate plot fallback.
        </p>
        {fallback}
      </div>
    );
  }

  return (
    <MapErrorBoundary fallback={fallback}>
      <div className="logistics-tools__leaflet-wrap" aria-label="OpenStreetMap route optimization map">
        <MapContainer
          key={`${center[0]}-${center[1]}`}
          center={center}
          zoom={5}
          scrollWheelZoom={false}
          className="logistics-tools__leaflet-map"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            eventHandlers={{
              tileerror: () => setTileFailed(true),
            }}
          />
          {unoptimizedPositions.length > 1 && (
            <Polyline
              positions={unoptimizedPositions}
              pathOptions={{ color: '#E9A23B', weight: 3, dashArray: '6 6', opacity: 0.85 }}
            />
          )}
          {optimizedPositions.length > 1 && (
            <Polyline
              positions={optimizedPositions}
              pathOptions={{ color: '#174D32', weight: 4, opacity: 0.95 }}
            />
          )}
          {allMarkers.map((stop) => {
            const isSelected = selectedStopIds.includes(stop.id);
            const seqIndex = routeStops.findIndex((item) => item.id === stop.id);
            return (
              <CircleMarker
                key={stop.id}
                center={[Number(stop.lat), Number(stop.lng)]}
                radius={isSelected ? 9 : 6}
                pathOptions={{
                  color: isSelected ? '#174D32' : '#6B756D',
                  fillColor: isSelected ? '#2E7D50' : '#E8F2E9',
                  fillOpacity: 0.92,
                  weight: 2,
                }}
                eventHandlers={{
                  click: () => onToggleStop(stop.id),
                }}
              >
                <Tooltip direction="top" offset={[0, -6]}>
                  {seqIndex >= 0 ? `#${seqIndex + 1} · ` : ''}{stop.city} ({stop.weightKg} kg)
                </Tooltip>
                <Popup>
                  <strong>{stop.label}</strong>
                  <br />
                  {stop.city}{stop.state ? `, ${stop.state}` : ''} · {stop.weightKg} kg
                  <br />
                  <button
                    type="button"
                    className="logistics-tools__text-button"
                    onClick={() => onToggleStop(stop.id)}
                  >
                    {isSelected ? 'Remove stop' : 'Add stop'}
                  </button>
                </Popup>
              </CircleMarker>
            );
          })}
          {origin && (
            <CircleMarker
              center={[Number(origin.lat), Number(origin.lng)]}
              radius={10}
              pathOptions={{ color: '#9e6208', fillColor: '#E9A23B', fillOpacity: 0.95, weight: 2 }}
            >
              <Tooltip permanent direction="top" offset={[0, -8]}>
                Pickup: {pickupCity}
              </Tooltip>
            </CircleMarker>
          )}
        </MapContainer>
        <div className="logistics-tools__map-legend" aria-label="Map legend">
          <span><i className="is-pickup" /> Pickup origin</span>
          <span><i className="is-delivery" /> Optimized route (#1, #2…)</span>
          <span><i className="is-available" /> Dashed: un-optimized order · Click pins to toggle</span>
        </div>
      </div>
    </MapErrorBoundary>
  );
}

function getSavedStopLabels(stops = []) {
  return stops.map((stop) => (typeof stop === 'string' ? stop : stop?.city || stop?.label || 'Stop')).join(', ');
}

export function RouteManagement() {
  const {
    routePlans,
    createRoutePlan,
    deleteRoutePlan,
    shipments,
    deliveryCharges,
  } = useLogistics();
  const [pickupCity, setPickupCity] = useState(LOGISTICS_SAMPLE_LOCATIONS[0].city);
  const [vehicleId, setVehicleId] = useState('van');
  const [selectedStopIds, setSelectedStopIds] = useState(() =>
    LOGISTICS_SAMPLE_LOCATIONS.slice(1, 5).map((loc) => `sample:${loc.city}`),
  );
  const [stopOrder, setStopOrder] = useState([]);
  const [sampleCity, setSampleCity] = useState('');
  const [dispatchDate, setDispatchDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [message, setMessage] = useState('');
  const candidateShipments = useMemo(() => shipments
    .filter((shipment) => !['delivered', 'cancelled', 'failed', 'returned'].includes(shipment.status))
    .map(getShipmentMapStop)
    .filter((stop) => stop && stop.weightKg > 0), [shipments]);
  const sampleHubStops = useMemo(() => LOGISTICS_SAMPLE_LOCATIONS
    .filter((location) => location.city !== pickupCity)
    .map((location) => ({
      ...location,
      id: `sample:${location.city}`,
      label: `Agri Hub · ${location.city}`,
      sourceType: 'sample',
      weightKg: 20,
    })), [pickupCity]);
  const allStops = useMemo(() => [...candidateShipments, ...sampleHubStops], [
    candidateShipments,
    sampleHubStops,
  ]);
  const selectedStops = useMemo(() => allStops.filter((stop) => selectedStopIds.includes(stop.id)), [
    allStops,
    selectedStopIds,
  ]);
  const origin = LOGISTICS_SAMPLE_LOCATIONS.find((location) => location.city === pickupCity);
  const optimization = useMemo(
    () => optimizeRouteWithComparison({ origin, stops: selectedStops, vehicleId }),
    [origin, selectedStops, vehicleId],
  );
  const suggestedStops = optimization.optimizedStops;
  const orderedStops = useMemo(() => {
    if (stopOrder.length !== selectedStops.length
      || !stopOrder.every((id) => selectedStopIds.includes(id))) return suggestedStops;
    return stopOrder.map((id) => selectedStops.find((stop) => stop.id === id)).filter(Boolean);
  }, [selectedStops, selectedStopIds, stopOrder, suggestedStops]);
  const selectedVehicle = DEMO_ROUTE_VEHICLES.find((vehicle) => vehicle.id === vehicleId);
  const estimate = calculateSmartRouteEstimate({
    origin,
    stops: orderedStops,
    vehicle: selectedVehicle,
    deliveryCharges,
  });
  const costBreakdown = estimate.transportEstimate?.breakdown;
  const adjustedSampleCost = costBreakdown
    ? (costBreakdown.baseCharge + costBreakdown.distanceCost + costBreakdown.weightCost)
      * costBreakdown.distanceMultiplier
      * costBreakdown.weightMultiplier
      * costBreakdown.serviceMultiplier
    : null;
  const estimatedArrival = estimate.valid
    ? new Date(new Date(`${dispatchDate}T09:00:00`).getTime() + estimate.estimatedTravelTimeHours * 60 * 60 * 1000)
    : null;
  const availableSampleCities = LOGISTICS_SAMPLE_LOCATIONS
    .filter((location) => !selectedStopIds.includes(`sample:${location.city}`));
  const selectedShipmentIds = orderedStops
    .filter((stop) => stop.sourceType === 'shipment')
    .map((stop) => stop.shipmentId);

  const toggleStop = (stopId) => {
    setSelectedStopIds((previous) => previous.includes(stopId)
      ? previous.filter((id) => id !== stopId)
      : [...previous, stopId]);
    setStopOrder([]);
    setMessage('');
  };

  const addSampleStop = () => {
    if (!sampleCity) return;
    toggleStop(`sample:${sampleCity}`);
    setSampleCity('');
  };

  const moveStop = (index, direction) => {
    const nextStops = [...orderedStops];
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= nextStops.length) return;
    [nextStops[index], nextStops[nextIndex]] = [nextStops[nextIndex], nextStops[index]];
    setStopOrder(nextStops.map((stop) => stop.id));
    setMessage('');
  };

  const saveRoute = (event) => {
    event.preventDefault();
    const plannedDispatchDate = new Date(`${dispatchDate}T09:00:00`);
    if (!dispatchDate || Number.isNaN(plannedDispatchDate.getTime())) {
      setMessage('Choose a valid dispatch date.');
      return;
    }
    if (!estimate.valid || estimate.capacityExceeded || !estimate.transportEstimate?.valid) {
      setMessage(estimate.capacityExceeded
        ? 'Selected cargo exceeds this vehicle’s sample capacity. Choose a larger vehicle or remove stops.'
        : estimate.error || estimate.transportEstimate?.error || 'Add at least one valid delivery stop.');
      return;
    }

    const destinationStop = orderedStops[orderedStops.length - 1];
    const route = createRoutePlan({
      name: `${pickupCity} · ${orderedStops.length} delivery stop${orderedStops.length === 1 ? '' : 's'}`,
      pickupAddress: { city: pickupCity, state: origin.state },
      destinationAddress: destinationStop.address || { city: destinationStop.city, state: destinationStop.state },
      stops: orderedStops.map((stop) => stop.label),
      stopSequence: orderedStops.map((stop, index) => ({
        sequence: index + 1,
        id: stop.id,
        label: stop.label,
        city: stop.city,
        state: stop.state,
        lat: stop.lat,
        lng: stop.lng,
        weightKg: stop.weightKg,
        sourceType: stop.sourceType,
        shipmentId: stop.shipmentId || null,
      })),
      shipmentIds: selectedShipmentIds,
      vehicleType: selectedVehicle.label,
      vehicleCapacityKg: estimate.capacityKg,
      cargoWeightKg: estimate.cargoWeightKg,
      estimatedTransportCost: estimate.transportEstimate.total,
      costBreakdown: estimate.transportEstimate.breakdown,
      routeAlgorithm: 'nearest-neighbour with 2-opt (sample coordinates)',
      distance: estimate.distanceKm,
      estimatedTravelTimeHours: estimate.estimatedTravelTimeHours,
      estimatedDispatchDate: plannedDispatchDate.toISOString(),
      shipmentId: selectedShipmentIds[0] || null,
    });
    setMessage(route ? 'Illustrative route saved locally.' : 'The route could not be saved.');
  };

  return (
    <section className="logistics-tools">
      <div className="logistics-tools__page-header">
        <div>
          <p className="logistics-tools__eyebrow">AI Route Optimization · PS 26033</p>
          <h1>Route management</h1>
          <p>Select multiple pickup/delivery stops and optimize the sequence with Haversine distances.</p>
        </div>
        <span className="logistics-tools__demo-label">Algorithm: Nearest Neighbour + 2-opt</span>
      </div>

      <div className="logistics-tools__algo-banner" role="note">
        <Sparkles size={18} aria-hidden="true" />
        <div>
          <strong>Algorithm: Nearest Neighbour + 2-opt</strong>
          <p>
            Builds an initial tour by always visiting the nearest unvisited delivery point (Nearest Neighbour), then iteratively reverses crossing sub-segments (2-opt local search) to minimize total Haversine distance, travel time, and fuel cost.
          </p>
        </div>
      </div>

      {optimization.valid && (
        <article className="logistics-tools__panel logistics-tools__comparison-card" aria-label="Optimized vs un-optimized route comparison">
          <div className="logistics-tools__panel-heading">
            <div>
              <h2>Optimized vs. Un-optimized Route Comparison</h2>
              <p>Comparing your selected order against Nearest Neighbour + 2-opt across {selectedStops.length} stop{selectedStops.length === 1 ? '' : 's'}.</p>
            </div>
            <span className="logistics-tools__saved-badge">
              {optimization.distanceSavedPercent}% distance saved ({optimization.distanceSavedKm} km)
            </span>
          </div>
          <div className="logistics-tools__comparison-grid">
            <div className="logistics-tools__comparison-box">
              <small>Un-optimized (Selection Order)</small>
              <strong>{optimization.unoptimized.distanceKm} km</strong>
              <span>{optimization.unoptimized.estimatedTimeHours} hrs · ₹{optimization.unoptimized.fuelCostInr} fuel est.</span>
            </div>
            <div className="logistics-tools__comparison-box is-optimized">
              <small>Optimized (Nearest Neighbour + 2-opt)</small>
              <strong>{optimization.optimized.distanceKm} km</strong>
              <span>{optimization.optimized.estimatedTimeHours} hrs · ₹{optimization.optimized.fuelCostInr} fuel est.</span>
            </div>
            <div className="logistics-tools__comparison-box is-savings">
              <small>Net Savings</small>
              <strong>{optimization.distanceSavedPercent}% distance saved</strong>
              <span>{optimization.timeSavedHours} hrs faster · ₹{optimization.fuelSavedInr} fuel saved</span>
            </div>
          </div>
        </article>
      )}

      <div className="logistics-tools__route-planner">
        <article className="logistics-tools__panel logistics-tools__route-map-panel">
          <div className="logistics-tools__panel-heading">
            <div>
              <h2>OpenStreetMap &amp; Route Visualizer</h2>
              <p>Solid green line = optimized route. Click any marker to add or remove a stop.</p>
            </div>
            <span className="logistics-tools__map-badge">Leaflet + OSM</span>
          </div>
          <RouteMap
            origin={origin}
            candidateStops={candidateShipments}
            sampleHubs={sampleHubStops}
            selectedStopIds={selectedStopIds}
            routeStops={orderedStops}
            unoptimizedStops={optimization.unoptimizedStops}
            pickupCity={pickupCity}
            onToggleStop={toggleStop}
          />
          <p className="logistics-tools__footnote">
            Haversine distance optimization over sample coordinates. OpenStreetMap tiles are used for visual context with an automatic coordinate plot fallback if offline.
          </p>
        </article>

        <form className="logistics-tools__panel logistics-tools__form" onSubmit={saveRoute}>
          <h2>Route settings</h2>
          <label>
            Pickup location
            <select value={pickupCity} onChange={(event) => {
              setPickupCity(event.target.value);
              setStopOrder([]);
              setMessage('');
            }}>
              {LOGISTICS_SAMPLE_LOCATIONS.map((location) => <option key={location.city}>{location.city}</option>)}
            </select>
          </label>
          <label>
            Vehicle and sample capacity
            <select value={vehicleId} onChange={(event) => {
              setVehicleId(event.target.value);
              setMessage('');
            }}>
              {DEMO_ROUTE_VEHICLES.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>{vehicle.label} · {vehicle.capacityKg} kg</option>
              ))}
            </select>
          </label>
          <div className="logistics-tools__route-capacity" role="status">
            <div>
              <span>Selected cargo</span>
              <strong>{estimate.cargoWeightKg} / {estimate.capacityKg} kg</strong>
            </div>
            <div className="logistics-tools__capacity-track" aria-hidden="true">
              <span style={{ width: `${Math.min(100, estimate.capacityKg ? (estimate.cargoWeightKg / estimate.capacityKg) * 100 : 0)}%` }} />
            </div>
            {estimate.capacityExceeded && (
              <p className="logistics-tools__inline-warning">Over capacity. Choose a larger vehicle or remove delivery stops.</p>
            )}
          </div>
          <div className="logistics-tools__stop-picker">
            <div className="logistics-tools__subheading">
              <h3>Available shipments</h3>
              <span>{candidateShipments.length} with sample coordinates</span>
            </div>
            {candidateShipments.length ? (
              <div className="logistics-tools__shipment-stop-list">
                {candidateShipments.map((stop) => (
                  <label className="logistics-tools__shipment-stop" key={stop.id}>
                    <input
                      type="checkbox"
                      checked={selectedStopIds.includes(stop.id)}
                      onChange={() => toggleStop(stop.id)}
                    />
                    <span>
                      <strong>{stop.label}</strong>
                      <small>{stop.city}{stop.state ? `, ${stop.state}` : ''} · {stop.weightKg} kg</small>
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="logistics-tools__footnote">No active shipments with usable sample coordinates.</p>
            )}
            <div className="logistics-tools__subheading">
              <h3>Sample Agri Hubs (Multi-select)</h3>
              <span>{sampleHubStops.length} hubs</span>
            </div>
            <div className="logistics-tools__shipment-stop-list">
              {sampleHubStops.map((stop) => (
                <label className="logistics-tools__shipment-stop" key={stop.id}>
                  <input
                    type="checkbox"
                    checked={selectedStopIds.includes(stop.id)}
                    onChange={() => toggleStop(stop.id)}
                  />
                  <span>
                    <strong>{stop.label}</strong>
                    <small>{stop.city}, {stop.state} · {stop.weightKg} kg</small>
                  </span>
                </label>
              ))}
            </div>

            <div className="logistics-tools__add-sample-stop">
              <label>
                Add a sample delivery location
                <select value={sampleCity} onChange={(event) => setSampleCity(event.target.value)}>
                  <option value="">Choose a sample city</option>
                  {availableSampleCities.map((location) => (
                    <option key={location.city} value={location.city}>{location.city}, {location.state}</option>
                  ))}
                </select>
              </label>
              <button
                className="logistics-tools__button logistics-tools__button--secondary"
                type="button"
                disabled={!sampleCity}
                onClick={addSampleStop}
              >
                <Plus size={16} /> Add 20 kg sample stop
              </button>
            </div>
          </div>

          <div className="logistics-tools__route-sequence">
            <div className="logistics-tools__subheading">
              <div>
                <h3>Delivery sequence</h3>
                <span>Suggested nearest-neighbour sequence, improved with 2-opt.</span>
              </div>
              <button
                className="logistics-tools__text-button"
                type="button"
                disabled={!selectedStops.length}
                onClick={() => {
                  setStopOrder(optimizeRouteWithComparison({ origin, stops: selectedStops, vehicleId }).optimizedStops.map((stop) => stop.id));
                  setMessage('');
                }}
              >
                Suggest sequence
              </button>
            </div>
            {orderedStops.length ? (
              <ol className="logistics-tools__sequence-list">
                {orderedStops.map((stop, index) => (
                  <li key={stop.id}>
                    <span className="logistics-tools__sequence-number">{index + 1}</span>
                    <span className="logistics-tools__sequence-copy">
                      <strong>{stop.label}</strong>
                      <small>{stop.city} · {stop.weightKg} kg · {estimate.legs[index]?.distanceKm.toFixed(1)} km from previous</small>
                    </span>
                    <button
                      type="button"
                      className="logistics-tools__icon-button"
                      aria-label={`Move ${stop.label} earlier`}
                      disabled={index === 0}
                      onClick={() => moveStop(index, -1)}
                    >
                      <ArrowUp size={16} />
                    </button>
                    <button
                      type="button"
                      className="logistics-tools__icon-button"
                      aria-label={`Move ${stop.label} later`}
                      disabled={index === orderedStops.length - 1}
                      onClick={() => moveStop(index, 1)}
                    >
                      <ArrowDown size={16} />
                    </button>
                    <button
                      type="button"
                      className="logistics-tools__icon-button logistics-tools__icon-button--remove"
                      aria-label={`Remove ${stop.label}`}
                      onClick={() => toggleStop(stop.id)}
                    >
                      <X size={16} />
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="logistics-tools__empty logistics-tools__empty--compact">
                Select shipment pins or add a sample city to build the route.
              </p>
            )}
          </div>

          <label>
            Planned dispatch date
            <input type="date" value={dispatchDate} required onChange={(event) => setDispatchDate(event.target.value)} />
          </label>
          <div className="logistics-tools__route-metrics">
            <div><span>Estimated distance</span><strong>{estimate.valid ? `${estimate.distanceKm.toFixed(1)} km` : '—'}</strong></div>
            <div><span>Estimated duration</span><strong>{estimate.valid ? `${estimate.estimatedTravelTimeHours.toFixed(1)} hrs` : '—'}</strong></div>
            <div><span>Estimated transport cost</span><strong>{estimate.transportEstimate?.valid ? `₹${estimate.transportEstimate.total}` : '—'}</strong></div>
            <div><span>Estimated arrival (from 09:00)</span><strong>{estimatedArrival && !Number.isNaN(estimatedArrival.getTime())
              ? estimatedArrival.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
              : '—'}</strong></div>
          </div>
          {estimate.transportEstimate?.valid && (
            <div className="logistics-tools__route-cost-breakdown">
              <h3>Cost calculation (sample bulk rates)</h3>
              <div><span>Base charge</span><strong>₹{costBreakdown.baseCharge.toFixed(2)}</strong></div>
              <div><span>Distance ({estimate.distanceKm.toFixed(1)} km × ₹{Number(deliveryCharges.perKmCharge ?? 10).toFixed(2)}/km)</span><strong>₹{costBreakdown.distanceCost.toFixed(2)}</strong></div>
              <div><span>Cargo ({estimate.cargoWeightKg} kg × ₹{Number(deliveryCharges.perKgCharge ?? 5).toFixed(2)}/kg)</span><strong>₹{costBreakdown.weightCost.toFixed(2)}</strong></div>
              <div><span>Subtotal before factors</span><strong>₹{(costBreakdown.baseCharge + costBreakdown.distanceCost + costBreakdown.weightCost).toFixed(2)}</strong></div>
              <div><span>Distance × weight × bulk-service factors</span><strong>
                {costBreakdown.distanceMultiplier}
                × {costBreakdown.weightMultiplier}
                × {costBreakdown.serviceMultiplier}
              </strong></div>
              <div><span>After factors</span><strong>₹{adjustedSampleCost.toFixed(2)}</strong></div>
              <div><span>Final after configured min / max</span><strong>
                ₹{estimate.transportEstimate.breakdown.minimum}–₹{estimate.transportEstimate.breakdown.maximum}
                {' → '}₹{estimate.transportEstimate.total}
              </strong></div>
              <p>
                Duration = distance ÷ {selectedVehicle.averageSpeedKph} km/h + 15 minutes per stop.
                The estimated arrival starts at 09:00 on the selected dispatch date; no traffic adjustment is included.
              </p>
            </div>
          )}
          {estimate.valid && selectedStops.length > 0 && !estimate.transportEstimate?.valid && (
            <p className="logistics-tools__inline-warning">{estimate.transportEstimate?.error || 'Cost estimate is unavailable for these route inputs.'}</p>
          )}
          <button
            className="logistics-tools__button"
            type="submit"
            disabled={!estimate.valid || estimate.capacityExceeded || !estimate.transportEstimate?.valid}
          >
            <Route size={17} /> Save route plan
          </button>
          {message && <p className="logistics-tools__form-message" role="status">{message}</p>}
        </form>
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
              <small>
                {route.stops?.length ? `Stops: ${getSavedStopLabels(route.stops)} · ` : ''}
                {route.vehicleType ? `${route.vehicleType} · ${route.cargoWeightKg} / ${route.vehicleCapacityKg} kg · ` : ''}
                {route.estimatedTransportCost != null ? `₹${route.estimatedTransportCost} · ` : ''}
                {formatDate(route.estimatedDispatchDate)}
              </small>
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
