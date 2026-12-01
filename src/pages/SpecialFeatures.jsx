import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, CalendarDays, MapPin, Search, Sprout } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { useLanguage } from '../context/LanguageContext';
import { isMarketplaceProductVisible } from '../utils/productVisibility';
import ProfitCalculator from '../components/farmer/ProfitCalculator';
import './SpecialFeatures.css';

const MARKETS = [
  { id: 'azadpur', name: 'Azadpur', region: 'Delhi NCR', state: 'Delhi' },
  { id: 'lasalgaon', name: 'Lasalgaon', region: 'Maharashtra', state: 'Maharashtra' },
  { id: 'ludhiana', name: 'Ludhiana', region: 'Punjab', state: 'Punjab' },
  { id: 'indore', name: 'Indore', region: 'Madhya Pradesh', state: 'Madhya Pradesh' },
  { id: 'anand', name: 'Anand', region: 'Gujarat', state: 'Gujarat' },
  { id: 'pune', name: 'Pune', region: 'Maharashtra', state: 'Maharashtra' },
];

const REGION_KEYS = {
  'Delhi NCR': 'regionDelhiNcr',
  Maharashtra: 'regionMaharashtra',
  Punjab: 'regionPunjab',
  'Madhya Pradesh': 'regionMadhyaPradesh',
  Gujarat: 'regionGujarat',
};
const STATE_KEYS = {
  Delhi: 'stateDelhi',
  Maharashtra: 'regionMaharashtra',
  Punjab: 'regionPunjab',
  'Madhya Pradesh': 'regionMadhyaPradesh',
  Gujarat: 'regionGujarat',
};

const MARKET_COLORS = ['#14804a', '#56a878', '#e3a23b', '#5289a8', '#8e72bb', '#d27762'];
const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);
const CROP_CALENDAR = [
  {
    name: 'Wheat', nameKey: 'cropWheat', seasonKey: 'seasonRabi', sowing: [10, 11], growth: [12, 1, 2], harvest: [3, 4],
    activities: ['wheatSowingActivity', 'wheatGrowthActivity', 'wheatHarvestActivity'],
  },
  {
    name: 'Rice', nameKey: 'cropRice', seasonKey: 'seasonKharif', sowing: [6, 7], growth: [8, 9, 10], harvest: [11, 12],
    activities: ['riceSowingActivity', 'riceGrowthActivity', 'riceHarvestActivity'],
  },
  {
    name: 'Maize', nameKey: 'cropMaize', seasonKey: 'seasonKharif', sowing: [6, 7], growth: [8, 9], harvest: [10, 11],
    activities: ['maizeSowingActivity', 'maizeGrowthActivity', 'maizeHarvestActivity'],
  },
  {
    name: 'Tomato', nameKey: 'cropTomato', seasonKey: 'seasonDependent', sowing: [6, 7, 10, 11], growth: [8, 9, 12, 1], harvest: [2, 3, 4],
    activities: ['tomatoSowingActivity', 'tomatoGrowthActivity', 'tomatoHarvestActivity'],
  },
  {
    name: 'Onion', nameKey: 'cropOnion', seasonKey: 'seasonRabiKharif', sowing: [6, 7, 10, 11], growth: [8, 9, 12, 1], harvest: [2, 3, 4],
    activities: ['onionSowingActivity', 'onionGrowthActivity', 'onionHarvestActivity'],
  },
  {
    name: 'Chickpea', nameKey: 'cropChickpea', seasonKey: 'seasonRabi', sowing: [10, 11], growth: [12, 1, 2], harvest: [3, 4],
    activities: ['chickpeaSowingActivity', 'chickpeaGrowthActivity', 'chickpeaHarvestActivity'],
  },
];

function hashNumber(value) {
  return Array.from(String(value)).reduce((hash, character) => (
    (hash * 31 + character.codePointAt(0)) % 997
  ), 7);
}

function marketPrice(product, market, month = 12) {
  const basePrice = Number(product?.pricePerUnit ?? product?.price ?? product?.pricePerKg ?? 0);
  const marketFactor = 0.9 + (hashNumber(`${product.id}:${market.id}`) % 23) / 100;
  const monthFactor = 0.94 + ((Math.sin((month + hashNumber(market.id)) * 0.8) + 1) * 0.06);
  return Math.max(1, Math.round(basePrice * marketFactor * monthFactor * 100) / 100);
}

function PageIntro({ t }) {
  return (
    <header className="ks-special__intro">
      <div className="ks-special__intro-icon"><Sprout size={24} /></div>
      <div>
        <span className="ks-special__eyebrow">{t('special.demoNotice')}</span>
        <h1>{t('special.toolsTitle')}</h1>
        <p>{t('special.toolsDescription')}</p>
      </div>
    </header>
  );
}

function MandiComparison({ products, t, language }) {
  const availableProducts = useMemo(() => products.filter(isMarketplaceProductVisible), [products]);
  const [search, setSearch] = useState('');
  const [productId, setProductId] = useState('');
  const [region, setRegion] = useState('all');
  const [selectedMarkets, setSelectedMarkets] = useState(['azadpur', 'lasalgaon', 'ludhiana']);
  const searchedProducts = useMemo(() => availableProducts.filter((product) => (
    `${product.name} ${product.category || ''} ${product.variety || ''}`.toLowerCase().includes(search.trim().toLowerCase())
  )).slice(0, 30), [availableProducts, search]);
  const selectedProduct = availableProducts.find((product) => String(product.id) === String(productId))
    || searchedProducts[0]
    || availableProducts[0];
  const regionMarkets = region === 'all' ? MARKETS : MARKETS.filter((market) => market.region === region);
  const activeMarkets = regionMarkets.filter((market) => selectedMarkets.includes(market.id));
  const currentPrices = activeMarkets.map((market) => ({
    ...market,
    price: marketPrice(selectedProduct, market),
  })).sort((left, right) => left.price - right.price);
  const minimum = currentPrices.length ? currentPrices[0].price : 0;
  const maximum = currentPrices.length ? currentPrices[currentPrices.length - 1].price : 0;
  const monthLabels = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - 5 + index, 1);
    return date.toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', { month: 'short' });
  });
  const trendData = monthLabels.map((month, index) => ({
    month,
    ...Object.fromEntries(activeMarkets.map((market) => [
      market.id,
      marketPrice(selectedProduct, market, index + 1),
    ])),
  }));
  const handleRegionChange = (nextRegion) => {
    setRegion(nextRegion);
    const markets = nextRegion === 'all' ? MARKETS : MARKETS.filter((market) => market.region === nextRegion);
    setSelectedMarkets(markets.slice(0, 3).map((market) => market.id));
  };
  const toggleMarket = (marketId) => {
    setSelectedMarkets((current) => current.includes(marketId)
      ? current.filter((id) => id !== marketId)
      : [...current, marketId]);
  };

  return (
    <section className="ks-special__stack" aria-label={t('special.priceComparison')}>
      <div className="ks-special__panel">
        <div className="ks-special__panel-heading">
          <div><span className="ks-special__eyebrow">{t('special.illustrativePrices')}</span><h2>{t('special.priceComparison')}</h2></div>
          <BarChart3 size={21} aria-hidden="true" />
        </div>
        <div className="ks-special__filters">
          <label className="ks-special__field">
            <span>{t('special.searchCrop')}</span>
            <span className="ks-special__input-icon"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('special.searchCrop')} /></span>
          </label>
          <label className="ks-special__field">
            <span>{t('special.crop')}</span>
            <select value={selectedProduct?.id || ''} onChange={(event) => setProductId(event.target.value)} aria-label={t('special.selectCrop')}>
              {searchedProducts.map((product) => <option key={product.id} value={product.id}>{product.name}{product.variety ? ` · ${product.variety}` : ''}</option>)}
            </select>
          </label>
          <label className="ks-special__field">
            <span>{t('special.region')}</span>
            <select value={region} onChange={(event) => handleRegionChange(event.target.value)}>
              <option value="all">{t('special.allRegions')}</option>
              {[...new Set(MARKETS.map((market) => market.region))].map((item) => <option key={item} value={item}>{t(`special.${REGION_KEYS[item]}`)}</option>)}
            </select>
          </label>
        </div>
        <div className="ks-special__market-picker">
          <strong>{t('special.chooseMarkets')}</strong>
          <div>{regionMarkets.map((market) => (
            <label key={market.id} className="ks-special__market-option">
              <input type="checkbox" checked={selectedMarkets.includes(market.id)} onChange={() => toggleMarket(market.id)} />
              <span><MapPin size={14} />{market.name}, {t(`special.${STATE_KEYS[market.state]}`)}</span>
            </label>
          ))}</div>
        </div>
      </div>

      {selectedProduct && currentPrices.length > 0 ? (
        <>
          <div className="ks-special__metric-grid">
            {[
              [t('special.minSamplePrice'), `₹${minimum.toLocaleString('en-IN')}`, currentPrices[0].name],
              [t('special.maxSamplePrice'), `₹${maximum.toLocaleString('en-IN')}`, currentPrices[currentPrices.length - 1].name],
              [t('special.sampleSpread'), `₹${(maximum - minimum).toLocaleString('en-IN')}`, `${currentPrices.length} ${t('special.demoMarkets').toLowerCase()}`],
            ].map(([label, value, note]) => <article className="ks-special__metric" key={label}><span>{label}</span><strong>{value}</strong><small>{note}</small></article>)}
          </div>
          <div className="ks-special__panel">
            <div className="ks-special__panel-heading"><div><span className="ks-special__eyebrow">{t('special.monthlySampleTrend')}</span><h2>{selectedProduct.name}</h2></div></div>
            <div className="ks-special__chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 5" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: 'var(--color-chart-axis)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--color-chart-axis)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(value) => [`₹${Number(value).toFixed(2)}`, t('special.samplePrice')]} contentStyle={{ background: 'var(--color-elevated)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }} />
                  <Legend />
                  {activeMarkets.map((market, index) => <Line key={market.id} type="monotone" dataKey={market.id} name={market.name} stroke={MARKET_COLORS[index % MARKET_COLORS.length]} strokeWidth={2.5} dot={{ r: 3 }} />)}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="ks-special__panel">
            <div className="ks-special__panel-heading"><div><span className="ks-special__eyebrow">{t('special.demoMarkets')}</span><h2>{selectedProduct.name} · ₹/{selectedProduct.unit || 'kg'}</h2></div></div>
            <div className="ks-special__table-wrap"><table className="ks-special__table"><thead><tr><th>{t('special.market')}</th><th>{t('special.region')}</th><th>{t('special.samplePrice')}</th><th>{t('special.sampleTrend')}</th></tr></thead><tbody>
              {currentPrices.map((market) => <tr key={market.id}><td>{market.name}</td><td>{t(`special.${REGION_KEYS[market.region]}`)}</td><td><strong>₹{market.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</strong> / {selectedProduct.unit || 'kg'}</td><td>{t(market.price === minimum ? 'special.lowestSample' : market.price === maximum ? 'special.highestSample' : 'special.illustrativeRange')}</td></tr>)}
            </tbody></table></div>
          </div>
        </>
      ) : (
        <div className="ks-special__empty">{availableProducts.length ? t('special.noMarkets') : t('special.noCrops')}</div>
      )}
      <p className="ks-special__disclaimer">{t('special.trendNote')}</p>
    </section>
  );
}

function CropCalendar({ t, language }) {
  const [cropName, setCropName] = useState(CROP_CALENDAR[0].name);
  const crop = CROP_CALENDAR.find((item) => item.name === cropName) || CROP_CALENDAR[0];
  const months = MONTHS.map((month) => new Date(2026, month - 1, 1).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', { month: 'short' }));
  const monthStatus = (month) => {
    if (crop.sowing.includes(month)) return 'sowing';
    if (crop.growth.includes(month)) return 'growth';
    if (crop.harvest.includes(month)) return 'harvest';
    return '';
  };
  const phaseLabel = { sowing: 'sowing', growth: 'growing', harvest: 'harvesting' };

  return (
    <section className="ks-special__stack">
      <div className="ks-special__panel">
        <div className="ks-special__panel-heading"><div><span className="ks-special__eyebrow">{t('special.calendarTitle')}</span><h2>{t(`special.${crop.nameKey}`)}</h2></div><CalendarDays size={21} /></div>
        <div className="ks-special__filters ks-special__filters--calendar">
          <label className="ks-special__field"><span>{t('special.crop')}</span><select value={cropName} onChange={(event) => setCropName(event.target.value)}>{CROP_CALENDAR.map((item) => <option key={item.name} value={item.name}>{t(`special.${item.nameKey}`)}</option>)}</select></label>
          <div className="ks-special__season"><span>{t('special.season')}</span><strong>{t(`special.${crop.seasonKey}`)}</strong></div>
          <div className="ks-special__season"><span>{t('special.sowingPeriod')}</span><strong>{crop.sowing.map((month) => months[month - 1]).join(', ')}</strong></div>
          <div className="ks-special__season"><span>{t('special.growthPeriod')}</span><strong>{crop.growth.map((month) => months[month - 1]).join(', ')}</strong></div>
          <div className="ks-special__season"><span>{t('special.harvestPeriod')}</span><strong>{crop.harvest.map((month) => months[month - 1]).join(', ')}</strong></div>
        </div>
        <div className="ks-special__calendar" role="table" aria-label={`${t(`special.${crop.nameKey}`)} month-wise sample activity timeline`}>
          <div className="ks-special__calendar-row ks-special__calendar-row--header" role="row"><span role="columnheader">{t('special.crop')}</span>{months.map((month, index) => <span role="columnheader" key={`${month}-${index}`}>{month}</span>)}</div>
          <div className="ks-special__calendar-row" role="row"><strong role="rowheader">{t(`special.${crop.nameKey}`)}</strong>{MONTHS.map((month) => { const status = monthStatus(month); return <span role="cell" className={`ks-special__calendar-cell ${status}`} key={month} title={status ? t(`special.${phaseLabel[status]}`) : ''} />; })}</div>
          <div className="ks-special__calendar-legend"><span><i className="sowing" />{t('special.sowing')}</span><span><i className="growth" />{t('special.growing')}</span><span><i className="harvest" />{t('special.harvesting')}</span></div>
        </div>
      </div>
      <div className="ks-special__panel">
        <div className="ks-special__panel-heading"><div><span className="ks-special__eyebrow">{t('special.activities')}</span><h2>{t(`special.${crop.nameKey}`)} · {t(`special.${crop.seasonKey}`)}</h2></div></div>
        <ol className="ks-special__activity-list">{crop.activities.map((activityKey, index) => <li key={activityKey}><span>{String(index + 1).padStart(2, '0')}</span><p>{t(`special.${activityKey}`)}</p></li>)}</ol>
      </div>
      <p className="ks-special__disclaimer">{t('special.calendarDisclaimer')}</p>
    </section>
  );
}

export default function SpecialFeatures() {
  const { products } = useProducts();
  const { language, t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const validTabs = ['mandi', 'calendar', 'profit'];
  const tab = validTabs.includes(searchParams.get('tab')) ? searchParams.get('tab') : 'mandi';
  const tabs = [
    { id: 'mandi', label: t('special.mandiTab'), icon: BarChart3 },
    { id: 'calendar', label: t('special.calendarTab'), icon: CalendarDays },
    { id: 'profit', label: t('special.profitTab'), icon: Sprout },
  ];

  return (
    <div className="ks-special">
      <PageIntro t={t} />
      <nav className="ks-special__tabs" role="tablist" aria-label={t('special.toolsTitle')}>
        {tabs.map(({ id, label, icon: Icon }) => <button type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'is-active' : ''} key={id} onClick={() => setSearchParams({ tab: id })}><Icon size={17} />{label}</button>)}
      </nav>
      <div role="tabpanel">
        {tab === 'mandi' && <MandiComparison products={products} t={t} language={language} />}
        {tab === 'calendar' && <CropCalendar t={t} language={language} />}
        {tab === 'profit' && <ProfitCalculator />}
      </div>
    </div>
  );
}
