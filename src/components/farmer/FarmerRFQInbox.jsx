import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { addQuote, readRfqs, RFQ_UPDATED_EVENT } from '../../utils/rfqFlow';

export default function FarmerRFQInbox() {
  const { user } = useAuth();
  const [rfqs, setRfqs] = useState(readRfqs);
  const [form, setForm] = useState({});
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const refresh = () => setRfqs(readRfqs());
    window.addEventListener(RFQ_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(RFQ_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  const send = (rfq) => {
    const values = form[rfq.id] || {};
    if (Number(values.price) <= 0 || Number(values.quantity) <= 0 || !values.deliveryDate) {
      setNotice('Price, quantity aur delivery date bharen.');
      return;
    }
    const next = addQuote(rfq.id, values, user);
    setNotice(next ? 'Quote bhej diya.' : 'Quote save nahi hua.');
  };
  return (
    <section className="ks-fd-panel">
      <h1>RFQ Inbox</h1>
      <p>Bulk buyers ke live requirements par quote bhejein.</p>
      {notice && <p role="status">{notice}</p>}
      {rfqs.filter((rfq) => ['Open', 'Quoted'].includes(rfq.status)).map((rfq) => (
        <article key={rfq.id} className="ks-fd-order-card">
          <h3>{rfq.crop} · {rfq.quantity} {rfq.unit}</h3>
          <p>{rfq.deliveryLocation} · By {rfq.deliveryDate} · Max ₹{rfq.maxPrice}/{rfq.unit}</p>
          <label>Price / {rfq.unit}<input type="number" value={form[rfq.id]?.price || ''} onChange={(e) => setForm({ ...form, [rfq.id]: { ...form[rfq.id], price: e.target.value } })} /></label>
          <label>Quantity<input type="number" value={form[rfq.id]?.quantity || ''} onChange={(e) => setForm({ ...form, [rfq.id]: { ...form[rfq.id], quantity: e.target.value } })} /></label>
          <label>Delivery date<input type="date" value={form[rfq.id]?.deliveryDate || ''} onChange={(e) => setForm({ ...form, [rfq.id]: { ...form[rfq.id], deliveryDate: e.target.value } })} /></label>
          <button type="button" onClick={() => send(rfq)}>Quote bhejo</button>
        </article>
      ))}
      {!rfqs.some((rfq) => ['Open', 'Quoted'].includes(rfq.status)) && <p>No open RFQs.</p>}
    </section>
  );
}
