import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info, PiggyBank, TrendingUp } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import './PriceBreakdownCard.css';

export function computePriceBreakdown(product) {
  const kisanSetuPrice = Math.max(
    1,
    Number(product?.pricePerUnit ?? product?.pricePerKg ?? product?.price ?? 0) || 40,
  );
  const mandiPrice = Math.round(kisanSetuPrice * 0.85 * 10) / 10;
  const mandiCommission = Math.round(mandiPrice * 0.07 * 10) / 10; // ~7% (6-8% range)
  const middlemenMargin = Math.round(mandiPrice * 0.28 * 10) / 10; // ~28% (20-30% range)
  const traditionalFinalPrice = Math.round((mandiPrice + mandiCommission + middlemenMargin) * 10) / 10;

  const farmerTraditionalNet = Math.max(1, Math.round((mandiPrice - mandiCommission) * 10) / 10);
  const farmerDirectNet = Math.round(kisanSetuPrice * 0.95 * 10) / 10;
  const platformLogistics = Math.max(0, Math.round((kisanSetuPrice - farmerDirectNet) * 10) / 10);

  const farmerExtraPercent = Math.round(
    ((farmerDirectNet - farmerTraditionalNet) / farmerTraditionalNet) * 100,
  );
  const consumerSavingsPercent = Math.max(
    0,
    Math.round(((traditionalFinalPrice - kisanSetuPrice) / traditionalFinalPrice) * 100),
  );
  const consumerSavingsAmount = Math.max(
    0,
    Math.round((traditionalFinalPrice - kisanSetuPrice) * 10) / 10,
  );

  return {
    kisanSetuPrice,
    mandiPrice,
    mandiCommission,
    middlemenMargin,
    traditionalFinalPrice,
    farmerTraditionalNet,
    farmerDirectNet,
    platformLogistics,
    farmerExtraPercent,
    consumerSavingsPercent,
    consumerSavingsAmount,
  };
}

export default function PriceBreakdownCard({ product }) {
  const { t } = useLanguage();
  const unit = product?.unit || 'kg';
  const metrics = useMemo(() => computePriceBreakdown(product), [product]);

  const chartData = useMemo(
    () => [
      {
        channel: 'Traditional Chain',
        'Farmer / Mandi': metrics.mandiPrice,
        'Mandi Commission (~7%)': metrics.mandiCommission,
        'Middlemen Margin (~28%)': metrics.middlemenMargin,
        'Direct Facilitation': 0,
      },
      {
        channel: 'KisanSetu Direct',
        'Farmer / Mandi': metrics.farmerDirectNet,
        'Mandi Commission (~7%)': 0,
        'Middlemen Margin (~28%)': 0,
        'Direct Facilitation': metrics.platformLogistics,
      },
    ],
    [metrics],
  );

  return (
    <section className="ks-price-breakdown" aria-labelledby="ks-price-breakdown-title">
      <div className="ks-price-breakdown__header">
        <div>
          <span className="ks-price-breakdown__eyebrow">TRANSPARENT VALUE CHAIN · DEMO ESTIMATE</span>
          <h2 id="ks-price-breakdown-title">{t('pages.product.priceTitle')}</h2>
        </div>
        <div className="ks-price-breakdown__badges">
          <span className="ks-pb-badge ks-pb-badge--farmer">
            <TrendingUp size={15} aria-hidden="true" />
            {t('pages.product.farmerExtra').replace('{percent}', String(metrics.farmerExtraPercent))}
          </span>
          <span className="ks-pb-badge ks-pb-badge--consumer">
            <PiggyBank size={15} aria-hidden="true" />
            {t('pages.product.consumerSave').replace('{percent}', String(metrics.consumerSavingsPercent))}
          </span>
        </div>
      </div>

      <div className="ks-price-breakdown__grid">
        <div className="ks-price-breakdown__stats">
          <div className="ks-pb-stat">
            <span>{t('pages.product.mandiBase')}</span>
            <strong>₹{metrics.mandiPrice}/{unit}</strong>
          </div>
          <div className="ks-pb-stat">
            <span>{t('pages.product.traditionalFinal')}</span>
            <strong className="is-strike">₹{metrics.traditionalFinalPrice}/{unit}</strong>
          </div>
          <div className="ks-pb-stat ks-pb-stat--highlight">
            <span>{t('pages.product.directPrice')}</span>
            <strong>₹{metrics.kisanSetuPrice}/{unit}</strong>
          </div>
          <div className="ks-pb-stat">
            <span>{t('pages.product.farmerGain')}</span>
            <strong>+{metrics.farmerExtraPercent}% (₹{metrics.farmerDirectNet} vs ₹{metrics.farmerTraditionalNet})</strong>
          </div>
          <div className="ks-pb-stat">
            <span>{t('pages.product.consumerSavings')}</span>
            <strong>{metrics.consumerSavingsPercent}% (₹{metrics.consumerSavingsAmount}/{unit} saved)</strong>
          </div>
        </div>

        <div className="ks-price-breakdown__chart" aria-label="Price comparison chart">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e8e1" />
              <XAxis dataKey="channel" tick={{ fontSize: 12, fill: '#26382b' }} />
              <YAxis tick={{ fontSize: 12, fill: '#6b756d' }} unit="₹" />
              <Tooltip formatter={(value) => `₹${Number(value).toFixed(1)}`} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Farmer / Mandi" stackId="a" fill="#174D32" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Mandi Commission (~7%)" stackId="a" fill="#E9A23B" />
              <Bar dataKey="Middlemen Margin (~28%)" stackId="a" fill="#DC4545" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Direct Facilitation" stackId="a" fill="#2E7D50" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <p className="ks-price-breakdown__assumptions">
        <Info size={15} aria-hidden="true" />
        <span>
          <strong>{t('pages.product.assumptions')}</strong> {t('pages.product.assumptionsText')}
        </span>
      </p>
    </section>
  );
}
