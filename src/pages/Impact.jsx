import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Clock,
  Info,
  Leaf,
  PiggyBank,
  ShoppingBag,
  Sprout,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { getStorageItem } from '../utils/storage';
import { computePriceBreakdown } from '../components/product/PriceBreakdownCard';
import './Impact.css';
import { useLanguage } from '../context/LanguageContext';

export default function Impact() {
  const { t } = useLanguage();
  const { products } = useProducts();
  const orders = getStorageItem('kisansetu_orders', []);

  const metrics = useMemo(() => {
    const safeProducts = Array.isArray(products) ? products : [];
    const safeOrders = Array.isArray(orders) ? orders : [];

    // 1. Average farmer extra income % across active catalog
    const avgFarmerExtraPct = safeProducts.length
      ? Math.round(
          safeProducts.reduce((sum, p) => sum + computePriceBreakdown(p).farmerExtraPercent, 0) /
            safeProducts.length,
        )
      : 21;

    // 2. Consumers' total savings ₹ from actual orders (or catalog baseline if 0 orders yet)
    let orderSavings = 0;
    let totalUnitsOrdered = 0;
    safeOrders.forEach((order) => {
      const items = Array.isArray(order.items) ? order.items : [];
      items.forEach((item) => {
        const qty = Number(item.quantity) || 1;
        totalUnitsOrdered += qty;
        const breakdown = computePriceBreakdown(item);
        orderSavings += breakdown.consumerSavingsAmount * qty;
      });
    });

    const isOrderDerived = safeOrders.length > 0 && orderSavings > 0;
    const estimatedConsumerSavings = isOrderDerived
      ? Math.round(orderSavings)
      : Math.round(
          safeProducts.slice(0, 20).reduce((sum, p) => sum + computePriceBreakdown(p).consumerSavingsAmount * 5, 0),
        );

    // 3. Unique farmers & active listings
    const uniqueFarmers = new Set(safeProducts.map((p) => p.farmerName).filter(Boolean)).size;

    // 4. Intermediaries reduced (traditional 3-hop chain -> 1 direct link)
    const intermediariesRemoved = 2;

    // 5. Delivery time saved (~38% faster direct farm-to-buyer dispatch, ~14 hrs saved per order)
    const hoursSaved = safeOrders.length > 0 ? safeOrders.length * 14 : Math.max(24, uniqueFarmers * 6);
    const deliveryTimeSavedPct = 38;

    // 6. Wastage reduced (~12% post-harvest spoilage reduction on moved / listed volume)
    const baseVolumeKg = totalUnitsOrdered > 0 ? totalUnitsOrdered : safeProducts.length * 12;
    const wastageReducedKg = Math.round(baseVolumeKg * 0.12);
    const wastageReducedPct = 12;

    return {
      avgFarmerExtraPct,
      estimatedConsumerSavings,
      isOrderDerived,
      ordersCount: safeOrders.length,
      productsCount: safeProducts.length,
      uniqueFarmers,
      intermediariesRemoved,
      hoursSaved,
      deliveryTimeSavedPct,
      wastageReducedKg,
      wastageReducedPct,
    };
  }, [products, orders]);

  const comparisonData = [
    { metric: t('pages.impact.farmerShare'), Traditional: 62, KisanSetu: 95 },
    { metric: t('pages.impact.supplyHops'), Traditional: 4, KisanSetu: 1 },
    { metric: t('pages.impact.transitSpoilage'), Traditional: 18, KisanSetu: 6 },
  ];

  const impactCards = [
    {
      label: t('pages.impact.avgFarmerIncome'),
      value: `+${metrics.avgFarmerExtraPct}%`,
      note: t('pages.impact.avgFarmerIncomeNote').replace('{count}', String(metrics.productsCount)),
      icon: TrendingUp,
    },
    {
      label: t('pages.impact.consumerSavings'),
      value: `₹${metrics.estimatedConsumerSavings.toLocaleString('en-IN')}`,
      note: metrics.isOrderDerived
        ? t('pages.impact.consumerSavingsOrderNote').replace('{count}', String(metrics.ordersCount))
        : t('pages.impact.consumerSavingsBaselineNote'),
      icon: PiggyBank,
    },
    {
      label: t('pages.impact.intermediaries'),
      value: t('pages.impact.layersRemoved').replace('{count}', String(metrics.intermediariesRemoved)),
      note: t('pages.impact.intermediariesNote'),
      icon: Users,
    },
    {
      label: t('pages.impact.deliverySaved'),
      value: t('pages.impact.deliverySavedValue')
        .replace('{percent}', String(metrics.deliveryTimeSavedPct))
        .replace('{hours}', String(metrics.hoursSaved)),
      note: t('pages.impact.deliverySavedNote'),
      icon: Clock,
    },
    {
      label: t('pages.impact.wastageReduced'),
      value: `${metrics.wastageReducedPct}% (~${metrics.wastageReducedKg.toLocaleString('en-IN')} kg)`,
      note: t('pages.impact.wastageReducedNote'),
      icon: Leaf,
    },
  ];

  return (
    <div className="ks-impact-page">
      <div className="container">
        <header className="ks-impact-hero">
          <span className="ks-impact-eyebrow">
            <Sprout size={15} aria-hidden="true" /> {t('pages.impact.eyebrow')}
          </span>
          <h1>{t('pages.impact.title')}</h1>
          <p>
            {t('pages.impact.intro').replace('{farmers}', String(metrics.uniqueFarmers)).replace('{products}', String(metrics.productsCount))}
          </p>
        </header>

        <div className="ks-impact-disclaimer" role="note">
          <Info size={18} aria-hidden="true" />
          <span>
            <strong>{t('pages.impact.notice')}</strong> {t('pages.impact.noticeText')}
          </span>
        </div>

        <section className="ks-impact-cards" aria-label={t('pages.impact.summaryAria')}>
          {impactCards.map(({ label, value, note, icon: Icon }) => (
            <article className="ks-impact-card" key={label}>
              <div className="ks-impact-card__top">
                <span>{label}</span>
                <Icon size={20} aria-hidden="true" />
              </div>
              <strong>{value}</strong>
              <p>{note}</p>
            </article>
          ))}
        </section>

        <section className="ks-impact-chart-panel" aria-label={t('pages.impact.chartAria')}>
          <div className="ks-impact-chart-panel__header">
            <div>
              <h2>{t('pages.impact.chartTitle')}</h2>
              <p>{t('pages.impact.chartText')}</p>
            </div>
            <Link to="/marketplace" className="ks-impact-cta">
              <ShoppingBag size={16} aria-hidden="true" /> {t('pages.impact.explore')}
            </Link>
          </div>
          <div className="ks-impact-chart-wrap">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={comparisonData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e8e1" />
                <XAxis dataKey="metric" tick={{ fontSize: 12, fill: '#26382b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6b756d' }} />
                <Tooltip />
                <Bar dataKey="Traditional" name={t('pages.impact.traditional')} fill="#E9A23B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="KisanSetu" name="KisanSetu" fill="#174D32" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
