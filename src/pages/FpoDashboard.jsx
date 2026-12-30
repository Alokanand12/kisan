import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { addQuote, readRfqs, RFQ_UPDATED_EVENT } from '../utils/rfqFlow';
import './FpoDashboard.css';

const MEMBERS_KEY = 'kisansetu_fpo_members';
const LOTS_KEY = 'kisansetu_fpo_lots';

function readArray(key) {
  const value = getStorageItem(key, []);
  return Array.isArray(value) ? value : [];
}

export default function FpoDashboard() {
  const { user } = useAuth();
  const { products, addProduct } = useProducts();
  const accountKey = user?.id || user?.email || 'default';
  const [tab, setTab] = useState('overview');
  const [members, setMembers] = useState(() => readArray(MEMBERS_KEY).filter((item) => item.fpoId === accountKey));
  const [lots, setLots] = useState(() => readArray(LOTS_KEY).filter((item) => item.fpoId === accountKey));
  const [rfqs, setRfqs] = useState(readRfqs);
  const [memberForm, setMemberForm] = useState({ name: '', village: '', crop: '' });
  const [lotForm, setLotForm] = useState({ crop: '', quantity: '', unit: 'kg', price: '', contributions: {} });
  const [quoteForm, setQuoteForm] = useState({});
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

  const saveMembers = (next) => {
    const all = readArray(MEMBERS_KEY).filter((item) => item.fpoId !== accountKey);
    if (!setStorageItem(MEMBERS_KEY, [...all, ...next])) return false;
    setMembers(next);
    return true;
  };

  const addMember = (event) => {
    event.preventDefault();
    if (!memberForm.name.trim() || !memberForm.village.trim() || !memberForm.crop.trim()) return;
    const next = [...members, { id: `member-${Date.now()}`, fpoId: accountKey, ...memberForm }];
    if (saveMembers(next)) setMemberForm({ name: '', village: '', crop: '' });
  };

  const removeMember = (id) => saveMembers(members.filter((member) => member.id !== id));

  const createLot = (event) => {
    event.preventDefault();
    const total = Number(lotForm.quantity);
    const contributions = members.map((member) => ({ memberId: member.id, name: member.name, quantity: Number(lotForm.contributions[member.id] || 0) }));
    const contributionTotal = contributions.reduce((sum, item) => sum + item.quantity, 0);
    if (!lotForm.crop.trim() || total <= 0 || Number(lotForm.price) <= 0 || contributionTotal !== total) {
      setNotice('Total quantity aur member shares bilkul match hone chahiye.');
      return;
    }
    const lot = { id: `lot-${Date.now()}`, fpoId: accountKey, crop: lotForm.crop.trim(), quantity: total, unit: lotForm.unit, price: Number(lotForm.price), contributions, createdAt: new Date().toISOString() };
    const nextLots = [lot, ...lots];
    if (!setStorageItem(LOTS_KEY, [...readArray(LOTS_KEY).filter((item) => item.fpoId !== accountKey), ...nextLots])) return;
    setLots(nextLots);
    addProduct({
      name: `${lot.crop} - Collective FPO Lot`,
      category: lot.crop,
      price: lot.price,
      pricePerUnit: lot.price,
      quantity: lot.quantity,
      stock: lot.quantity,
      unit: lot.unit,
      status: 'Active',
      moderationStatus: 'approved',
      farmerName: user?.fullName || user?.name || user?.businessName || 'FPO',
      ownerId: accountKey,
      fpoLot: true,
      fpoName: user?.fullName || user?.name || user?.businessName || 'FPO',
      fpoId: accountKey,
      contributions,
      description: `Collective lot from ${members.length} FPO member farmers.`,
    });
    setLotForm({ crop: '', quantity: '', unit: 'kg', price: '', contributions: {} });
    setNotice('Collective lot marketplace par listed.');
  };

  const sendQuote = (rfq) => {
    const values = quoteForm[rfq.id] || {};
    if (Number(values.price) <= 0 || Number(values.quantity) <= 0 || !values.deliveryDate) {
      setNotice('Quote fields bharen.');
      return;
    }
    const next = addQuote(rfq.id, values, user);
    setNotice(next ? 'Quote bhej diya.' : 'Quote save nahi hua.');
  };

  const accepted = useMemo(() => rfqs.flatMap((rfq) => (rfq.quotes || []).filter((quote) => quote.sellerId === accountKey && quote.status === 'Accepted').map((quote) => ({ rfq, quote }))), [rfqs, accountKey]);
  const totalSales = accepted.reduce((sum, item) => sum + item.quote.price * item.quote.quantity, 0);
  const activeListings = products.filter((product) => product.fpoId === accountKey && product.status !== 'Out of Stock').length;
  const openRfqs = rfqs.filter((rfq) => ['Open', 'Quoted'].includes(rfq.status)).length;

  return (
    <div className="ks-fpo-dashboard">
      <aside>
        <h2>FPO Workspace</h2>
        <button onClick={() => setTab('overview')}>Overview</button>
        <button onClick={() => setTab('members')}>Members</button>
        <button onClick={() => setTab('listing')}>Collective Listing</button>
        <button onClick={() => setTab('rfqs')}>RFQ Inbox</button>
        <button onClick={() => setTab('earnings')}>Earnings</button>
      </aside>
      <main>
        <header><span>FPO DASHBOARD</span><h1>{user?.fullName || user?.name || user?.businessName || 'FPO'}</h1></header>
        {notice && <p role="status" className="ks-fpo-notice">{notice}</p>}
        {tab === 'overview' && <section className="ks-fpo-grid">
          <article><b>{members.length}</b><span>Members</span></article>
          <article><b>{activeListings}</b><span>Active listings</span></article>
          <article><b>{openRfqs}</b><span>Open RFQs</span></article>
          <article><b>₹{totalSales.toLocaleString('en-IN')}</b><span>Total sales</span></article>
        </section>}
        {tab === 'members' && <section>
          <h2>Member Farmers</h2>
          <form onSubmit={addMember} className="ks-fpo-form">
            <input placeholder="Naam" value={memberForm.name} onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })} />
            <input placeholder="Gaon" value={memberForm.village} onChange={(e) => setMemberForm({ ...memberForm, village: e.target.value })} />
            <input placeholder="Crop" value={memberForm.crop} onChange={(e) => setMemberForm({ ...memberForm, crop: e.target.value })} />
            <button>Add member</button>
          </form>
          {members.map((member) => <article key={member.id} className="ks-fpo-card"><strong>{member.name}</strong><span>{member.village} · {member.crop}</span><button onClick={() => removeMember(member.id)}>Remove</button></article>)}
        </section>}
        {tab === 'listing' && <section>
          <h2>Collective Listing</h2>
          <form onSubmit={createLot} className="ks-fpo-form">
            <input placeholder="Crop" value={lotForm.crop} onChange={(e) => setLotForm({ ...lotForm, crop: e.target.value })} />
            <input type="number" placeholder="Total quantity" value={lotForm.quantity} onChange={(e) => setLotForm({ ...lotForm, quantity: e.target.value })} />
            <select value={lotForm.unit} onChange={(e) => setLotForm({ ...lotForm, unit: e.target.value })}><option>kg</option><option>quintal</option><option>ton</option></select>
            <input type="number" placeholder="Price / unit" value={lotForm.price} onChange={(e) => setLotForm({ ...lotForm, price: e.target.value })} />
            {members.map((member) => <label key={member.id}>{member.name} share<input type="number" value={lotForm.contributions[member.id] || ''} onChange={(e) => setLotForm({ ...lotForm, contributions: { ...lotForm.contributions, [member.id]: e.target.value } })} /></label>)}
            <button>Create lot</button>
          </form>
          {lots.map((lot) => <article key={lot.id} className="ks-fpo-card"><strong>{lot.crop} · {lot.quantity} {lot.unit}</strong><span>{lot.contributions.length} member shares</span></article>)}
        </section>}
        {tab === 'rfqs' && <section>
          <h2>RFQ Inbox</h2>
          {rfqs.filter((rfq) => ['Open', 'Quoted'].includes(rfq.status)).map((rfq) => <article key={rfq.id} className="ks-fpo-card">
            <strong>{rfq.crop} · {rfq.quantity} {rfq.unit}</strong><span>{rfq.deliveryLocation} · By {rfq.deliveryDate} · Max ₹{rfq.maxPrice}</span>
            <input type="number" placeholder="Price" value={quoteForm[rfq.id]?.price || ''} onChange={(e) => setQuoteForm({ ...quoteForm, [rfq.id]: { ...quoteForm[rfq.id], price: e.target.value } })} />
            <input type="number" placeholder="Quantity" value={quoteForm[rfq.id]?.quantity || ''} onChange={(e) => setQuoteForm({ ...quoteForm, [rfq.id]: { ...quoteForm[rfq.id], quantity: e.target.value } })} />
            <input type="date" value={quoteForm[rfq.id]?.deliveryDate || ''} onChange={(e) => setQuoteForm({ ...quoteForm, [rfq.id]: { ...quoteForm[rfq.id], deliveryDate: e.target.value } })} />
            <button onClick={() => sendQuote(rfq)}>Quote bhejo</button>
          </article>)}
        </section>}
        {tab === 'earnings' && <section>
          <h2>Member-wise Earnings</h2>
          {members.map((member) => {
            const share = accepted.reduce((sum, item) => {
              const lot = lots.find((entry) => entry.crop === item.rfq.crop);
              const contribution = lot?.contributions?.find((entry) => entry.memberId === member.id)?.quantity || 0;
              return sum + (contribution > 0 ? item.quote.price * item.quote.quantity * contribution / item.quote.quantity : 0);
            }, 0);
            return <article key={member.id} className="ks-fpo-card"><strong>{member.name}</strong><span>₹{share.toLocaleString('en-IN')}</span></article>;
          })}
        </section>}
      </main>
    </div>
  );
}
