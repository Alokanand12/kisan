import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Check,
  Info,
  Route,
  ShoppingBag,
  Sprout,
  X,
} from 'lucide-react';
import './WhyKisanSetu.css';
import { useLanguage } from '../context/LanguageContext';

const COMPARISON_ROWS = [
  { platform: 'e-NAM', d2c: false, bulk: true, logistics: false, ai: false, trace: false, price: true },
  { platform: 'Agmarknet', d2c: false, bulk: false, logistics: false, ai: false, trace: false, price: true },
  { platform: 'Kisan Rath', d2c: false, bulk: true, logistics: true, ai: false, trace: false, price: false },
  { platform: 'Ninjacart', d2c: false, bulk: true, logistics: true, ai: true, trace: false, price: false },
  { platform: 'DeHaat', d2c: false, bulk: true, logistics: true, ai: true, trace: false, price: false },
  { platform: 'KisanSetu', d2c: true, bulk: true, logistics: true, ai: true, trace: true, price: true, highlight: true },
];

function BoolCell({ value, yesLabel, noLabel }) {
  return value ? (
    <span className="ks-why-icon is-yes" aria-label={yesLabel}>
      <Check size={16} aria-hidden="true" />
    </span>
  ) : (
    <span className="ks-why-icon is-no" aria-label={noLabel}>
      <X size={16} aria-hidden="true" />
    </span>
  );
}

export default function WhyKisanSetu() {
  const { t } = useLanguage();
  const traditionalChain = [
    t('pages.why.farmer'), t('pages.why.localTrader'), t('pages.why.mandi'),
    t('pages.why.wholesaler'), t('pages.why.retailer'), t('pages.why.consumer'),
  ];
  const kisansetuChain = [
    t('pages.why.farmerFpo'), 'KisanSetu', t('pages.why.consumerBulk'),
  ];
  const pillars = [
    {
      icon: ShoppingBag,
      title: t('pages.why.pillarMarketplace'),
      description: t('pages.why.pillarMarketplaceDescription'),
      to: '/marketplace',
      cta: t('pages.why.pillarMarketplaceCta'),
    },
    {
      icon: Route,
      title: t('pages.why.pillarLogistics'),
      description: t('pages.why.pillarLogisticsDescription'),
      to: '/admin/logistics/routes',
      cta: t('pages.why.pillarLogisticsCta'),
    },
    {
      icon: BarChart3,
      title: t('pages.why.pillarForecast'),
      description: t('pages.why.pillarForecastDescription'),
      to: '/demand-intelligence',
      cta: t('pages.why.pillarForecastCta'),
    },
  ];
  return (
    <div className="ks-why-page">
      <div className="container">
        {/* 1. Problem Hero */}
        <header className="ks-why-hero">
          <span className="ks-why-eyebrow">
            <Sprout size={15} aria-hidden="true" /> {t('pages.why.eyebrow')}
          </span>
          <h1>{t('pages.why.title')}</h1>
          <p>
            {t('pages.why.intro')}
          </p>
        </header>

        {/* 2. Traditional Chain vs KisanSetu Flow */}
        <section className="ks-why-section" aria-label={t('pages.why.chainAria')}>
          <h2>{t('pages.why.traditional')}</h2>
          <div className="ks-why-flows">
            <article className="ks-why-flow-card is-traditional">
              <span className="ks-why-flow-label">{t('pages.why.traditionalFlow')}</span>
              <div className="ks-why-chain">
                {traditionalChain.map((step, idx) => (
                  <div className="ks-why-step-wrap" key={step}>
                    <div className="ks-why-node">{step}</div>
                    {idx < traditionalChain.length - 1 && (
                      <ArrowRight size={16} className="ks-why-arrow" aria-hidden="true" />
                    )}
                  </div>
                ))}
              </div>
            </article>

            <article className="ks-why-flow-card is-direct">
              <span className="ks-why-flow-label">{t('pages.why.directFlow')}</span>
              <div className="ks-why-chain">
                {kisansetuChain.map((step, idx) => (
                  <div className="ks-why-step-wrap" key={step}>
                    <div className="ks-why-node is-highlight">{step}</div>
                    {idx < kisansetuChain.length - 1 && (
                      <ArrowRight size={16} className="ks-why-arrow" aria-hidden="true" />
                    )}
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>

        {/* 3. Comparison Table */}
        <section className="ks-why-section" aria-label={t('pages.why.tableAria')}>
          <h2>{t('pages.why.platform')}</h2>
          <div className="ks-why-table-wrap">
            <table className="ks-why-table">
              <thead>
                <tr>
                  <th>{t('pages.why.tablePlatform')}</th>
                  <th>{t('pages.why.tableDirect')}</th>
                  <th>{t('pages.why.tableBulk')}</th>
                  <th>{t('pages.why.tableLogistics')}</th>
                  <th>{t('pages.why.tableAi')}</th>
                  <th>{t('pages.why.tableTrace')}</th>
                  <th>{t('pages.why.tablePrice')}</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.platform} className={row.highlight ? 'is-kisansetu' : ''}>
                    <td><strong>{row.platform}</strong></td>
                    <td><BoolCell value={row.d2c} yesLabel={t('pages.why.yes')} noLabel={t('pages.why.no')} /></td>
                    <td><BoolCell value={row.bulk} yesLabel={t('pages.why.yes')} noLabel={t('pages.why.no')} /></td>
                    <td><BoolCell value={row.logistics} yesLabel={t('pages.why.yes')} noLabel={t('pages.why.no')} /></td>
                    <td><BoolCell value={row.ai} yesLabel={t('pages.why.yes')} noLabel={t('pages.why.no')} /></td>
                    <td><BoolCell value={row.trace} yesLabel={t('pages.why.yes')} noLabel={t('pages.why.no')} /></td>
                    <td><BoolCell value={row.price} yesLabel={t('pages.why.yes')} noLabel={t('pages.why.no')} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="ks-why-note">
            <Info size={14} aria-hidden="true" />
            {t('pages.why.comparisonNote')}
          </p>
        </section>

        {/* 4. Three Pillars */}
        <section className="ks-why-section" aria-label={t('pages.why.pillarsAria')}>
          <h2>{t('pages.why.pillars')}</h2>
          <div className="ks-why-pillars">
            {pillars.map(({ icon: Icon, title, description, to, cta }) => (
              <article className="ks-why-pillar-card" key={title}>
                <div className="ks-why-pillar-icon" aria-hidden="true">
                  <Icon size={22} />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
                <Link to={to} className="ks-why-pillar-link">
                  {cta} <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* 5. Honest Prototype Note & Production Roadmap */}
        <section className="ks-why-roadmap" aria-label={t('pages.why.roadmapAria')}>
          <div className="ks-why-roadmap__header">
            <Info size={20} aria-hidden="true" />
            <div>
              <h2>{t('pages.why.roadmap')}</h2>
              <p>
                {t('pages.why.note')}
              </p>
            </div>
          </div>
          <ul>
            <li><strong>{t('pages.why.roadmapBackendTitle')}</strong> {t('pages.why.roadmapBackendText')}</li>
            <li><strong>{t('pages.why.roadmapMandiTitle')}</strong> {t('pages.why.roadmapMandiText')}</li>
            <li><strong>{t('pages.why.roadmapPaymentTitle')}</strong> {t('pages.why.roadmapPaymentText')}</li>
            <li><strong>{t('pages.why.roadmapAlertsTitle')}</strong> {t('pages.why.roadmapAlertsText')}</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
