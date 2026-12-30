import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { acceptQuote, closeRfq, createRfq, readRfqs, RFQ_UPDATED_EVENT, saveRfqs } from '../../utils/rfqFlow';
import './BulkRFQWorkspace.css';

const initial = { crop: '', quantity: '', unit: 'kg', deliveryDate: '', deliveryLocation: '', maxPrice: '' };

export default function BulkRFQWorkspace() {
  const { user } = useAuth();
  const [form, setForm] = useState(initial);
  const [rfqs, setRfqs] = useState(readRfqs);
  const [notice, setNotice] = useState('');
  const own = rfqs.filter((rfq) => String(rfq.buyerId) === String(user?.id || user?.email));

  useEffect(() => {
    const refresh = () => setRfqs(readRfqs());
    window.addEventListener(RFQ_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(RFQ_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const submit = (event) => {
    event.preventDefault();
    if (!form.crop.trim() || Number(form.quantity) <= 0 || !form.deliveryDate || !form.deliveryLocation.trim() || Number(form.maxPrice) <= 0) {
      setNotice('Sabhi fields sahi bharen.');
      return;
    }
    const next = [createRfq(user, form), ...readRfqs()];
    if (!saveRfqs(next)) {
      setNotice('RFQ save nahi hua.');
      return;
    }
    setForm(initial);
    setNotice('Requirement posted.');
  };

  const accept = (rfqId, quoteId) => {
    const result = acceptQuote(rfqId, quoteId, user);
    setNotice(result.success ? 'Quote accepted. Order bana diya gaya.' : result.error);
  };

  return (
    <div className="ks-bulk-rfq">
      <header><span>BULK BUYER WORKSPACE</span><h1>Post Requirement</h1><p>Bulk RFQ post karein aur quotes accept karen.</p></header>
      <form onSubmit={submit} className="ks-bulk-rfq__form">
        <label>Crop<input value={form.crop} onChange={(e) => setForm({ ...form, crop: e.target.value })} /></label>
        <label>Quantity<input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></label>
        <label>Unit<select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}><option>kg</option><option>quintal</option><option>ton</option></select></label>
        <label>Delivery date<input type="date" value={form.deliveryDate} onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} /></label>
        <label>Delivery location<input value={form.deliveryLocation} onChange={(e) => setForm({ ...form, deliveryLocation: e.target.value })} /></label>
        <label>Max price / unit<input type="number" value={form.maxPrice} onChange={(e) => setForm({ ...form, maxPrice: e.target.value })} /></label>
        <button type="submit">Post Requirement</button>
      </form>
      {notice && <p className="ks-bulk-rfq__notice" role="status">{notice}</p>}
      <section>
        <h2>My RFQs & Quotes</h2>
        {own.length === 0 ? <p>No requirement posted yet.</p> : own.map((rfq) => (
          <article key={rfq.id} className="ks-bulk-rfq__card">
            <h3>{rfq.crop} · {rfq.quantity} {rfq.unit}</h3>
            <p>{rfq.deliveryLocation} · {rfq.deliveryDate} · Max ₹{rfq.maxPrice}/{rfq.unit} · {rfq.status}</p>
            {(rfq.quotes || []).map((quote) => (
              <div key={quote.id} className="ks-bulk-rfq__quote">
                <strong>{quote.sellerName} ({quote.sellerRole})</strong>
                <span>₹{quote.price}/{rfq.unit} · {quote.quantity} {rfq.unit} · Delivery {quote.deliveryDate}</span>
                {rfq.status === 'Quoted' && quote.status === 'Quoted' && <button type="button" onClick={() => accept(rfq.id, quote.id)}>Accept</button>}
                {quote.status === 'Accepted' && <b>Accepted</b>}
              </div>
            ))}
            {rfq.status === 'Accepted' && <button type="button" onClick={() => closeRfq(rfq.id)}>Close RFQ</button>}
          </article>
        ))}
      </section>
    </div>
  );
}
