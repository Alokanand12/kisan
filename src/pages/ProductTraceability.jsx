import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Package, Truck } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { useLanguage } from '../context/LanguageContext';
import { getDemoTraceRecord, getTraceabilityProduct } from '../utils/traceability';
import { applyProductImageFallback } from '../utils/productImageFallback';
import './ProductTraceability.css';

const JOURNEY_KEYS = [
  'journeyConfirmed',
  'journeyPacked',
  'journeyPickedUp',
  'journeyInTransit',
  'journeyDelivered',
];

export default function ProductTraceability() {
  const { traceabilityId } = useParams();
  const { products } = useProducts();
  const { t } = useLanguage();
  const product = useMemo(() => getTraceabilityProduct(products, traceabilityId), [products, traceabilityId]);
  const record = product ? getDemoTraceRecord(product) : null;
  const [imageError, setImageError] = useState(false);

  if (!product || !record) {
    return (
      <section className="ks-trace-page ks-trace-page--empty">
        <span className="ks-trace-page__icon"><Package size={28} /></span>
        <h1>{t('special.notFoundTrace')}</h1>
        <Link to="/marketplace" className="ks-trace-page__button"><ArrowLeft size={16} />{t('marketplace.title')}</Link>
      </section>
    );
  }

  return (
    <article className="ks-trace-page">
      <header className="ks-trace-page__header">
        <div><span className="ks-special__eyebrow">{t('special.sampleOnly')}</span><h1>{t('special.traceTitle')}</h1><p>{record.id}</p></div>
        <Link to={`/product/${encodeURIComponent(product.id)}`} className="ks-trace-page__back"><ArrowLeft size={16} />{t('special.openTrace')}</Link>
      </header>
      <section className="ks-trace-page__product">
        <div className="ks-trace-page__image">
          {product.image && !imageError ? <img src={product.image} alt={product.name} onError={(event) => { applyProductImageFallback(event, product.category, product.name); setImageError(true); }} /> : <Package size={44} />}
        </div>
        <div className="ks-trace-page__product-copy">
          <span>{product.category || t('marketplace.farmer')}</span>
          <h2>{product.name}</h2>
          <div className="ks-trace-page__facts">
            {[
              [t('special.farmer'), record.farmer],
              [t('special.farmLocation'), record.location],
              [t('special.harvestDate'), record.harvestDate],
              [t('special.quality'), record.quality],
              [t('special.packaging'), record.packaging],
              [t('special.dispatch'), record.dispatch],
              [t('special.deliveryStatus'), record.deliveryStatus],
            ].map(([label, value]) => <div key={label}><small>{label}</small><strong>{value}</strong></div>)}
          </div>
        </div>
      </section>
      <section className="ks-trace-page__journey">
        <div className="ks-trace-page__journey-heading"><div><span className="ks-special__eyebrow">{t('special.sampleJourney')}</span><h2>{product.name}</h2></div><Truck size={22} /></div>
        <ol>
          {JOURNEY_KEYS.map((key, index) => (
            <li className={index < 2 ? 'is-complete' : index === 2 ? 'is-current' : ''} key={key}>
              <span className="ks-trace-page__step">{index < 2 ? <Check size={15} /> : index + 1}</span>
              <div><strong>{t(`special.${key}`)}</strong><small>{index < 2 ? t('special.packaging') : index === 2 ? t('special.dispatch') : t('special.deliveryStatus')}</small></div>
            </li>
          ))}
        </ol>
        <p>{t('special.sampleOnly')}</p>
      </section>
    </article>
  );
}
