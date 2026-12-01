import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  CircleHelp,
  Cloud,
  Droplets,
  Leaf,
  MapPin,
  Package,
  Sparkles,
  Sprout,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  AI_DEMO_CROPS as DEMO_CROPS,
  AI_DEMO_REGIONS as REGIONS,
  getCropRecommendations,
} from '../../utils/recommendationEngine';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './AIIntelligenceCenter.css';

const SAMPLE_NOTICE = 'SIMULATED AI DEMO — Sample data, not live forecasts.';
const PERIOD_OPTIONS = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
];
const CURRENT_MONTH = new Date().getMonth() + 1;
const DEFAULT_SEASON = CURRENT_MONTH >= 6 && CURRENT_MONTH <= 10
  ? 'Kharif'
  : CURRENT_MONTH >= 4 && CURRENT_MONTH <= 5 ? 'Zaid' : 'Rabi';
const CENTER_TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'demand', label: 'Demand forecast', icon: TrendingUp },
  { id: 'prices', label: 'Price trends', icon: Activity },
  { id: 'recommendations', label: 'Crop planner', icon: Sprout },
  { id: 'selling', label: 'Selling assistant', icon: Wallet },
  { id: 'insights', label: 'Market insights', icon: Sparkles },
  { id: 'compare', label: 'Compare crops', icon: ArrowRight },
];
const CENTER_SECTION_STORAGE_KEY = 'kisansetu-ai-center-section';
const numberFormat = new Intl.NumberFormat('en-IN');
const currency = (value) => `₹${numberFormat.format(Math.round(value || 0))}`;
const regionFactor = (region) => {
  const index = REGIONS.indexOf(region);
  return index < 0 ? 1 : 0.9 + (index % 4) * 0.055;
};

function makeDemandSeries(cropName, region, days) {
  const crop = DEMO_CROPS.find((item) => item.name === cropName) || DEMO_CROPS[0];
  const multiplier = regionFactor(region);
  const forecastStart = Math.ceil(days * 0.7);
  return Array.from({ length: days }, (_, index) => {
    const day = index + 1;
    const seasonalWave = Math.sin((day + crop.name.length * 3) / 8) * 0.13;
    const weeklyWave = Math.cos((day + crop.name.length) / 3.8) * 0.055;
    const trend = day * 0.0014;
    const demand = Math.max(0, Math.min(100, Math.round(crop.demand * multiplier * (0.82 + seasonalWave + weeklyWave + trend))));
    const forecastDemand = Math.max(0, Math.min(100, Math.round(
      demand * (1 + crop.movement / 100 * (day - forecastStart) / Math.max(1, days - forecastStart)),
    )));
    return {
      day,
      label: `Day ${day}`,
      history: day <= forecastStart ? demand : null,
      forecast: day >= forecastStart ? forecastDemand : null,
    };
  });
}

function makePriceSeries(cropName, region, days) {
  const crop = DEMO_CROPS.find((item) => item.name === cropName) || DEMO_CROPS[0];
  const regionPrice = crop.price * regionFactor(region);
  const forecastStart = Math.ceil(days * 0.7);
  const historicalPrices = Array.from({ length: forecastStart }, (_, index) => {
    const day = index + 1;
    const seasonalWave = Math.sin((day + crop.name.length * 2) / 9) * 0.035;
    const trend = day * 0.0007;
    return Math.max(1, Math.round(regionPrice * (0.94 + seasonalWave + trend)));
  });
  const lastPrice = historicalPrices[historicalPrices.length - 1] || Math.round(regionPrice);

  return Array.from({ length: days }, (_, index) => {
    const day = index + 1;
    const isForecast = day >= forecastStart;
    const forecastProgress = (day - forecastStart) / Math.max(1, days - forecastStart);
    const predicted = Math.max(1, Math.round(
      lastPrice * (1 + crop.movement / 100 * forecastProgress),
    ));
    const spread = 0.04 + forecastProgress * 0.06;
    return {
      day,
      label: `Day ${day}`,
      history: day <= forecastStart ? historicalPrices[day - 1] : null,
      forecast: isForecast ? predicted : null,
      min: isForecast ? Math.max(1, Math.round(predicted * (1 - spread))) : null,
      max: isForecast ? Math.round(predicted * (1 + spread)) : null,
    };
  });
}

function DemoTooltip({ active, payload, label, valueLabel = 'Index' }) {
  if (!active || !payload?.length) return null;
  const values = payload.filter((item) => item.value !== null && item.value !== undefined);
  if (!values.length) return null;
  return (
    <div className="ai-center__tooltip">
      <strong>{label}</strong>
      {values.map((item) => (
        <div className="ai-center__tooltip-row" key={item.dataKey}>
          <span>{item.name || valueLabel}</span>
          <b>{valueLabel === '₹/kg' ? `${currency(item.value)}/kg` : `${item.value} index`}</b>
        </div>
      ))}
      <small>Illustrative sample data</small>
    </div>
  );
}

function SectionHeading({ eyebrow, title, detail, action }) {
  return (
    <div className="ai-center__section-heading">
      <div>
        {eyebrow && <span className="ai-center__eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {detail && <p>{detail}</p>}
      </div>
      {action}
    </div>
  );
}

function SelectField({ label, value, onChange, children, icon: Icon }) {
  return (
    <label className="ai-center__field">
      <span>{Icon && <Icon size={15} aria-hidden="true" />}{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} aria-label={label}>
        {children}
      </select>
    </label>
  );
}

function getInitialSection() {
  const savedSection = window.sessionStorage.getItem(CENTER_SECTION_STORAGE_KEY);
  return CENTER_TABS.some((tab) => tab.id === savedSection) ? savedSection : 'overview';
}

function AIIntelligenceCenter() {
  const [activeSection, setActiveSection] = useState(getInitialSection);
  const [selectedCrop, setSelectedCrop] = useState('Tomato');
  const [region, setRegion] = useState('Maharashtra');
  const [period, setPeriod] = useState(30);
  const [season, setSeason] = useState(DEFAULT_SEASON);
  const [soil, setSoil] = useState('Loamy');
  const [water, setWater] = useState('Medium');
  const [comparedCrops, setComparedCrops] = useState(['Tomato', 'Wheat']);
  const [sellingForm, setSellingForm] = useState({
    crop: 'Tomato',
    quantity: '',
    location: '',
    cost: '',
    price: '',
  });
  const [sellingResult, setSellingResult] = useState(null);
  const [sellingError, setSellingError] = useState('');

  useEffect(() => {
    window.sessionStorage.setItem(CENTER_SECTION_STORAGE_KEY, activeSection);
  }, [activeSection]);

  const crop = DEMO_CROPS.find((item) => item.name === selectedCrop) || DEMO_CROPS[0];
  const demandData = useMemo(() => makeDemandSeries(selectedCrop, region, period), [selectedCrop, region, period]);
  const priceData = useMemo(() => makePriceSeries(selectedCrop, region, period), [selectedCrop, region, period]);
  const recentDemand = demandData.filter((item) => item.history !== null);
  const forecastDemand = demandData.filter((item) => item.forecast !== null);
  const demandAverage = Math.round(recentDemand.reduce((sum, item) => sum + item.history, 0) / Math.max(1, recentDemand.length));
  const recentActivity = recentDemand.slice(-Math.min(7, recentDemand.length));
  const marketActivityIndex = Math.round(
    recentActivity.reduce((sum, item) => sum + item.history, 0) / Math.max(1, recentActivity.length),
  );
  const nextDemand = forecastDemand[forecastDemand.length - 1]?.forecast || demandAverage;
  const demandChange = Math.round(((nextDemand - demandAverage) / Math.max(demandAverage, 1)) * 100);
  const latestPrice = [...priceData].reverse().find((item) => item.history !== null)?.history;
  const priceOutlook = [...priceData].reverse().find((item) => item.forecast !== null);
  const priceEstimate = priceOutlook?.forecast ?? latestPrice ?? Math.round(crop.price * regionFactor(region));
  const priceMinimum = priceOutlook?.min ?? priceEstimate;
  const priceMaximum = priceOutlook?.max ?? priceEstimate;
  const priceChangePct = latestPrice > 0
    ? Math.round(((priceEstimate - latestPrice) / latestPrice) * 1000) / 10
    : 0;
  const trendingCrops = useMemo(() => DEMO_CROPS
    .map((item) => {
      const sample = makeDemandSeries(item.name, region, period);
      const history = sample.filter((point) => point.history !== null);
      const demandIndex = Math.round(history.reduce((sum, point) => sum + point.history, 0) / Math.max(1, history.length));
      return { ...item, demandIndex };
    })
    .sort((a, b) => b.demandIndex - a.demandIndex)
    .slice(0, 4), [region, period]);

  const recommendations = useMemo(
    () => getCropRecommendations({ region, season, soil, water }),
    [region, season, soil, water],
  );

  const comparisonData = comparedCrops.map((name) => {
    const item = DEMO_CROPS.find((entry) => entry.name === name);
    if (!item) return null;
    const demandSeries = makeDemandSeries(name, region, period).filter((point) => point.history !== null);
    const demandIndex = Math.round(
      demandSeries.reduce((sum, point) => sum + point.history, 0) / Math.max(1, demandSeries.length),
    );
    const pricePoint = [...makePriceSeries(name, region, period)]
      .reverse()
      .find((point) => point.forecast !== null);
    return {
      name,
      demand: demandIndex,
      return: Math.round(((item.returnMin + item.returnMax) / 2) / 1200),
      priceMin: pricePoint?.min ?? Math.round(item.price * regionFactor(region)),
      priceMax: pricePoint?.max ?? Math.round(item.price * regionFactor(region)),
      cost: item.cost,
      returnMin: item.returnMin,
      returnMax: item.returnMax,
    };
  }).filter(Boolean);

  const updateSellingForm = (field) => (event) => {
    setSellingForm((current) => ({ ...current, [field]: event.target.value }));
    setSellingResult(null);
    setSellingError('');
  };

  const calculateSellingPlan = (event) => {
    event.preventDefault();
    const quantity = Number(sellingForm.quantity);
    const cost = Number(sellingForm.cost);
    const price = Number(sellingForm.price);
    if (!sellingForm.crop.trim() || !sellingForm.location.trim() || !sellingForm.quantity.trim()
      || !sellingForm.cost.trim() || !sellingForm.price.trim()) {
      setSellingError('Complete each field before calculating your estimate.');
      return;
    }
    if (![quantity, cost, price].every(Number.isFinite) || quantity <= 0 || cost < 0 || price <= 0) {
      setSellingError('Enter a quantity and selling price above zero and a valid non-negative cost.');
      return;
    }
    const revenue = quantity * price;
    const profit = revenue - cost;
    if (!Number.isFinite(revenue) || !Number.isFinite(profit)) {
      setSellingError('These values are too large to calculate safely. Use smaller estimates.');
      return;
    }
    const demandFit = (DEMO_CROPS.find((item) => item.name === sellingForm.crop)?.demand || 50);
    setSellingResult({
      revenue,
      cost,
      profit,
      demand: demandFit,
      strategy: demandFit >= 75
        ? 'Consider splitting your harvest into smaller lots and checking buyer offers before committing the full quantity.'
        : 'Compare offers from nearby buyers and consider staged sales to reduce timing risk.',
    });
  };

  const toggleComparedCrop = (name) => {
    setComparedCrops((current) => {
      if (current.includes(name)) return current.filter((item) => item !== name);
      if (current.length >= 3) return current;
      return [...current, name];
    });
  };

  const renderDemandChart = (height = 300) => (
    <div className="ai-center__chart" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={demandData} margin={{ top: 10, right: 12, bottom: 0, left: -12 }}>
          <defs>
            <linearGradient id="ai-demand-history" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#27865a" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#27865a" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="ai-demand-forecast" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#85c6a2" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#85c6a2" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 5" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} interval={Math.max(0, Math.floor(period / 7) - 1)} />
          <YAxis tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} width={34} />
          <Tooltip content={<DemoTooltip valueLabel="Demand index" />} />
          <ReferenceArea x1={`Day ${Math.ceil(period * 0.7)}`} x2={`Day ${period}`} fill="#27865a" fillOpacity={0.045} />
          <Area dataKey="history" name="Historical sample" type="monotone" stroke="#27865a" strokeWidth={2.5} fill="url(#ai-demand-history)" connectNulls />
          <Area dataKey="forecast" name="Illustrative outlook" type="monotone" stroke="#91bba0" strokeWidth={2.5} strokeDasharray="6 5" fill="url(#ai-demand-forecast)" connectNulls />
          <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ fontSize: 11, paddingBottom: 10 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );

  const renderPriceChart = (height = 300) => (
    <div className="ai-center__chart" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={priceData} margin={{ top: 12, right: 12, bottom: 0, left: -12 }}>
          <CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 5" vertical={false} />
          <XAxis dataKey="label" interval={Math.max(0, Math.floor(period / 7) - 1)} tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} width={42} />
          <Tooltip content={<DemoTooltip valueLabel="₹/kg" />} />
          <Area dataKey="max" name="Illustrative range" type="monotone" stroke="none" fill="#dfa74c" fillOpacity={0.12} connectNulls />
          <Area dataKey="min" name="Illustrative range floor" type="monotone" stroke="none" fill="var(--color-bg-primary)" fillOpacity={1} connectNulls />
          <Line dataKey="history" name="Historical sample" type="monotone" stroke="#27865a" strokeWidth={2.5} dot={{ r: 3, fill: '#27865a' }} connectNulls />
          <Line dataKey="forecast" name="Illustrative range midpoint" type="monotone" stroke="#dfa74c" strokeWidth={2.5} strokeDasharray="6 5" dot={{ r: 3, fill: '#dfa74c' }} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  const renderOverview = () => (
    <>
      <div className="ai-center__kpis">
        <article className="ai-center__kpi">
          <span className="ai-center__kpi-icon ai-center__kpi-icon--green"><Activity size={19} /></span>
          <span className="ai-center__kpi-label">Market demand index</span>
          <strong>{demandAverage}<small>/100</small></strong>
          <span className="ai-center__kpi-note"><ArrowUpRight size={14} /> Based on {period}-day sample history</span>
        </article>
        <article className="ai-center__kpi">
          <span className="ai-center__kpi-icon ai-center__kpi-icon--mint"><Wallet size={19} /></span>
          <span className="ai-center__kpi-label">Estimated price range</span>
          <strong>{currency(priceMinimum)}–{currency(priceMaximum)}<small>/kg</small></strong>
          <span className="ai-center__kpi-note">Sample estimate · {region}</span>
        </article>
        <article className="ai-center__kpi">
          <span className="ai-center__kpi-icon ai-center__kpi-icon--amber"><Sprout size={19} /></span>
          <span className="ai-center__kpi-label">Trending crops</span>
          <strong>{trendingCrops.length}<small> crops</small></strong>
          <span className="ai-center__kpi-note">{trendingCrops.slice(0, 2).map((item) => item.name).join(' · ')}</span>
        </article>
        <article className="ai-center__kpi">
          <span className="ai-center__kpi-icon ai-center__kpi-icon--blue"><BarChart3 size={19} /></span>
          <span className="ai-center__kpi-label">Market activity</span>
          <strong>{marketActivityIndex}<small> index</small></strong>
          <span className="ai-center__kpi-note">Recent sample observations</span>
        </article>
      </div>

      <div className="ai-center__overview-grid">
        <article className="ai-center__card ai-center__card--demand">
          <div className="ai-center__card-heading">
            <div><h3>Demand overview</h3><p>{crop.name} · {region} · index, not sales volume</p></div>
            <button type="button" className="ai-center__text-button" onClick={() => setActiveSection('demand')}>Explore <ArrowRight size={15} /></button>
          </div>
          {renderDemandChart(270)}
        </article>
        <article className="ai-center__card ai-center__card--price">
          <div className="ai-center__card-heading">
            <div><h3>Crop price trends</h3><p>Sample monthly estimates · ₹/kg</p></div>
            <button type="button" className="ai-center__icon-button" onClick={() => setActiveSection('prices')} aria-label="Open price trends"><ArrowRight size={17} /></button>
          </div>
          {renderPriceChart(270)}
          <div className="ai-center__range-note"><span>Illustrative next range</span><strong>{currency(priceMinimum)}–{currency(priceMaximum)} / kg</strong></div>
        </article>
      </div>

      <div className="ai-center__overview-grid ai-center__overview-grid--lower">
        <article className="ai-center__card">
          <div className="ai-center__card-heading"><div><h3>Top trending crops</h3><p>Ranked by sample demand index</p></div><Sprout className="ai-center__muted-icon" size={18} /></div>
          <div className="ai-center__trend-list">
            {trendingCrops.map((item, index) => (
              <button type="button" className="ai-center__trend-row" key={item.name} onClick={() => setSelectedCrop(item.name)}>
                <span className="ai-center__rank">{String(index + 1).padStart(2, '0')}</span>
                <span className="ai-center__trend-name"><strong>{item.name}</strong><small>{item.category}</small></span>
                <span className="ai-center__trend-meter"><i style={{ width: `${item.demandIndex}%` }} /></span>
                <b>{item.demandIndex}</b><ArrowRight size={15} />
              </button>
            ))}
          </div>
        </article>
        <article className="ai-center__card ai-center__insight-card">
          <div className="ai-center__card-heading"><div><h3>Recent market insights</h3><p>Signals from the sample dataset</p></div><Sparkles className="ai-center__muted-icon" size={18} /></div>
          <div className="ai-center__insight-list">
            <div className="ai-center__insight"><span className="ai-center__insight-icon"><TrendingUp size={17} /></span><div><strong>{crop.name} demand is {demandChange >= 0 ? 'building' : 'easing'}</strong><p>Sample index movement of {demandChange >= 0 ? '+' : ''}{demandChange}% over the selected period.</p></div></div>
            <div className="ai-center__insight"><span className="ai-center__insight-icon ai-center__insight-icon--amber"><CalendarDays size={17} /></span><div><strong>{season} planning window</strong><p>Check local soil and water conditions before changing your crop plan.</p></div></div>
            <button type="button" className="ai-center__text-button" onClick={() => setActiveSection('insights')}>View all insights <ArrowRight size={15} /></button>
          </div>
        </article>
      </div>
    </>
  );

  const renderDemand = () => (
    <div className="ai-center__stack">
      <SectionHeading eyebrow="DEMAND PLANNING" title="Demand forecast" detail="Compare sample demand history with an illustrative outlook. This is not a verified forecast." />
      <article className="ai-center__card">
        <div className="ai-center__card-heading ai-center__card-heading--wrap">
          <div><h3>{crop.name} demand · {region}</h3><p>Sample index, normalized from 0 to 100</p></div>
          <div className="ai-center__segmented" aria-label="Demand forecast range">
            {PERIOD_OPTIONS.map((option) => <button type="button" key={option.value} className={period === option.value ? 'is-selected' : ''} onClick={() => setPeriod(option.value)}>{option.label}</button>)}
          </div>
        </div>
        {renderDemandChart(360)}
        <div className="ai-center__chart-caption"><span><i className="ai-center__dot ai-center__dot--solid" /> Historical sample</span><span><i className="ai-center__dot ai-center__dot--dashed" /> Illustrative forecast</span><span className="ai-center__caption-note">The forecast segment is a demonstration only.</span></div>
      </article>
      <div className="ai-center__stat-grid">
        <div className="ai-center__stat"><span>Average historical index</span><strong>{demandAverage}</strong><small>Sample observations in this view</small></div>
        <div className="ai-center__stat"><span>Illustrative outlook</span><strong>{nextDemand}</strong><small>Final forecast point · not a live estimate</small></div>
        <div className="ai-center__stat"><span>Direction</span><strong className={demandChange >= 0 ? 'ai-center__positive' : 'ai-center__negative'}>{demandChange >= 0 ? <ArrowUpRight size={19} /> : <ArrowDownRight size={19} />}{Math.abs(demandChange)}%</strong><small>Compared with sample history</small></div>
      </div>
    </div>
  );

  const renderPrices = () => (
    <div className="ai-center__stack">
      <SectionHeading eyebrow="PRICE ANALYTICS" title="Crop price trends" detail="Historical and future values below are illustrative sample estimates, not live mandi prices." />
      <article className="ai-center__card">
        <div className="ai-center__card-heading"><div><h3>{crop.name} · {region}</h3><p>Sample history and illustrative {period}-day outlook · ₹ per kg</p></div>        <span className={`ai-center__trend-pill ${priceChangePct < 0 ? 'ai-center__trend-pill--down' : ''}`}>{priceChangePct < 0 ? <ArrowDownRight size={14} /> : <TrendingUp size={14} />} {priceChangePct > 0 ? '+' : ''}{priceChangePct}% sample movement</span></div>
        {renderPriceChart(350)}
        <div className="ai-center__price-range-grid">
          <div><span>Latest sample price</span><strong>{currency(latestPrice)}<small>/kg</small></strong></div>
        <div><span>Illustrative minimum</span><strong>{currency(priceMinimum)}<small>/kg</small></strong></div>
        <div><span>Illustrative maximum</span><strong>{currency(priceMaximum)}<small>/kg</small></strong></div>
        </div>
      </article>
      <div className="ai-center__notice"><CircleHelp size={17} /><span>Prices vary by variety, grade, timing and market. Confirm locally before making a selling decision.</span></div>
    </div>
  );

  const renderRecommendations = () => (
    <div className="ai-center__stack">
      <SectionHeading eyebrow="CROP PLANNING" title="Crop recommendation center" detail="Illustrative suitability scores from your selected region and growing conditions." />
      <article className="ai-center__card ai-center__filters-card">
        <SelectField label="Region" value={region} onChange={setRegion} icon={MapPin}>{REGIONS.map((item) => <option key={item}>{item}</option>)}</SelectField>
        <SelectField label="Season" value={season} onChange={setSeason} icon={CalendarDays}><option>Kharif</option><option>Rabi</option><option>Zaid</option></SelectField>
        <SelectField label="Soil type" value={soil} onChange={setSoil} icon={Leaf}><option>Loamy</option><option>Clay</option><option>Sandy loam</option><option>Black soil</option></SelectField>
        <SelectField label="Water availability" value={water} onChange={setWater} icon={Droplets}><option>Low</option><option>Medium</option><option>High</option></SelectField>
      </article>
      <div className="ai-center__recommendation-grid">
        {recommendations.map((item) => (
          <article className="ai-center__recommendation" key={item.name}>
            <div className="ai-center__recommendation-top"><span className="ai-center__crop-mark"><Sprout size={19} /></span><span className="ai-center__match">{item.matchScore}% fit</span></div>
            <h3>{item.name}</h3>
            <p className="ai-center__crop-meta">{item.category} <span>·</span> {item.seasons.join(' / ')}</p>
            <div className="ai-center__crop-metrics"><span>Sample demand<b>{item.demand}/100</b></span><span>Cultivation cost<b>{currency(item.cost)} / acre</b></span></div>
            <div className="ai-center__return"><span>Illustrative return range</span><strong>{currency(item.returnMin)}–{currency(item.returnMax)}</strong></div>
            <p className="ai-center__reason">{item.reason}</p>
            <button type="button" className="ai-center__outline-button" disabled={!comparedCrops.includes(item.name) && comparedCrops.length >= 3} onClick={() => toggleComparedCrop(item.name)}>
              {comparedCrops.includes(item.name) ? <><Check size={15} /> Added to comparison</> : <><ArrowRight size={15} /> Compare crop</>}
            </button>
          </article>
        ))}
      </div>
      {recommendations.length === 0 && <div className="ai-center__empty">No sample crop matches these conditions. Try a different soil or water selection.</div>}
    </div>
  );

  const renderSelling = () => (
    <div className="ai-center__stack">
      <SectionHeading eyebrow="SELLING ASSISTANT" title="Plan a selling scenario" detail="Use your own estimates to compare potential revenue and costs. No outcome is guaranteed." />
      <div className="ai-center__selling-grid">
        <form className="ai-center__card ai-center__selling-form" onSubmit={calculateSellingPlan} noValidate>
          <h3>Harvest & price details</h3>
          <label className="ai-center__input-field"><span>Crop name</span><select value={sellingForm.crop} onChange={updateSellingForm('crop')}>{DEMO_CROPS.map((item) => <option key={item.name}>{item.name}</option>)}</select></label>
          <label className="ai-center__input-field"><span>Available quantity (kg)</span><input type="number" min="0.01" step="any" value={sellingForm.quantity} onChange={updateSellingForm('quantity')} placeholder="e.g. 850" /></label>
          <label className="ai-center__input-field"><span>Location</span><input type="text" value={sellingForm.location} onChange={updateSellingForm('location')} placeholder="Village, district or market" /></label>
          <label className="ai-center__input-field"><span>Approximate cultivation cost (₹)</span><input type="number" min="0" step="any" value={sellingForm.cost} onChange={updateSellingForm('cost')} placeholder="e.g. 24000" /></label>
          <label className="ai-center__input-field"><span>Expected selling price (₹/kg)</span><input type="number" min="0.01" step="any" value={sellingForm.price} onChange={updateSellingForm('price')} placeholder="e.g. 32" /></label>
          {sellingError && <p className="ai-center__form-error" role="alert">{sellingError}</p>}
          <button type="submit" className="ai-center__primary-button"><Wallet size={16} /> Calculate sample scenario</button>
          <small className="ai-center__form-note">Your estimates stay in this browser session.</small>
        </form>
        <article className="ai-center__card ai-center__selling-result">
          <div className="ai-center__result-heading"><span className="ai-center__kpi-icon ai-center__kpi-icon--green"><Wallet size={19} /></span><div><span>ILLUSTRATIVE SCENARIO</span><h3>Estimated selling summary</h3></div></div>
          {sellingResult ? (
            <>
              <div className="ai-center__result-total"><span>Estimated total revenue</span><strong>{currency(sellingResult.revenue)}</strong><small>Quantity × your expected price</small></div>
              <div className="ai-center__result-rows"><div><span>Estimated cost</span><b>{currency(sellingResult.cost)}</b></div><div><span>Illustrative profit / loss</span><b className={sellingResult.profit >= 0 ? 'ai-center__positive' : 'ai-center__negative'}>{currency(sellingResult.profit)}</b></div><div><span>Sample demand index</span><b>{sellingResult.demand}/100</b></div></div>
              <div className="ai-center__strategy"><strong>Suggested approach</strong><p>{sellingResult.strategy}</p><small>Compare more than one buyer and account for transport, storage and quality.</small></div>
            </>
          ) : <div className="ai-center__result-placeholder"><Package size={28} /><p>Add your crop and price assumptions to see an illustrative revenue and cost breakdown.</p></div>}
        </article>
      </div>
    </div>
  );

  const renderInsights = () => (
    <div className="ai-center__stack">
      <SectionHeading eyebrow="MARKET SIGNALS" title="Insights & opportunities" detail="Sample demand and price indicators to help structure your next questions." />
      <div className="ai-center__signal-grid">
        <article className="ai-center__card ai-center__signal-card"><span className="ai-center__signal-icon ai-center__signal-icon--green"><TrendingUp size={19} /></span><span className="ai-center__eyebrow">HIGH SAMPLE DEMAND</span><h3>        {trendingCrops[0].name} leads the index</h3><p>Sample demand index is {trendingCrops[0].demandIndex}/100. Compare your local buyer interest before increasing supply.</p><span className="ai-center__signal-tag">Demand indicator · illustrative</span></article>
        <article className="ai-center__card ai-center__signal-card"><span className="ai-center__signal-icon ai-center__signal-icon--amber"><Activity size={19} /></span><span className="ai-center__eyebrow">PRICE MOVEMENT</span><h3>{crop.name} range is moving {crop.movement >= 0 ? 'upward' : 'downward'}</h3><p>Sample movement of {crop.movement > 0 ? '+' : ''}{crop.movement}% suggests reviewing offers and costs before choosing timing.</p><span className="ai-center__signal-tag">Not a live mandi alert</span></article>
        <article className="ai-center__card ai-center__signal-card"><span className="ai-center__signal-icon ai-center__signal-icon--blue"><Droplets size={19} /></span><span className="ai-center__eyebrow">SUPPLY & CONDITIONS</span><h3>Plan with local water availability</h3><p>High water needs can change crop economics. Check local supply and advisory information before planting.</p><span className="ai-center__signal-tag">Seasonal opportunity · sample</span></article>
        <article className="ai-center__card ai-center__signal-card"><span className="ai-center__signal-icon ai-center__signal-icon--mint"><MapPin size={19} /></span><span className="ai-center__eyebrow">SELLING OPPORTUNITY</span><h3>Compare nearby market options</h3><p>Review grade, transport and buyer terms alongside the sample price range for {region}.</p><span className="ai-center__signal-tag">Potential opportunity · verify locally</span></article>
      </div>
    </div>
  );

  const renderCompare = () => (
    <div className="ai-center__stack">
      <SectionHeading eyebrow="SCENARIO PLANNING" title="Compare crops" detail="Select up to three crops. Returns and costs are illustrative estimates per acre." />
      <article className="ai-center__card">
        <div className="ai-center__compare-picker">
          {DEMO_CROPS.map((item) => <button type="button" key={item.name} className={comparedCrops.includes(item.name) ? 'is-selected' : ''} disabled={!comparedCrops.includes(item.name) && comparedCrops.length >= 3} onClick={() => toggleComparedCrop(item.name)}>{item.name}{comparedCrops.includes(item.name) && <Check size={14} />}</button>)}
        </div>
        <div className="ai-center__compare-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={comparisonData} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}><CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="name" tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis domain={[0, 100]} tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip content={<DemoTooltip />} /><Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: 11 }} /><Bar dataKey="demand" name="Demand index" fill="#27865a" radius={[5, 5, 0, 0]} /><Bar dataKey="return" name="Return index*" fill="#a8d7ba" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div>
        <p className="ai-center__caption-note">*Return is normalized for chart comparison; see estimated ranges below for sample values.</p>
        <div className="ai-center__comparison-table-wrap"><table className="ai-center__comparison-table"><thead><tr><th>Crop</th><th>Sample demand</th><th>Price range / kg</th><th>Cost / acre</th><th>Illustrative return / acre</th></tr></thead><tbody>{comparisonData.map((item) => <tr key={item.name}><th>{item.name}</th><td>{item.demand}/100</td><td>{currency(item.priceMin)}–{currency(item.priceMax)}</td><td>{currency(item.cost)}</td><td>{currency(item.returnMin)}–{currency(item.returnMax)}</td></tr>)}</tbody></table></div>
        {comparisonData.length === 0 && <div className="ai-center__empty">Choose at least one crop to compare scenarios.</div>}
      </article>
      <div className="ai-center__notice"><CircleHelp size={17} /><span>Estimates do not include every farm-specific expense or risk. Validate assumptions with local sources before making a decision.</span></div>
    </div>
  );

  const content = {
    overview: renderOverview,
    demand: renderDemand,
    prices: renderPrices,
    recommendations: renderRecommendations,
    selling: renderSelling,
    insights: renderInsights,
    compare: renderCompare,
  };

  return (
    <section className="ai-center" aria-label="AI Intelligence Center">
      <header className="ai-center__header">
        <div className="ai-center__heading">
          <span className="ai-center__header-icon"><Sparkles size={20} /></span>
          <div><span className="ai-center__eyebrow">KISANSETU INTELLIGENCE</span><h1>AI Intelligence Center</h1><p>Data-driven insights for smarter agricultural decisions.</p></div>
        </div>
        <span className="ai-center__demo-badge"><span /> SIMULATED AI DEMO</span>
      </header>
      <div className="ai-center__notice ai-center__notice--banner"><CircleHelp size={16} /><span>{SAMPLE_NOTICE}</span></div>
      <div className="ai-center__toolbar">
        <SelectField label="Crop" value={selectedCrop} onChange={setSelectedCrop} icon={Sprout}>{DEMO_CROPS.map((item) => <option key={item.name}>{item.name}</option>)}</SelectField>
        <SelectField label="Region" value={region} onChange={setRegion} icon={MapPin}>{REGIONS.map((item) => <option key={item}>{item}</option>)}</SelectField>
        <SelectField label="Date range" value={String(period)} onChange={(value) => setPeriod(Number(value))} icon={CalendarDays}>{PERIOD_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</SelectField>
      </div>
      <nav className="ai-center__tabs" aria-label="AI intelligence sections">
        {CENTER_TABS.map((tab) => <button type="button" key={tab.id} className={activeSection === tab.id ? 'is-active' : ''} aria-current={activeSection === tab.id ? 'page' : undefined} onClick={() => setActiveSection(tab.id)}><tab.icon size={16} /><span>{tab.label}</span></button>)}
      </nav>
      <main className="ai-center__content" key={activeSection}>{content[activeSection]()}</main>
      <footer className="ai-center__footer"><span><Cloud size={14} /> All analytics shown here use deterministic sample data.</span><span>Not a live forecast · Not financial advice</span></footer>
    </section>
  );
}

export default AIIntelligenceCenter;
