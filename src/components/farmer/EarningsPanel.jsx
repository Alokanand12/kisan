import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  IndianRupee,
  MessageCircle,
  Phone,
  Scale,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {
  calculateFarmerPayout,
  DEMO_MSP_BY_CATEGORY,
  DEMO_SUPPORT_EMAIL,
  DEMO_SUPPORT_HELPLINE,
  DEMO_SUPPORT_WHATSAPP,
  PAYMENT_SLA_TEXT,
  PLATFORM_FEE_PERCENT,
} from '../../constants/platformFees';
import { computePriceBreakdown } from '../product/PriceBreakdownCard';

function isDelivered(order) {
  return String(order.status || '').toLowerCase() === 'delivered';
}

function getPaymentStepIndex(status) {
  const normalized = String(status || '').toLowerCase();
  if (normalized === 'delivered') return 3;
  if (['shipped', 'in_transit', 'picked_up', 'out_for_delivery'].includes(normalized)) return 1;
  return 0;
}

const PAYMENT_STEPS = ['Order placed', 'Dispatched', 'Delivered', 'Payment released'];

function EarningsPanel({ totalEarnings = 0, orders = [], products = [] }) {
  const deliveredOrders = orders.filter(isDelivered);
  const [now] = useState(() => new Date());
  const thisMonth = deliveredOrders
    .filter((order) => {
      const date = new Date(order.date);
      return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
    })
    .reduce((sum, order) => sum + Number(order.amount || 0), 0);

  const feeBreakdown = calculateFarmerPayout(totalEarnings);
  const sampleProduct = products[0] || { pricePerUnit: 40, category: 'Vegetables', name: 'Sample produce' };
  const fairness = computePriceBreakdown(sampleProduct);
  const mspValue = DEMO_MSP_BY_CATEGORY[sampleProduct.category] || null;
  const mandiDiffPct = fairness.mandiPrice > 0
    ? Math.round(((fairness.kisanSetuPrice - fairness.mandiPrice) / fairness.mandiPrice) * 100)
    : 0;

  return (
    <div className="ks-fd-stack">
      <div className="ks-fd-stats-grid ks-fd-earnings-summary">
        <div className="ks-fd-stat-card">
          <div className="ks-fd-stat-card__top">
            <span className="ks-fd-stat-card__title">Total earnings (gross)</span>
            <span className="ks-fd-stat-card__icon ks-fd-stat-card__icon--accent"><IndianRupee size={18} aria-hidden="true" /></span>
          </div>
          <div className="ks-fd-stat-card__value">₹{Number(totalEarnings).toLocaleString('en-IN')}</div>
          <div className="ks-fd-stat-card__sub">Net after {PLATFORM_FEE_PERCENT}% fee: ₹{feeBreakdown.netAmount.toLocaleString('en-IN')}</div>
        </div>

        <div className="ks-fd-stat-card">
          <div className="ks-fd-stat-card__top">
            <span className="ks-fd-stat-card__title">Delivered this month</span>
            <span className="ks-fd-stat-card__icon"><TrendingUp size={18} aria-hidden="true" /></span>
          </div>
          <div className="ks-fd-stat-card__value">₹{thisMonth.toLocaleString('en-IN')}</div>
          <div className="ks-fd-stat-card__sub">{PAYMENT_SLA_TEXT}</div>
        </div>
      </div>

      {/* Fee Transparency Card */}
      <section className="ks-fd-panel" aria-label="Fee transparency breakdown">
        <div className="ks-fd-panel__header">
          <div>
            <h3><ShieldCheck size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />Fee Transparency</h3>
            <p className="ks-fd-muted">No hidden mandi commission. Single flat platform fee from platformFees.js.</p>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
          <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--color-bg, #f4f3e8)' }}>
            <small style={{ color: 'var(--color-text-secondary)' }}>Farmer ne becha</small>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
              ₹{feeBreakdown.gross.toLocaleString('en-IN')}
            </div>
          </div>
          <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(233,162,59,0.14)' }}>
            <small style={{ color: '#8a5508' }}>Platform fee ({feeBreakdown.feePercent}%)</small>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#8a5508' }}>
              −₹{feeBreakdown.feeAmount.toLocaleString('en-IN')}
            </div>
          </div>
          <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--color-light-green, #e8f2e9)' }}>
            <small style={{ color: 'var(--color-primary)' }}>Farmer ko mila</small>
            <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>
              ₹{feeBreakdown.netAmount.toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </section>

      {/* Price Fairness Indicator */}
      <section className="ks-fd-panel" aria-label="Price fairness indicator">
        <div className="ks-fd-panel__header">
          <div>
            <h3><Scale size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />Price Fairness Indicator</h3>
            <p className="ks-fd-muted">Demo comparison for {sampleProduct.name} ({sampleProduct.category})</p>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
            <div><small className="ks-fd-muted">Your Price</small><div style={{ fontWeight: 700 }}>₹{fairness.kisanSetuPrice}/{sampleProduct.unit || 'kg'}</div></div>
            <div><small className="ks-fd-muted">Mandi Price (est.)</small><div style={{ fontWeight: 700 }}>₹{fairness.mandiPrice}/{sampleProduct.unit || 'kg'}</div></div>
            {mspValue && (
              <div><small className="ks-fd-muted">MSP (demo ref.)</small><div style={{ fontWeight: 700 }}>₹{mspValue}/kg</div></div>
            )}
          </div>
          <span className="ks-fd-badge ks-fd-badge--success">
            Aapka price mandi se {Math.abs(mandiDiffPct)}% {mandiDiffPct >= 0 ? 'zyada' : 'kam'} hai
          </span>
        </div>
      </section>

      {/* Payment Tracker */}
      <section className="ks-fd-panel" aria-label="Payment tracker">
        <div className="ks-fd-panel__header">
          <div>
            <h3><Clock size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />Payment Tracker</h3>
            <p className="ks-fd-muted">{PAYMENT_SLA_TEXT} (demo frontend status).</p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="ks-fd-empty">
            <IndianRupee size={26} aria-hidden="true" />
            <h3>No orders to track yet</h3>
            <p>Each order will show its payout progress: Order placed → Dispatched → Delivered → Payment released.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {orders.slice(0, 6).map((order) => {
              const stepIdx = getPaymentStepIndex(order.status);
              const payout = calculateFarmerPayout(order.amount);
              return (
                <div key={order.id} style={{ padding: '12px', border: '1px solid var(--color-border)', borderRadius: '10px', display: 'grid', gap: '8px' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px' }}>
                    <strong>{order.id} · {order.productName}</strong>
                    <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                      Net ₹{payout.netAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {PAYMENT_STEPS.map((label, idx) => {
                      const done = idx <= stepIdx;
                      return (
                        <span
                          key={label}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 10px',
                            borderRadius: '999px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            background: done ? 'var(--color-light-green, #e8f2e9)' : 'var(--color-bg, #f4f3e8)',
                            color: done ? 'var(--color-primary, #174d32)' : 'var(--color-text-secondary)',
                          }}
                        >
                          {done && <CheckCircle2 size={12} aria-hidden="true" />}
                          {label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Support Card */}
      <section className="ks-fd-panel" aria-label="Farmer support helpline">
        <div className="ks-fd-panel__header">
          <div>
            <h3>Farmer Support (Demo)</h3>
            <p className="ks-fd-muted">Placeholder contact details for payout or order questions.</p>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '0.9rem', fontWeight: 600 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Phone size={15} /> {DEMO_SUPPORT_HELPLINE}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><MessageCircle size={15} /> {DEMO_SUPPORT_WHATSAPP}</span>
          <span>{DEMO_SUPPORT_EMAIL}</span>
        </div>
      </section>
    </div>
  );
}

export default EarningsPanel;
