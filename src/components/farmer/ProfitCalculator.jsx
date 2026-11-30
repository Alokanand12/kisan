import { useMemo, useState } from 'react';
import { Calculator, Eraser, RotateCcw } from 'lucide-react';

const INITIAL_COSTS = {
  production: '',
  transportation: '',
  other: '',
  sellingPrice: '',
  quantity: '',
};

function ProfitCalculator() {
  const [costs, setCosts] = useState(INITIAL_COSTS);
  const [hasCalculated, setHasCalculated] = useState(false);

  const result = useMemo(() => {
    const production = Number(costs.production) || 0;
    const transportation = Number(costs.transportation) || 0;
    const other = Number(costs.other) || 0;
    const revenue = (Number(costs.sellingPrice) || 0) * (Number(costs.quantity) || 0);
    const expenses = production + transportation + other;
    const profit = revenue - expenses;
    return {
      revenue,
      expenses,
      profit,
      margin: revenue > 0 ? (profit / revenue) * 100 : 0,
    };
  }, [costs]);

  const update = (field) => (event) => {
    setHasCalculated(true);
    setCosts((previous) => ({ ...previous, [field]: event.target.value }));
  };

  const reset = () => {
    setCosts(INITIAL_COSTS);
    setHasCalculated(false);
  };

  const clearInputs = () => {
    setCosts(INITIAL_COSTS);
    setHasCalculated(true);
  };

  return (
    <div className="ks-fd-stack">
      <section className="ks-fd-panel">
        <div className="ks-fd-panel__header">
          <div>
            <h3><Calculator size={19} aria-hidden="true" /> Profit calculator</h3>
            <p className="ks-fd-muted">Estimate costs and returns for a crop batch. Values stay in this browser.</p>
          </div>
          <span className="ks-fd-tag">Planning estimate</span>
        </div>

        <div className="ks-fd-calculator-grid">
          <div className="ks-fd-form ks-fd-calculator-fields">
            <label>
              Production cost (₹)
              <input type="number" min="0" step="0.01" value={costs.production} onChange={update('production')} placeholder="0.00" />
            </label>
            <label>
              Transportation cost (₹)
              <input type="number" min="0" step="0.01" value={costs.transportation} onChange={update('transportation')} placeholder="0.00" />
            </label>
            <label>
              Other expenses (₹)
              <input type="number" min="0" step="0.01" value={costs.other} onChange={update('other')} placeholder="0.00" />
            </label>
            <label>
              Selling price per kg (₹)
              <input type="number" min="0" step="0.01" value={costs.sellingPrice} onChange={update('sellingPrice')} placeholder="0.00" />
            </label>
            <label>
              Quantity (kg)
              <input type="number" min="0" step="0.1" value={costs.quantity} onChange={update('quantity')} placeholder="0" />
            </label>
            <div className="ks-fd-calculator-controls">
              <button type="button" className="ks-fd-button ks-fd-button--secondary" onClick={clearInputs}>
                <Eraser size={15} aria-hidden="true" /> Clear inputs
              </button>
              <button type="button" className="ks-fd-button ks-fd-button--secondary ks-fd-calculator-reset" onClick={reset}>
                <RotateCcw size={15} aria-hidden="true" /> Reset calculator
              </button>
            </div>
          </div>

          <div className="ks-fd-calculator-results" aria-live="polite">
            <div className="ks-fd-calculator-results__heading">
              <span>Estimated results</span>
              <small>Frontend-only calculation</small>
            </div>
            <div><span>Total revenue</span><strong>₹{result.revenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</strong></div>
            <div><span>Total expenses</span><strong>₹{result.expenses.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</strong></div>
            <div className={`ks-fd-calculator-profit ${result.profit < 0 ? 'is-loss' : ''}`}>
              <span>Estimated profit</span>
              <strong>{hasCalculated ? '₹' : '—'}{hasCalculated ? result.profit.toLocaleString('en-IN', { maximumFractionDigits: 2 }) : ''}</strong>
            </div>
            <div><span>Profit margin</span><strong>{hasCalculated ? `${result.margin.toFixed(1)}%` : '—'}</strong></div>
            <p>Estimate only; actual returns depend on grade, waste, fees and final sale price.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ProfitCalculator;
