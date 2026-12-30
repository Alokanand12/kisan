import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, CheckCircle2, Package, ShieldCheck, Truck, UserCheck } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useProducts } from '../context/ProductContext';
import { useLanguage } from '../context/LanguageContext';
import {
  computeTraceabilityHash,
  getDemoTraceRecord,
  getOrderBasedTraceRecord,
  getTraceabilityOrder,
  getTraceabilityProduct,
  getTraceabilityUrl,
  TRACEABILITY_JOURNEY_STAGES,
} from '../utils/traceability';
import { computePriceBreakdown } from '../components/product/PriceBreakdownCard';
import { applyProductImageFallback } from '../utils/productImageFallback';
import './ProductTraceability.css';

function SourceBadge({ source }) {
  const isFarmer = source === 'Farmer declared';
  return (
    <span className={`ks-trace-source ${isFarmer ? 'is-farmer' : 'is-demo'}`}>
      {source}
    </span>
  );
}

export default function ProductTraceability() {
  const { traceabilityId } = useParams();
  const { products } = useProducts();
  const { t } = useLanguage();
  const product = useMemo(() => getTraceabilityProduct(products, traceabilityId), [products, traceabilityId]);
  const orderMatch = useMemo(() => (
    product ? null : getTraceabilityOrder(traceabilityId)
  ), [product, traceabilityId]);
  const record = useMemo(() => (
    product
      ? getDemoTraceRecord(product)
      : orderMatch
        ? getOrderBasedTraceRecord(orderMatch.order, orderMatch.item)
        : null
  ), [product, orderMatch]);
  const priceMetrics = useMemo(() => (product ? computePriceBreakdown(product) : null), [product]);
  const [imageError, setImageError] = useState(false);
  const [expectedHash, setExpectedHash] = useState('');
  const [verifyStatus, setVerifyStatus] = useState(null);

  useEffect(() => {
    let active = true;
    if (!record) return undefined;
    computeTraceabilityHash(record).then((hash) => {
      if (active) setExpectedHash(hash);
    });
    return () => {
      active = false;
    };
  }, [record]);

  const handleVerify = async () => {
    if (!record) return;
    const recomputed = await computeTraceabilityHash(record);
    const matched = Boolean(expectedHash) && recomputed === expectedHash;
    setVerifyStatus({
      matched,
      recomputed,
      checkedAt: new Date().toLocaleTimeString('en-IN'),
    });
  };

  if ((!product && !orderMatch) || !record) {
    return (
      <section className="ks-trace-page ks-trace-page--empty">
        <span className="ks-trace-page__icon"><Package size={28} /></span>
        <h1>{t('special.notFoundTrace')}</h1>
        <Link to="/marketplace" className="ks-trace-page__button"><ArrowLeft size={16} />{t('marketplace.title')}</Link>
      </section>
    );
  }

  const traceProductId = product?.id || orderMatch?.item?.productId || orderMatch?.item?.id || '';
  const traceUrl = getTraceabilityUrl(traceProductId);
  const farmerSharePercent = priceMetrics
    ? Math.round((priceMetrics.farmerDirectNet / priceMetrics.kisanSetuPrice) * 100)
    : 95;

  const facts = [
    { label: t('special.farmer'), ...record.fields.farmer },
    { label: t('special.farmLocation'), ...record.fields.location },
    { label: t('special.harvestDate'), ...record.fields.harvestDate },
    { label: 'Farming Method', ...record.fields.farmingMethod },
    { label: 'Fertilizer / Pesticide', ...record.fields.fertilizerUsed },
    { label: 'Certification', ...record.fields.certification },
    { label: 'Batch / Lot No.', ...record.fields.batchNumber },
    { label: 'Packing Date', ...record.fields.packingDate },
    { label: t('special.quality'), ...record.fields.quality },
  ];

  return (
    <article className="ks-trace-page">
      <header className="ks-trace-page__header">
        <div>
          <span className="ks-special__eyebrow">Product Traceability Record</span>
          <h1>{t('special.traceTitle')}</h1>
          <p>{record.id}</p>
        </div>
        <Link to={product ? `/product/${encodeURIComponent(product.id)}` : '/marketplace'} className="ks-trace-page__back">
          <ArrowLeft size={16} /> {product ? 'Back to product' : 'Back to marketplace'}
        </Link>
      </header>

      <section className="ks-trace-page__farmer-strip" aria-label="Farmer details and share">
        <div className="ks-trace-farmer-info">
          <div className="ks-trace-farmer-avatar" aria-hidden="true">
            <UserCheck size={20} />
          </div>
          <div>
            <strong>
              {record.farmerName}{' '}
              {record.farmerVerified && (
                <span className="ks-trace-verified-badge">
                  <CheckCircle2 size={13} aria-hidden="true" /> Verified
                </span>
              )}
            </strong>
            <small>{record.fields.location.value}</small>
          </div>
        </div>
        <div className="ks-trace-share-card">
          <small>Farmer share</small>
          <strong>{farmerSharePercent}%</strong>
          <span>of direct price</span>
        </div>
      </section>

      <section className="ks-trace-page__product">
        <div className="ks-trace-page__image">
          {product?.image && !imageError ? (
            <img
              src={product.image}
              alt={product?.name || orderMatch?.item?.name || 'Order produce'}
              onError={(event) => {
                applyProductImageFallback(event, product?.category || orderMatch?.item?.crop, product?.name || orderMatch?.item?.name);
                setImageError(true);
              }}
            />
          ) : (
            <Package size={44} />
          )}
        </div>
        <div className="ks-trace-page__product-copy">
          <span>{product?.category || orderMatch?.item?.crop || t('marketplace.farmer')}</span>
          <h2>{product?.name || orderMatch?.item?.name || orderMatch?.item?.crop || 'Order produce'}</h2>
          {!product && (
            <p className="ks-trace-page__order-based">Order-based record · This order item has no marketplace product match.</p>
          )}
          <div className="ks-trace-page__facts">
            {facts.map(({ label, value, source }) => (
              <div key={label}>
                <div className="ks-trace-fact-top">
                  <small>{label}</small>
                  <SourceBadge source={source} />
                </div>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ks-trace-page__journey">
        <div className="ks-trace-page__journey-heading">
          <div>
            <span className="ks-special__eyebrow">
              {record.shipment ? `Live shipment status: ${record.shipmentStatus}` : 'Dispatch pending'}
            </span>
            <h2>Supply Chain Journey</h2>
          </div>
          <Truck size={22} aria-hidden="true" />
        </div>
        <ol className="ks-trace-journey--six">
          {TRACEABILITY_JOURNEY_STAGES.map((stage, index) => {
            const hasShipment = record.currentStageIndex >= 0;
            const isComplete = hasShipment ? index < record.currentStageIndex : index === 0;
            const isCurrent = hasShipment ? index === record.currentStageIndex : index === 1;
            const statusText = !hasShipment && index >= 2 ? 'Dispatch pending' : stage.description;
            return (
              <li
                className={isComplete ? 'is-complete' : isCurrent ? 'is-current' : ''}
                key={stage.key}
              >
                <span className="ks-trace-page__step">
                  {isComplete ? <Check size={15} /> : index + 1}
                </span>
                <div>
                  <strong>{stage.label}</strong>
                  <small>{statusText}</small>
                </div>
              </li>
            );
          })}
        </ol>
        <p>
          {record.shipment
            ? `Linked to local shipment ${record.shipment.trackingNumber || record.shipment.id}.`
            : 'No active shipment found in kisansetu_shipments yet — status shown as Dispatch pending.'}
        </p>
      </section>

      <section className="ks-trace-page__fingerprint" aria-label="Tamper-evident fingerprint verification">
        <div className="ks-trace-fp__copy">
          <div className="ks-trace-fp__title">
            <ShieldCheck size={20} aria-hidden="true" />
            <div>
              <h2>Tamper-evident fingerprint</h2>
              <p>SHA-256 digest computed in your browser using Web Crypto API from this product record.</p>
            </div>
          </div>
          <code className="ks-trace-fp__hash">{expectedHash || 'Computing SHA-256…'}</code>
          <div className="ks-trace-fp__actions">
            <button type="button" className="ks-trace-page__button ks-trace-fp__btn" onClick={handleVerify}>
              Verify
            </button>
            {verifyStatus && (
              <span className={`ks-trace-fp__status ${verifyStatus.matched ? 'is-match' : 'is-mismatch'}`} role="status">
                {verifyStatus.matched
                  ? `✓ Fingerprint matched (${verifyStatus.checkedAt})`
                  : '✕ Hash mismatch — record changed'}
              </span>
            )}
          </div>
        </div>
        <div className="ks-trace-fp__qr">
          <QRCodeSVG
            value={traceUrl}
            size={128}
            level="M"
            marginSize={2}
            bgColor="#ffffff"
            fgColor="#174D32"
          />
          <small>Scan to verify</small>
        </div>
      </section>
    </article>
  );
}
