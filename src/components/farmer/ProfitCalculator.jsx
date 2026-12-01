import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calculator, RotateCcw } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import './ProfitCalculator.css';

const INITIAL_VALUES = {
  crop: '',
  landArea: '',
  production: '',
  sellingPrice: '',
  seed: '',
  fertilizer: '',
  labour: '',
  transportation: '',
  other: '',
};

const EXPENSE_FIELDS = [
  ['seed', 'special.seedCost', '#4b9b6b'],
  ['fertilizer', 'special.fertilizerCost', '#77b88b'],
  ['labour', 'special.labourCost', '#e3a23b'],
  ['transportation', 'special.transportCost', '#5289a8'],
  ['other', 'special.otherExpenses', '#8e72bb'],
];

const amount = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

const formatRupees = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

function ProfitCalculator() {
  const { t } = useLanguage();
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState([]);
  const [calculated, setCalculated] = useState(false);

  const result = useMemo(() => {
    const expenses = EXPENSE_FIELDS.map(([key, labelKey, color]) => ({
      name: t(labelKey),
      value: amount(values[key]),
      color,
    }));
    const totalCost = expenses.reduce((sum, item) => sum + item.value, 0);
    const production = amount(values.production);
    const revenue = production * amount(values.sellingPrice);
    const profit = revenue - totalCost;
    return {
      expenses: expenses.filter((item) => item.value > 0),
      totalCost,
      revenue,
      profit,
      costPerUnit: production > 0 ? totalCost / production : 0,
      profitPerUnit: production > 0 ? profit / production : 0,
      breakEvenPrice: production > 0 ? totalCost / production : 0,
      production,
    };
  }, [t, values]);

  const update = (key) => (event) => {
    const { value } = event.target;
    if (key !== 'crop' && value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0)) return;
    setValues((current) => ({ ...current, [key]: value }));
  };

  const handleCalculate = (event) => {
    event.preventDefault();
    const nextErrors = [];
    if (!values.crop.trim()) nextErrors.push(t('special.cropName'));
    if (!Number.isFinite(Number(values.landArea)) || Number(values.landArea) <= 0) nextErrors.push(t('special.landArea'));
    if (!Number.isFinite(Number(values.production)) || Number(values.production) <= 0) nextErrors.push(t('special.expectedProduction'));
    if (values.sellingPrice === '' || !Number.isFinite(Number(values.sellingPrice)) || Number(values.sellingPrice) < 0) nextErrors.push(t('special.sellingPrice'));
    setErrors(nextErrors);
    setCalculated(nextErrors.length === 0);
  };

  const reset = () => {
    setValues(INITIAL_VALUES);
    setErrors([]);
    setCalculated(false);
  };

  const inputFields = [
    { key: 'crop', label: t('special.cropName'), type: 'text', step: undefined },
    { key: 'landArea', label: t('special.landArea'), type: 'number', step: '0.01' },
    { key: 'production', label: t('special.expectedProduction'), type: 'number', step: '0.1' },
    { key: 'sellingPrice', label: t('special.sellingPrice'), type: 'number', step: '0.01' },
    ...EXPENSE_FIELDS.map(([key, labelKey]) => ({ key, label: t(labelKey), type: 'number', step: '0.01' })),
  ];

  return (
    <div className="ks-profit">
      <section className="ks-profit__panel">
        <div className="ks-profit__heading">
          <div><span className="ks-special__eyebrow">{t('special.profitTitle')}</span><h2><Calculator size={20} />{values.crop || t('special.profitTitle')}</h2></div>
          <button type="button" className="ks-profit__reset" onClick={reset}><RotateCcw size={15} />{t('special.resetCalculator')}</button>
        </div>
        <p className="ks-profit__disclaimer">{t('special.profitNote')}</p>
        <form className="ks-profit__form" onSubmit={handleCalculate} noValidate>
          {inputFields.map((field) => (
            <label key={field.key}>
              <span>{field.label}</span>
              <input
                type={field.type}
                min={field.type === 'number' ? '0' : undefined}
                step={field.step}
                value={values[field.key]}
                onChange={update(field.key)}
                inputMode={field.type === 'number' ? 'decimal' : undefined}
              />
            </label>
          ))}
          <button type="submit" className="ks-profit__calculate"><Calculator size={17} />{t('special.calculate')}</button>
        </form>
        {errors.length > 0 && <p className="ks-profit__error" role="alert">{t('special.enterValidInputs')} {errors.join(', ')}</p>}
      </section>

      <section className="ks-profit__results" aria-live="polite">
        {[
          [t('special.totalCost'), formatRupees(result.totalCost)],
          [t('special.expectedRevenue'), formatRupees(result.revenue)],
          [t('special.estimatedProfit'), calculated ? formatRupees(result.profit) : '—'],
          [t('special.costPerUnit'), calculated ? formatRupees(result.costPerUnit) : '—'],
          [t('special.profitPerUnit'), calculated ? formatRupees(result.profitPerUnit) : '—'],
          [t('special.breakEvenPrice'), calculated ? formatRupees(result.breakEvenPrice) : '—'],
        ].map(([label, value], index) => (
          <article className={`ks-profit__metric${index === 2 && result.profit < 0 ? ' is-loss' : ''}`} key={label}>
            <span>{label}</span><strong>{value}</strong>{index === 5 && <small>{t('special.perKilogram')}</small>}
          </article>
        ))}
      </section>

      <section className="ks-profit__charts">
        <article className="ks-profit__panel">
          <div className="ks-profit__chart-heading"><h3>{t('special.expenseBreakdown')}</h3><span>{formatRupees(result.totalCost)}</span></div>
          {calculated && result.expenses.length > 0 ? (
            <div className="ks-profit__chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={result.expenses} dataKey="value" nameKey="name" innerRadius="54%" outerRadius="82%" paddingAngle={3}>{result.expenses.map((entry) => <Cell key={entry.name} fill={entry.color} />)}</Pie><Tooltip formatter={(value) => formatRupees(value)} contentStyle={{ background: 'var(--color-elevated)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }} /></PieChart></ResponsiveContainer></div>
          ) : <div className="ks-profit__chart-empty">{calculated ? t('special.otherExpenses') : t('special.calculate')}</div>}
        </article>
        <article className="ks-profit__panel">
          <div className="ks-profit__chart-heading"><h3>{t('special.revenueVsCost')}</h3><span>{values.crop || '—'}</span></div>
          {calculated ? (
            <div className="ks-profit__chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={[{ name: t('special.expectedRevenue'), value: result.revenue }, { name: t('special.totalCost'), value: result.totalCost }]} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}><CartesianGrid stroke="var(--color-chart-grid)" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="name" tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis tick={{ fill: 'var(--color-chart-axis)', fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip formatter={(value) => formatRupees(value)} contentStyle={{ background: 'var(--color-elevated)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }} /><Bar dataKey="value" name={t('special.expectedRevenue')} radius={[5, 5, 0, 0]}>{[0, 1].map((index) => <Cell key={index} fill={index === 0 ? '#27865a' : '#e3a23b'} />)}</Bar></BarChart></ResponsiveContainer></div>
          ) : <div className="ks-profit__chart-empty">{t('special.calculate')}</div>}
        </article>
      </section>
      <p className="ks-profit__footnote">{t('special.profitNote')}</p>
    </div>
  );
}

export default ProfitCalculator;
