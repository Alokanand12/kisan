import { useMemo, useState } from 'react';
import { AlertTriangle, CalendarDays, Package, Save } from 'lucide-react';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function getHarvestMonth(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.getMonth();
}

function getStockStatus(product) {
  const quantity = Number(product.quantity || 0);
  if (quantity <= 0 || product.status === 'Out of Stock') return 'Out of stock';
  return quantity <= 10 ? 'Low stock' : 'In stock';
}

function InventoryPanel({ products, onUpdateStock }) {
  const [quantities, setQuantities] = useState(() =>
    Object.fromEntries(products.map((product) => [product.id, String(product.quantity ?? 0)]))
  );
  const [savedProductId, setSavedProductId] = useState('');
  const [invalidProductId, setInvalidProductId] = useState('');

  const summary = useMemo(() => ({
    totalStock: products.reduce((sum, product) => sum + Number(product.quantity || 0), 0),
    lowStock: products.filter((product) => {
      const quantity = Number(product.quantity || 0);
      return quantity > 0 && quantity <= 10 && product.status !== 'Out of Stock';
    }),
    outOfStock: products.filter((product) =>
      Number(product.quantity || 0) <= 0 || product.status === 'Out of Stock'
    ),
  }), [products]);

  const harvestCounts = useMemo(() => {
    const counts = Array(12).fill(0);
    products.forEach((product) => {
      const month = getHarvestMonth(product.harvestDate);
      if (month !== null) counts[month] += 1;
    });
    return counts;
  }, [products]);

  const saveQuantity = (product) => {
    if (quantities[product.id] === '') {
      setSavedProductId('');
      setInvalidProductId(product.id);
      return;
    }
    const quantity = Number(quantities[product.id]);
    if (!Number.isFinite(quantity) || quantity < 0) {
      setSavedProductId('');
      setInvalidProductId(product.id);
      return;
    }
    setInvalidProductId('');
    onUpdateStock(product, quantity);
    setSavedProductId(product.id);
  };

  return (
    <div className="ks-fd-stack">
      <div className="ks-fd-stats-grid ks-fd-inventory-summary">
        <div className="ks-fd-stat-card">
          <div className="ks-fd-stat-card__top">
            <span className="ks-fd-stat-card__title">Total stock</span>
            <span className="ks-fd-stat-card__icon"><Package size={18} /></span>
          </div>
          <div className="ks-fd-stat-card__value">{summary.totalStock.toLocaleString('en-IN')}</div>
          <div className="ks-fd-stat-card__sub">Across your listed products</div>
        </div>
        <div className="ks-fd-stat-card">
          <div className="ks-fd-stat-card__top">
            <span className="ks-fd-stat-card__title">Low stock</span>
            <span className="ks-fd-stat-card__icon ks-fd-stat-card__icon--warning"><AlertTriangle size={18} /></span>
          </div>
          <div className="ks-fd-stat-card__value">{summary.lowStock.length}</div>
          <div className="ks-fd-stat-card__sub">10 units or fewer</div>
        </div>
        <div className="ks-fd-stat-card">
          <div className="ks-fd-stat-card__top">
            <span className="ks-fd-stat-card__title">Out of stock</span>
            <span className="ks-fd-stat-card__icon ks-fd-stat-card__icon--warning"><Package size={18} /></span>
          </div>
          <div className="ks-fd-stat-card__value">{summary.outOfStock.length}</div>
          <div className="ks-fd-stat-card__sub">Unavailable marketplace listings</div>
        </div>
      </div>

      <section className="ks-fd-panel">
        <div className="ks-fd-panel__header">
          <div>
            <h3>Inventory controls</h3>
            <p className="ks-fd-muted">Stock updates immediately sync to your marketplace listings.</p>
          </div>
        </div>
        {products.length === 0 ? (
          <div className="ks-fd-empty">
            <Package size={28} aria-hidden="true" />
            <h3>No inventory yet</h3>
            <p>Add a product to start tracking its available stock.</p>
          </div>
        ) : (
          <div className="ks-fd-table-wrap">
            <table className="ks-fd-table ks-fd-inventory-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Current stock</th>
                  <th>Status</th>
                  <th>Update quantity</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const status = getStockStatus(product);
                  return (
                    <tr key={product.id}>
                      <td><strong>{product.name}</strong><small>{product.category}</small></td>
                      <td>{Number(product.quantity || 0).toLocaleString('en-IN')} {product.unit || 'kg'}</td>
                      <td>
                        <span className={`ks-fd-badge ${status === 'In stock' ? 'ks-fd-badge--success' : 'ks-fd-badge--warn'}`}>
                          {status}
                        </span>
                      </td>
                      <td>
                        <div className="ks-fd-stock-editor">
                          <input
                            type="number"
                            min="0"
                            step="0.1"
                            value={quantities[product.id] ?? String(product.quantity ?? 0)}
                            aria-invalid={invalidProductId === product.id}
                            aria-label={`New stock quantity for ${product.name}`}
                            onChange={(event) => {
                              setSavedProductId('');
                              setInvalidProductId('');
                              setQuantities((previous) => ({ ...previous, [product.id]: event.target.value }));
                            }}
                          />
                          <button
                            type="button"
                            className="ks-fd-button ks-fd-button--secondary"
                            onClick={() => saveQuantity(product)}
                          >
                            <Save size={15} aria-hidden="true" /> Update
                          </button>
                        </div>
                        {invalidProductId === product.id && <small className="ks-fd-inline-error">Enter a zero or positive quantity.</small>}
                        {savedProductId === product.id && <small className="ks-fd-inline-success">Stock updated</small>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="ks-fd-panel">
        <div className="ks-fd-panel__header">
          <div>
            <h3><CalendarDays size={18} aria-hidden="true" /> Crop availability calendar</h3>
            <p className="ks-fd-muted">Harvest dates from your product listings. Months without dates are not estimated.</p>
          </div>
          <span className="ks-fd-tag">Your listings</span>
        </div>
        <div className="ks-fd-calendar">
          {MONTHS.map((month, index) => (
            <div className="ks-fd-calendar__month" key={month}>
              <strong>{month}</strong>
              <span>{harvestCounts[index]}</span>
              <small>{harvestCounts[index] === 1 ? 'listing' : 'listings'}</small>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default InventoryPanel;
