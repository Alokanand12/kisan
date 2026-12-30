import { useMemo, useState } from 'react';
import {
  Activity, Archive, Bell, Check, CheckCircle2, ChevronLeft, ChevronRight, CircleDollarSign, Megaphone,
  Download, FileBarChart2, Filter, Leaf, Package, Pencil, Plus, Search, Settings2,
  Send, ShieldCheck, ShoppingBag, Star, UserRound, Users, X,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useProducts } from '../../../context/ProductContext';
import { useReviews } from '../../../context/ReviewContext';
import { useTheme } from '../../../context/ThemeContextCore';
import { getStorageItem, setStorageItem } from '../../../utils/storage';
import { exportCsv, useAdminData } from '../../../hooks/useAdminData';
import { getCustomerStorageKey } from '../../../utils/customerDashboardData';
import './AdminWorkspacePages.css';
import { loadDemoData, resetDemoData } from '../../../utils/demoSeed';

const CURRENCY = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const DATE_FORMAT = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });
const formatDate = (date) => {
  if (!date) return '—';
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? '—' : DATE_FORMAT.format(parsed);
};
const orderAmount = (order) => Number(order.total ?? order.totalAmount ?? order.amount ?? 0) || 0;
const orderBuyer = (order) => order.customerName || order.buyerName || order.customerEmail || 'Guest buyer';
const productApproval = (product) => String(product.moderationStatus || product.approvalStatus || 'approved').toLowerCase();
const statusClass = (status) => String(status || 'unknown').toLowerCase().replace(/[^a-z0-9]+/g, '-');

function PageHeader({ title, description, actions }) {
  return (
    <header className="admin-workspace__heading">
      <div>
        <div className="admin-workspace__eyebrow"><ShieldCheck size={14} /> ADMIN WORKSPACE</div>
        <h1>{title}</h1>
        <p>{description}</p>
        <span className="admin-workspace__demo-label">DEMO DATA · Local to this browser</span>
      </div>
      {actions && <div className="admin-workspace__heading-actions">{actions}</div>}
    </header>
  );
}

function MetricCards({ metrics }) {
  return (
    <div className="admin-workspace__metrics">
      {metrics.map(({ label, value, note, icon: Icon }) => (
        <article className="admin-workspace__metric" key={label}>
          <div className="admin-workspace__metric-top"><span>{label}</span><Icon size={19} aria-hidden="true" /></div>
          <strong>{value}</strong>
          <small>{note}</small>
        </article>
      ))}
    </div>
  );
}

function Notice({ message, type = 'success' }) {
  if (!message) return null;
  return <div className={`admin-workspace__notice admin-workspace__notice--${type}`} role="status">{message}</div>;
}

function EmptyState({ title = 'No records found', description = 'Try changing your search or filters.' }) {
  return <div className="admin-workspace__empty"><Archive size={26} /><strong>{title}</strong><span>{description}</span></div>;
}

function Modal({ title, children, onClose, wide = false }) {
  return (
    <div className="admin-workspace__backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className={`admin-workspace__modal ${wide ? 'admin-workspace__modal--wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <header><h2>{title}</h2><button className="admin-workspace__icon-button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button></header>
        <div className="admin-workspace__modal-body">{children}</div>
      </section>
    </div>
  );
}

function TextField({ label, value, onChange, type = 'text', required = false, ...props }) {
  return (
    <label className="admin-workspace__field">
      <span>{label}{required && <b> *</b>}</span>
      <input type={type} value={value ?? ''} onChange={(event) => onChange(event.target.value)} required={required} {...props} />
    </label>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="admin-workspace__field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
  );
}

function DataTable({ columns, rows, rowKey = 'id', emptyTitle }) {
  const [sortKey, setSortKey] = useState('');
  const [sortDirection, setSortDirection] = useState(1);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    return [...rows].sort((a, b) => {
      const left = a[sortKey] ?? '';
      const right = b[sortKey] ?? '';
      const leftNumber = Number(left);
      const rightNumber = Number(right);
      const result = Number.isFinite(leftNumber) && Number.isFinite(rightNumber)
        ? leftNumber - rightNumber
        : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' });
      return result * sortDirection;
    });
  }, [rows, sortKey, sortDirection]);
  const pageCount = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const displayPage = Math.min(page, pageCount);
  const pageRows = sortedRows.slice((displayPage - 1) * pageSize, displayPage * pageSize);

  if (!rows.length) return <EmptyState title={emptyTitle} />;
  return (
    <div className="admin-workspace__table-wrap">
      <table className="admin-workspace__table">
        <thead><tr>{columns.map((column) => (
          <th key={column.key} scope="col">
            {column.sortable === false ? column.label : (
              <button type="button" onClick={() => {
                setSortDirection(sortKey === column.key ? sortDirection * -1 : 1);
                setSortKey(column.key);
                setPage(1);
              }}>{column.label}{sortKey === column.key ? (sortDirection > 0 ? ' ↑' : ' ↓') : ''}</button>
            )}
          </th>
        ))}</tr></thead>
        <tbody>{pageRows.map((row, index) => (
          <tr key={row[rowKey] ?? `${rowKey}-${index}`}>
            {columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : (row[column.key] ?? '—')}</td>)}
          </tr>
        ))}</tbody>
      </table>
      <div className="admin-workspace__pagination">
        <span>{sortedRows.length ? `${(displayPage - 1) * pageSize + 1}–${Math.min(displayPage * pageSize, sortedRows.length)} of ${sortedRows.length}` : '0 records'}</span>
        <div>
          <button type="button" className="admin-workspace__icon-button" aria-label="Previous page" disabled={displayPage <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}><ChevronLeft size={17} /></button>
          <span>{displayPage} / {pageCount}</span>
          <button type="button" className="admin-workspace__icon-button" aria-label="Next page" disabled={displayPage >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))}><ChevronRight size={17} /></button>
        </div>
      </div>
    </div>
  );
}

function TableToolbar({ search, setSearch, children }) {
  return (
    <div className="admin-workspace__toolbar">
      <label className="admin-workspace__search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search records..." aria-label="Search records" /></label>
      {children}
    </div>
  );
}

function SaveActions({ onCancel, disabled, submitLabel = 'Save changes' }) {
  return <div className="admin-workspace__form-actions"><button type="button" className="admin-workspace__button admin-workspace__button--quiet" onClick={onCancel}>Cancel</button><button type="submit" className="admin-workspace__button admin-workspace__button--primary" disabled={disabled}>{submitLabel}</button></div>;
}

function formatRole(role) {
  return ({ admin: 'Admin', farmer: 'Farmer', customer: 'Buyer', bulk: 'Bulk buyer' })[role] || role || '—';
}

export function AdminUsers() {
  const { user: activeUser } = useAuth();
  const { users, updateUser, recordActivity } = useAdminData();
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: 'customer', status: 'active', password: '' });
  const filtered = useMemo(() => users.filter((user) => {
    const text = `${user.name} ${user.email} ${user.phone}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (role === 'all' || user.role === role);
  }), [users, search, role]);
  const visibleUsers = filtered;
  const reset = () => { setEditing(null); setAdding(false); setError(''); setForm({ name: '', email: '', phone: '', role: 'customer', status: 'active', password: '' }); };
  const submit = (event) => {
    event.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Enter a name and a valid email address.');
      return;
    }
    if (adding) {
      if (!form.password || form.password.length < 6) {
        setError('Set a temporary demo password with at least 6 characters.');
        return;
      }
      if (users.some((user) => user.email.toLowerCase() === form.email.trim().toLowerCase())) {
        setError('An account already uses this email address.');
        return;
      }
      const accounts = getStorageItem('kisansetu_demo_users', []);
      if (!Array.isArray(accounts)) {
        setError('Demo accounts could not be loaded.');
        return;
      }
      const id = `user-${Date.now()}`;
      const saved = setStorageItem('kisansetu_demo_users', [...accounts, {
        id, name: form.name.trim(), email: form.email.trim(), mobile: form.phone.trim(),
        role: form.role, status: form.status, password: form.password, createdAt: new Date().toISOString(),
      }]);
      if (!saved) { setError('Could not save this demo account in local storage.'); return; }
      window.dispatchEvent(new CustomEvent('kisansetu:users-updated'));
      recordActivity('Created demo account', 'user', id, `Role: ${formatRole(form.role)}`);
      setNotice('Demo account created. Its password is stored locally for this prototype.');
    } else {
      if (users.some((user) => user.id !== editing.id && user.email.toLowerCase() === form.email.trim().toLowerCase())) {
        setError('Another account already uses this email address.');
        return;
      }
      if (String(editing.id) === String(activeUser?.id)
        && (form.role !== 'admin' || form.status !== 'active')) {
        setError('Your active administrator account cannot be demoted or deactivated here.');
        return;
      }
      if (!updateUser(editing.id, { name: form.name.trim(), email: form.email.trim(), mobile: form.phone.trim(), role: form.role, status: form.status })) {
        setError('The selected account could not be found.');
        return;
      }
      setNotice('Account details saved.');
    }
    reset();
  };
  const openEdit = (user) => {
    setEditing(user);
    setForm({ name: user.name, email: user.email, phone: user.phone, role: user.role, status: user.status, password: '' });
    setError('');
  };
  return (
    <section className="admin-workspace">
      <PageHeader title="User Management" description="Review demo accounts and manage access to the KisanSetu workspace." actions={<button className="admin-workspace__button admin-workspace__button--primary" onClick={() => { reset(); setAdding(true); }}><Plus size={16} /> Add demo user</button>} />
      <Notice message={notice} />
      <MetricCards metrics={[
        { label: 'Total accounts', value: users.length, note: 'Local demo user records', icon: Users },
        { label: 'Farmers', value: users.filter((item) => item.role === 'farmer').length, note: 'Registered seller accounts', icon: Leaf },
        { label: 'Buyers', value: users.filter((item) => ['customer', 'bulk'].includes(item.role)).length, note: 'Customer and bulk accounts', icon: UserRound },
        { label: 'Inactive', value: users.filter((item) => item.status !== 'active').length, note: 'Access not active', icon: ShieldCheck },
      ]} />
      <div className="admin-workspace__panel">
        <TableToolbar search={search} setSearch={setSearch}>
          <label className="admin-workspace__filter"><Filter size={15} /><select value={role} onChange={(event) => setRole(event.target.value)} aria-label="Filter users by role"><option value="all">All roles</option><option value="admin">Admin</option><option value="farmer">Farmer</option><option value="customer">Buyer</option><option value="bulk">Bulk buyer</option></select></label>
        </TableToolbar>
        <DataTable rows={visibleUsers} columns={[
          { key: 'name', label: 'Account', render: (item) => <div className="admin-workspace__identity"><span className="admin-workspace__avatar">{item.name.slice(0, 1).toUpperCase()}</span><span><strong>{item.name}</strong><small>{item.email || 'No email recorded'}</small></span></div> },
          { key: 'role', label: 'Role', render: (item) => <span className="admin-workspace__tag">{formatRole(item.role)}</span> },
          { key: 'phone', label: 'Phone' },
          { key: 'status', label: 'Status', render: (item) => <span className={`admin-workspace__status admin-workspace__status--${statusClass(item.status)}`}>{item.status}</span> },
          { key: 'createdAt', label: 'Joined', render: (item) => formatDate(item.createdAt) },
          { key: 'actions', label: 'Action', sortable: false, render: (item) => <button className="admin-workspace__button admin-workspace__button--quiet" onClick={() => openEdit(item)}><Pencil size={14} /> Edit</button> },
        ]} emptyTitle="No demo accounts match" />
      </div>
      {(editing || adding) && <Modal title={adding ? 'Add demo account' : `Edit ${editing.name}`} onClose={reset}>
        <form className="admin-workspace__form" onSubmit={submit}>
          {error && <Notice message={error} type="error" />}
          <TextField label="Full name" value={form.name} required onChange={(value) => setForm((current) => ({ ...current, name: value }))} />
          <TextField label="Email" value={form.email} type="email" required onChange={(value) => setForm((current) => ({ ...current, email: value }))} />
          <TextField label="Phone (optional)" value={form.phone} type="tel" onChange={(value) => setForm((current) => ({ ...current, phone: value }))} />
          <SelectField label="Role" value={form.role} onChange={(value) => setForm((current) => ({ ...current, role: value }))} options={[{ value: 'customer', label: 'Buyer' }, { value: 'bulk', label: 'Bulk buyer' }, { value: 'farmer', label: 'Farmer' }, { value: 'admin', label: 'Admin' }]} />
          <SelectField label="Account status" value={form.status} onChange={(value) => setForm((current) => ({ ...current, status: value }))} options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }, { value: 'suspended', label: 'Suspended' }]} />
          {adding && <TextField label="Temporary demo password" type="password" value={form.password} required autoComplete="new-password" onChange={(value) => setForm((current) => ({ ...current, password: value }))} />}
          <p className="admin-workspace__hint">Passwords are never shown in the account table. Demo accounts are stored only in this browser.</p>
          <SaveActions onCancel={reset} submitLabel={adding ? 'Create account' : 'Save account'} />
        </form>
      </Modal>}
    </section>
  );
}

function roleAccounts(users, role) {
  return users.filter((user) => user.role === role);
}

function getCustomerOrders(orders, user) {
  return orders.filter((order) => (
    (user.id && String(order.customerId) === String(user.id))
    || (user.email && String(order.customerEmail || '').toLowerCase() === user.email.toLowerCase())
    || (user.name && orderBuyer(order).toLowerCase() === user.name.toLowerCase())
  ));
}

export function AdminFarmers() {
  const { users, orders } = useAdminData();
  const { products } = useProducts();
  const [search, setSearch] = useState('');
  const farmers = useMemo(() => roleAccounts(users, 'farmer').map((farmer) => {
    const listings = products.filter((product) => (
      (farmer.id && String(product.farmerId ?? product.ownerId) === String(farmer.id))
      || (farmer.name && String(product.farmerName || '').toLowerCase() === farmer.name.toLowerCase())
    ));
    const farmerOrders = orders.filter((order) => order.items?.some((item) => (
      (farmer.id && String(item.ownerId ?? item.farmerId) === String(farmer.id))
      || (farmer.name && String(item.farmerName || '').toLowerCase() === farmer.name.toLowerCase())
    )));
    return { ...farmer, listingCount: listings.length, orderCount: farmerOrders.length, grossValue: farmerOrders.reduce((sum, order) => sum + orderAmount(order), 0) };
  }).filter((farmer) => `${farmer.name} ${farmer.email} ${farmer.phone}`.toLowerCase().includes(search.toLowerCase())), [users, products, orders, search]);
  const fpos = useMemo(() => roleAccounts(users, 'fpo').filter((fpo) => `${fpo.name} ${fpo.email} ${fpo.phone} ${fpo.registrationNumber}`.toLowerCase().includes(search.toLowerCase())), [users, search]);
  return <section className="admin-workspace">
    <PageHeader title="Farmer Management" description="Review seller accounts and their catalog and order activity." />
    <MetricCards metrics={[
      { label: 'Farmer accounts', value: farmers.length, note: 'From registered demo accounts', icon: Leaf },
      { label: 'Listed products', value: products.filter((item) => item.farmerName).length, note: 'Existing shared catalog', icon: Package },
      { label: 'Orders with farmer items', value: orders.filter((order) => order.items?.some((item) => item.farmerName)).length, note: 'Shared marketplace orders', icon: ShoppingBag },
      { label: 'Order value', value: CURRENCY.format(orders.reduce((sum, order) => sum + orderAmount(order), 0)), note: 'Recorded demo order totals', icon: CircleDollarSign },
    ]} />
    <div className="admin-workspace__panel"><TableToolbar search={search} setSearch={setSearch} />
      <DataTable rows={farmers} columns={[
        { key: 'name', label: 'Farmer', render: (item) => <div className="admin-workspace__identity"><span className="admin-workspace__avatar"><Leaf size={17} /></span><span><strong>{item.name}</strong><small>{item.email}</small></span></div> },
        { key: 'phone', label: 'Contact' },
        { key: 'listingCount', label: 'Listings' },
        { key: 'orderCount', label: 'Orders' },
        { key: 'grossValue', label: 'Order value', render: (item) => CURRENCY.format(item.grossValue) },
        { key: 'status', label: 'Status', render: (item) => <span className={`admin-workspace__status admin-workspace__status--${statusClass(item.status)}`}>{item.status}</span> },
        { key: 'createdAt', label: 'Joined', render: (item) => formatDate(item.createdAt) },
      ]} emptyTitle="No farmer accounts yet" />
    </div>
    <div className="admin-workspace__panel"><PageHeader title="FPO Accounts" description="Registered Farmer Producer Organisations." />
      <DataTable rows={fpos} columns={[
        { key: 'name', label: 'FPO', render: (item) => <strong>{item.name || item.fpoName || item.businessName}</strong> },
        { key: 'registrationNumber', label: 'Registration number' },
        { key: 'district', label: 'District' },
        { key: 'state', label: 'State' },
        { key: 'memberCount', label: 'Member farmers' },
        { key: 'email', label: 'Email' },
        { key: 'status', label: 'Status' },
      ]} emptyTitle="No FPO accounts yet" />
    </div>
  </section>;
}

export function AdminCustomers() {
  const { users, orders } = useAdminData();
  const [search, setSearch] = useState('');
  const buyers = useMemo(() => users.filter((user) => ['customer', 'bulk'].includes(user.role)).map((user) => {
    const userOrders = getCustomerOrders(orders, user);
    return { ...user, orderCount: userOrders.length, orderValue: userOrders.reduce((sum, order) => sum + orderAmount(order), 0), lastOrderAt: userOrders.map((order) => order.createdAt).filter(Boolean).sort().at(-1) || '' };
  }).filter((user) => `${user.name} ${user.email} ${user.phone}`.toLowerCase().includes(search.toLowerCase())), [users, orders, search]);
  return <section className="admin-workspace">
    <PageHeader title="Buyer Management" description="Understand buyer accounts using the shared order history." />
    <MetricCards metrics={[
      { label: 'Buyer accounts', value: buyers.length, note: 'Customer and bulk accounts', icon: Users },
      { label: 'Orders', value: orders.length, note: 'Marketplace records', icon: ShoppingBag },
      { label: 'Recorded order value', value: CURRENCY.format(orders.reduce((sum, order) => sum + orderAmount(order), 0)), note: 'Based on saved order totals', icon: CircleDollarSign },
      { label: 'No orders yet', value: buyers.filter((buyer) => !buyer.orderCount).length, note: 'Buyer accounts without purchases', icon: UserRound },
    ]} />
    <div className="admin-workspace__panel"><TableToolbar search={search} setSearch={setSearch} />
      <DataTable rows={buyers} columns={[
        { key: 'name', label: 'Buyer', render: (item) => <div className="admin-workspace__identity"><span className="admin-workspace__avatar"><UserRound size={17} /></span><span><strong>{item.name}</strong><small>{item.email}</small></span></div> },
        { key: 'role', label: 'Type', render: (item) => item.role === 'bulk' ? 'Bulk buyer' : 'Customer' },
        { key: 'phone', label: 'Contact' },
        { key: 'orderCount', label: 'Orders' },
        { key: 'orderValue', label: 'Order value', render: (item) => CURRENCY.format(item.orderValue) },
        { key: 'lastOrderAt', label: 'Last order', render: (item) => formatDate(item.lastOrderAt) },
        { key: 'status', label: 'Status', render: (item) => <span className={`admin-workspace__status admin-workspace__status--${statusClass(item.status)}`}>{item.status}</span> },
      ]} emptyTitle="No buyer accounts yet" />
    </div>
  </section>;
}

export function AdminProducts() {
  const { products, updateProduct } = useProducts();
  const { recordActivity } = useAdminData();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({ name: '', price: '', stock: '', category: '', status: 'Active', moderationStatus: 'approved', description: '' });
  const filtered = useMemo(() => products.filter((product) => {
    const text = `${product.name} ${product.variety || ''} ${product.category || ''} ${product.farmerName || ''}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (filter === 'all' || productApproval(product) === filter);
  }), [products, search, filter]);
  const openEdit = (product) => {
    setEditing(product);
    setFormError('');
    setForm({
      name: product.name || '', price: String(product.pricePerUnit ?? product.price ?? ''),
      stock: String(product.stock ?? product.quantity ?? ''), category: product.category || '',
      status: product.status || 'Active', moderationStatus: productApproval(product),
      description: product.description || '',
    });
  };
  const save = (event) => {
    event.preventDefault();
    const price = Number(form.price);
    const stock = Number(form.stock);
    if (!form.name.trim() || !Number.isFinite(price) || price < 0 || !Number.isFinite(stock) || stock < 0) {
      setFormError('Enter a product name, a non-negative price, and a valid stock quantity.');
      return;
    }
    updateProduct(editing.id, { name: form.name.trim(), price, pricePerUnit: price, stock, quantity: stock, category: form.category.trim(), status: form.status, moderationStatus: form.moderationStatus, approvalStatus: form.moderationStatus, description: form.description.trim() });
    recordActivity('Updated catalog item', 'product', editing.id, `Review state: ${form.moderationStatus}`);
    setNotice(`${form.name.trim()} saved to the shared product catalog.`);
    setEditing(null);
  };
  const setApproval = (product, moderationStatus) => {
    updateProduct(product.id, { moderationStatus, approvalStatus: moderationStatus, rejectionReason: moderationStatus === 'rejected' ? product.rejectionReason || '' : '' });
    recordActivity(`${moderationStatus === 'approved' ? 'Approved' : 'Rejected'} product`, 'product', product.id, product.name);
    setNotice(`${product.name} marked ${moderationStatus}.`);
  };
  return <section className="admin-workspace">
    <PageHeader title="Product Management" description={`${products.length.toLocaleString('en-IN')} existing listings in the shared marketplace catalog.`} actions={<button className="admin-workspace__button admin-workspace__button--quiet" onClick={() => exportCsv('kisansetu-products.csv', filtered.map((item) => ({ id: item.id, name: item.name, category: item.category, farmer: item.farmerName, price: item.pricePerUnit ?? item.price, stock: item.stock ?? item.quantity, status: item.status, review: productApproval(item) })))}><Download size={15} /> Export CSV</button>} />
    <Notice message={notice} />
    <MetricCards metrics={[
      { label: 'Catalog listings', value: products.length, note: 'No generated duplicates added', icon: Package },
      { label: 'Approved', value: products.filter((item) => productApproval(item) === 'approved').length, note: 'Approved for display', icon: CheckCircle2 },
      { label: 'Awaiting review', value: products.filter((item) => productApproval(item) === 'pending').length, note: 'Not visible to buyers', icon: Filter },
      { label: 'Inactive', value: products.filter((item) => String(item.status).toLowerCase() === 'inactive' || productApproval(item) === 'rejected').length, note: 'Hidden from marketplace', icon: Archive },
    ]} />
    <div className="admin-workspace__panel"><TableToolbar search={search} setSearch={setSearch}>
      <label className="admin-workspace__filter"><Filter size={15} /><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter products by moderation status"><option value="all">All review states</option><option value="approved">Approved</option><option value="pending">Pending</option><option value="rejected">Rejected</option></select></label>
    </TableToolbar>
      <DataTable rows={filtered} columns={[
        { key: 'name', label: 'Product', render: (item) => <div className="admin-workspace__identity"><span className="admin-workspace__avatar"><Package size={17} /></span><span><strong>{item.name}</strong><small>{item.variety || item.category}</small></span></div> },
        { key: 'category', label: 'Category' },
        { key: 'farmerName', label: 'Seller' },
        { key: 'pricePerUnit', label: 'Price / unit', render: (item) => CURRENCY.format(Number(item.pricePerUnit ?? item.price) || 0) },
        { key: 'stock', label: 'Stock', render: (item) => item.stock ?? item.quantity ?? 0 },
        { key: 'moderationStatus', label: 'Review', render: (item) => <span className={`admin-workspace__status admin-workspace__status--${statusClass(productApproval(item))}`}>{productApproval(item)}</span> },
        { key: 'actions', label: 'Actions', sortable: false, render: (item) => <div className="admin-workspace__row-actions"><button className="admin-workspace__button admin-workspace__button--quiet" onClick={() => openEdit(item)}><Pencil size={14} /> Edit</button>{productApproval(item) !== 'approved' && <button className="admin-workspace__button admin-workspace__button--approve" onClick={() => setApproval(item, 'approved')}><Check size={14} /> Approve</button>}{productApproval(item) === 'approved' && <button className="admin-workspace__button admin-workspace__button--quiet" onClick={() => setApproval(item, 'pending')}>Review</button>}</div> },
      ]} emptyTitle="No listings match" />
    </div>
    {editing && <Modal title="Edit product listing" wide onClose={() => setEditing(null)}>
      <form className="admin-workspace__form admin-workspace__form--grid" onSubmit={save}>
        {formError && <div className="admin-workspace__field--full"><Notice message={formError} type="error" /></div>}
        <TextField label="Product name" value={form.name} onChange={(value) => setForm((current) => ({ ...current, name: value }))} required />
        <TextField label="Category" value={form.category} onChange={(value) => setForm((current) => ({ ...current, category: value }))} required />
        <TextField label="Price per unit (₹)" value={form.price} type="number" min="0" step="0.01" onChange={(value) => setForm((current) => ({ ...current, price: value }))} required />
        <TextField label="Stock quantity" value={form.stock} type="number" min="0" step="1" onChange={(value) => setForm((current) => ({ ...current, stock: value }))} required />
        <SelectField label="Listing status" value={form.status} onChange={(value) => setForm((current) => ({ ...current, status: value }))} options={[{ value: 'Active', label: 'Active' }, { value: 'Inactive', label: 'Inactive' }, { value: 'Out of Stock', label: 'Out of stock' }]} />
        <SelectField label="Marketplace review" value={form.moderationStatus} onChange={(value) => setForm((current) => ({ ...current, moderationStatus: value }))} options={[{ value: 'pending', label: 'Pending' }, { value: 'approved', label: 'Approved' }, { value: 'rejected', label: 'Rejected' }]} />
        <label className="admin-workspace__field admin-workspace__field--full"><span>Description</span><textarea rows="4" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} /></label>
        <p className="admin-workspace__hint admin-workspace__field--full">Changes update the existing product in the shared marketplace catalog; no duplicate product is created.</p>
        <div className="admin-workspace__field--full"><SaveActions onCancel={() => setEditing(null)} /></div>
      </form>
    </Modal>}
  </section>;
}

export function AdminCategories() {
  const { products, categories, addCategory, updateCategory, deleteCategory, renameCategoryProducts } = useProducts();
  const { recordActivity } = useAdminData();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const categoryRows = useMemo(() => categories.filter((category) => category.name.toLowerCase().includes(search.toLowerCase())).map((category) => ({ ...category, productCount: products.filter((product) => product.category === category.name).length })), [categories, products, search]);
  const reset = () => { setEditing(null); setName(''); setError(''); };
  const submit = (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) { setError('Enter a category name.'); return; }
    if (categories.some((item) => item.name.toLowerCase() === trimmed.toLowerCase() && item.id !== editing?.id)) {
      setError('A category with this name already exists.');
      return;
    }
    if (editing?.id) {
      updateCategory(editing.id, { name: trimmed, slug: trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') });
      renameCategoryProducts(editing.name, trimmed);
      recordActivity('Renamed product category', 'category', editing.id, `${editing.name} → ${trimmed}`);
      setNotice('Category and matching catalog listings updated.');
    } else {
      const category = addCategory({ name: trimmed });
      recordActivity('Created product category', 'category', category.id, trimmed);
      setNotice('Category added.');
    }
    reset();
  };
  const remove = (category) => {
    if (category.productCount > 0) {
      setError(`Move or recategorize its ${category.productCount} product(s) before deleting this category.`);
      return;
    }
    deleteCategory(category.id);
    recordActivity('Deleted product category', 'category', category.id, category.name);
    setNotice('Empty category deleted.');
    setError('');
  };
  return <section className="admin-workspace">
    <PageHeader title="Category Management" description="Manage categories used by the shared product catalog." actions={<button className="admin-workspace__button admin-workspace__button--primary" onClick={() => { reset(); setEditing({ id: null, name: '' }); }}><Plus size={16} /> Add category</button>} />
    <Notice message={notice} />
    {error && <Notice message={error} type="error" />}
    <div className="admin-workspace__panel"><TableToolbar search={search} setSearch={setSearch} />
      <DataTable rows={categoryRows} columns={[
        { key: 'name', label: 'Category', render: (item) => <div className="admin-workspace__identity"><span className="admin-workspace__avatar"><Leaf size={17} /></span><strong>{item.name}</strong></div> },
        { key: 'slug', label: 'Slug' },
        { key: 'productCount', label: 'Products' },
        { key: 'status', label: 'Status', render: (item) => <span className={`admin-workspace__status admin-workspace__status--${statusClass(item.status)}`}>{item.status}</span> },
        { key: 'actions', label: 'Actions', sortable: false, render: (item) => <div className="admin-workspace__row-actions"><button className="admin-workspace__button admin-workspace__button--quiet" onClick={() => { setEditing(item); setName(item.name); setError(''); }}><Pencil size={14} /> Rename</button><button className="admin-workspace__button admin-workspace__button--danger" onClick={() => remove(item)} disabled={item.productCount > 0} title={item.productCount > 0 ? 'Recategorize its products before deleting.' : 'Delete empty category'}>Delete</button></div> },
      ]} emptyTitle="No product categories" />
    </div>
    {editing && <Modal title={editing.id ? 'Rename category' : 'Add category'} onClose={reset}>
      <form className="admin-workspace__form" onSubmit={submit}>
        {error && <Notice message={error} type="error" />}
        <TextField label="Category name" value={name} onChange={setName} required autoFocus />
        <p className="admin-workspace__hint">Renaming a category also updates every existing product assigned to it.</p>
        <SaveActions onCancel={reset} submitLabel={editing.id ? 'Save category' : 'Add category'} />
      </form>
    </Modal>}
  </section>;
}

const ORDER_STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

export function AdminOrders() {
  const { orders, updateOrder } = useAdminData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');
  const filtered = useMemo(() => orders.filter((order) => {
    const text = `${order.id} ${orderBuyer(order)} ${order.customerEmail || ''}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (statusFilter === 'all' || order.status === statusFilter);
  }), [orders, search, statusFilter]);
  const changeStatus = (order, status) => {
    if (updateOrder(order.id, { status, ...(status === 'Shipped' ? { shippedAt: new Date().toISOString() } : {}), ...(status === 'Delivered' ? { deliveredAt: new Date().toISOString() } : {}) })) {
      setNotice(`Order ${order.id} updated to ${status}. Shipment tracking syncs from the shared order record.`);
      setSelected(null);
    } else {
      setNotice('The order could not be updated. Refresh the page and try again.');
    }
  };
  return <section className="admin-workspace">
    <PageHeader title="Order Management" description="Review and update orders saved by the marketplace checkout." actions={<button className="admin-workspace__button admin-workspace__button--quiet" onClick={() => exportCsv('kisansetu-orders.csv', filtered.map((order) => ({ id: order.id, buyer: orderBuyer(order), status: order.status, total: orderAmount(order), createdAt: order.createdAt, paymentStatus: order.paymentStatus || 'pending' })))}><Download size={15} /> Export orders</button>} />
    <Notice message={notice} />
    <MetricCards metrics={[
      { label: 'Total orders', value: orders.length, note: 'Shared marketplace records', icon: ShoppingBag },
      { label: 'Processing', value: orders.filter((order) => order.status === 'Processing').length, note: 'Awaiting fulfilment', icon: Activity },
      { label: 'Delivered', value: orders.filter((order) => order.status === 'Delivered').length, note: 'Based on saved order status', icon: CheckCircle2 },
      { label: 'Recorded order value', value: CURRENCY.format(orders.reduce((sum, order) => sum + orderAmount(order), 0)), note: 'Not payment settlement data', icon: CircleDollarSign },
    ]} />
    <div className="admin-workspace__panel"><TableToolbar search={search} setSearch={setSearch}>
      <label className="admin-workspace__filter"><Filter size={15} /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by order status"><option value="all">All statuses</option>{ORDER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
    </TableToolbar>
      <DataTable rows={filtered} columns={[
        { key: 'id', label: 'Order ID', render: (order) => <button className="admin-workspace__text-link" onClick={() => setSelected(order)}>{order.id}</button> },
        { key: 'customerName', label: 'Buyer', render: orderBuyer },
        { key: 'items', label: 'Items', render: (order) => order.items?.length || 0 },
        { key: 'total', label: 'Order total', render: (order) => CURRENCY.format(orderAmount(order)) },
        { key: 'status', label: 'Status', render: (order) => <span className={`admin-workspace__status admin-workspace__status--${statusClass(order.status)}`}>{order.status || 'Unknown'}</span> },
        { key: 'createdAt', label: 'Placed', render: (order) => formatDate(order.createdAt) },
        { key: 'actions', label: 'Update', sortable: false, render: (order) => <label className="admin-workspace__inline-select"><span className="sr-only">Update status for {order.id}</span><select value={order.status || 'Processing'} onChange={(event) => changeStatus(order, event.target.value)} aria-label={`Update status for order ${order.id}`}>{ORDER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}</select></label> },
      ]} emptyTitle="No marketplace orders yet" description="Orders placed through checkout appear here." />
    </div>
    {selected && <Modal title={`Order ${selected.id}`} wide onClose={() => setSelected(null)}>
      <div className="admin-workspace__detail-grid">
        <div><small>Buyer</small><strong>{orderBuyer(selected)}</strong></div>
        <div><small>Order date</small><strong>{formatDate(selected.createdAt)}</strong></div>
        <div><small>Status</small><strong>{selected.status || 'Unknown'}</strong></div>
        <div><small>Recorded total</small><strong>{CURRENCY.format(orderAmount(selected))}</strong></div>
        <div><small>Delivery area</small><strong>{[selected.address?.city, selected.address?.state].filter(Boolean).join(', ') || 'Not recorded'}</strong></div>
        <div><small>Payment record</small><strong>{selected.paymentStatus || 'Not provided by checkout'}</strong></div>
      </div>
      <div className="admin-workspace__subheading"><h3>Order items</h3></div>
      <ul className="admin-workspace__item-list">{(selected.items || []).map((item, index) => <li key={`${item.id || item.name}-${index}`}><span>{item.name} × {item.quantity}</span><span>{CURRENCY.format((Number(item.price) || 0) * (Number(item.quantity) || 0))}</span></li>)}</ul>
      <div className="admin-workspace__form-actions">{ORDER_STATUSES.map((status) => <button key={status} className={`admin-workspace__button ${selected.status === status ? 'admin-workspace__button--primary' : 'admin-workspace__button--quiet'}`} onClick={() => changeStatus(selected, status)}>{status}</button>)}</div>
    </Modal>}
  </section>;
}

export function AdminReviews() {
  const { reviews, updateReview, deleteReview } = useReviews();
  const { recordActivity } = useAdminData();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [notice, setNotice] = useState('');
  const filtered = useMemo(() => reviews.filter((review) => `${review.userName || review.userEmail || ''} ${review.productName || review.productId || ''} ${review.comment || review.text || ''}`.toLowerCase().includes(search.toLowerCase())), [reviews, search]);
  const toggleVisibility = (review) => {
    const visible = review.isVisible === false;
    updateReview(review.id, { isVisible: visible, moderationStatus: visible ? 'visible' : 'hidden' });
    recordActivity(visible ? 'Restored review' : 'Hid review', 'review', review.id);
    setNotice(visible ? 'Review is visible again.' : 'Review hidden from public ratings.');
  };
  const remove = () => {
    if (!confirmDelete) return;
    deleteReview(confirmDelete.id);
    recordActivity('Deleted review', 'review', confirmDelete.id);
    setConfirmDelete(null);
    setNotice('Review removed.');
  };
  return <section className="admin-workspace">
    <PageHeader title="Reviews & Feedback" description="Moderate customer feedback. Hidden reviews no longer contribute to public product and farmer ratings." />
    <Notice message={notice} />
    <MetricCards metrics={[
      { label: 'Total reviews', value: reviews.length, note: 'Saved review records', icon: Star },
      { label: 'Visible', value: reviews.filter((review) => review.isVisible !== false).length, note: 'Included in public ratings', icon: CheckCircle2 },
      { label: 'Hidden', value: reviews.filter((review) => review.isVisible === false).length, note: 'Retained for moderation history', icon: Archive },
      { label: 'Average rating', value: reviews.length ? `${(reviews.filter((review) => review.isVisible !== false).reduce((sum, review) => sum + (Number(review.rating) || 0), 0) / Math.max(1, reviews.filter((review) => review.isVisible !== false).length)).toFixed(1)} / 5` : '—', note: 'Visible reviews only', icon: Star },
    ]} />
    <div className="admin-workspace__panel"><TableToolbar search={search} setSearch={setSearch} />
      <DataTable rows={filtered} columns={[
        { key: 'createdAt', label: 'Date', render: (review) => formatDate(review.createdAt) },
        { key: 'userName', label: 'Reviewer', render: (review) => review.userName || review.userEmail || 'Marketplace buyer' },
        { key: 'productName', label: 'Product', render: (review) => review.productName || review.productId || '—' },
        { key: 'rating', label: 'Rating', render: (review) => `${Number(review.rating) || 0} / 5` },
        { key: 'comment', label: 'Feedback', render: (review) => <button className="admin-workspace__text-link admin-workspace__text-link--clamp" onClick={() => setSelected(review)}>{review.comment || review.text || 'No written comment'}</button> },
        { key: 'isVisible', label: 'Visibility', render: (review) => <span className={`admin-workspace__status admin-workspace__status--${review.isVisible === false ? 'hidden' : 'approved'}`}>{review.isVisible === false ? 'Hidden' : 'Visible'}</span> },
        { key: 'actions', label: 'Actions', sortable: false, render: (review) => <div className="admin-workspace__row-actions"><button className="admin-workspace__button admin-workspace__button--quiet" onClick={() => toggleVisibility(review)}>{review.isVisible === false ? 'Restore' : 'Hide'}</button><button className="admin-workspace__button admin-workspace__button--danger" onClick={() => setConfirmDelete(review)}>Delete</button></div> },
      ]} emptyTitle="No reviews submitted" description="Customer reviews from the marketplace will appear here." />
    </div>
    {selected && <Modal title="Review details" onClose={() => setSelected(null)}><div className="admin-workspace__review-detail"><strong>{selected.productName || selected.productId || 'Marketplace review'}</strong><span>{selected.rating} / 5 · {selected.userName || selected.userEmail || 'Buyer'}</span><p>{selected.comment || selected.text || 'No written comment.'}</p><small>{formatDate(selected.createdAt)}</small></div></Modal>}
    {confirmDelete && <Modal title="Delete review?" onClose={() => setConfirmDelete(null)}><p>This permanently removes the selected review from this browser’s demo data.</p><div className="admin-workspace__form-actions"><button className="admin-workspace__button admin-workspace__button--quiet" onClick={() => setConfirmDelete(null)}>Keep review</button><button className="admin-workspace__button admin-workspace__button--danger" onClick={remove}>Delete review</button></div></Modal>}
  </section>;
}

export function AdminPayments() {
  const { orders, updateOrder } = useAdminData();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [notice, setNotice] = useState('');
  const [pendingRefund, setPendingRefund] = useState(null);
  const payments = useMemo(() => orders.map((order) => ({
    ...order,
    paymentRecord: order.paymentStatus || 'pending',
  })).filter((order) => `${order.id} ${orderBuyer(order)} ${order.paymentRecord}`.toLowerCase().includes(search.toLowerCase()) && (filter === 'all' || order.paymentRecord === filter)), [orders, search, filter]);
  const markRefunded = () => {
    if (!pendingRefund) return;
    if (updateOrder(pendingRefund.id, { paymentStatus: 'refunded', refundStatus: 'demo_refunded', refundAmount: orderAmount(pendingRefund) })) {
      setNotice(`Demo refund record saved for ${pendingRefund.id}. No payment provider or money transfer is connected.`);
    }
    setPendingRefund(null);
  };
  const total = orders.reduce((sum, order) => sum + orderAmount(order), 0);
  return <section className="admin-workspace">
    <PageHeader title="Payments" description="View payment fields saved with marketplace orders. These records do not represent provider settlement." />
    <div className="admin-workspace__warning"><CircleDollarSign size={17} /><span><strong>Simulation only.</strong> No payment gateway, card data, transfer or refund is processed here.</span></div>
    <Notice message={notice} />
    <MetricCards metrics={[
      { label: 'Order records', value: orders.length, note: 'No separate payment ledger', icon: ShoppingBag },
      { label: 'Order value', value: CURRENCY.format(total), note: 'Recorded checkout totals', icon: CircleDollarSign },
      { label: 'Marked paid', value: orders.filter((order) => order.paymentStatus === 'paid').length, note: 'Explicit order field only', icon: CheckCircle2 },
      { label: 'Refund demo records', value: orders.filter((order) => order.paymentStatus === 'refunded').length, note: 'Local status simulation', icon: Archive },
    ]} />
    <div className="admin-workspace__panel"><TableToolbar search={search} setSearch={setSearch}>
      <label className="admin-workspace__filter"><Filter size={15} /><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter payment records"><option value="all">All records</option><option value="pending">Pending / not recorded</option><option value="paid">Marked paid</option><option value="refunded">Demo refunded</option></select></label>
    </TableToolbar>
      <DataTable rows={payments} columns={[
        { key: 'id', label: 'Order' },
        { key: 'customerName', label: 'Buyer', render: orderBuyer },
        { key: 'createdAt', label: 'Date', render: (item) => formatDate(item.createdAt) },
        { key: 'total', label: 'Order value', render: (item) => CURRENCY.format(orderAmount(item)) },
        { key: 'paymentRecord', label: 'Payment field', render: (item) => <span className={`admin-workspace__status admin-workspace__status--${statusClass(item.paymentRecord)}`}>{item.paymentRecord === 'pending' ? 'Not recorded' : item.paymentRecord}</span> },
        { key: 'refundAmount', label: 'Refund field', render: (item) => item.refundAmount ? CURRENCY.format(item.refundAmount) : '—' },
        { key: 'actions', label: 'Action', sortable: false, render: (item) => <button className="admin-workspace__button admin-workspace__button--quiet" disabled={item.paymentStatus === 'refunded'} onClick={() => setPendingRefund(item)}>{item.paymentStatus === 'refunded' ? 'Refund noted' : 'Record demo refund'}</button> },
      ]} emptyTitle="No order payment records" description="Checkout order records will appear here." />
    </div>
    {pendingRefund && <Modal title="Record a demo refund?" onClose={() => setPendingRefund(null)}><p>Save a local refund status of {CURRENCY.format(orderAmount(pendingRefund))} for order {pendingRefund.id}? No money will move.</p><div className="admin-workspace__form-actions"><button className="admin-workspace__button admin-workspace__button--quiet" onClick={() => setPendingRefund(null)}>Cancel</button><button className="admin-workspace__button admin-workspace__button--danger" onClick={markRefunded}>Record demo refund</button></div></Modal>}
  </section>;
}

function getOrdersByMonth(orders) {
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return {
      month: date.toLocaleDateString('en-IN', { month: 'short' }),
      orders: orders.filter((order) => String(order.createdAt || '').slice(0, 7) === key).length,
      value: orders.filter((order) => String(order.createdAt || '').slice(0, 7) === key).reduce((sum, order) => sum + orderAmount(order), 0),
    };
  });
}

export function AdminAnalytics() {
  const { orders, users } = useAdminData();
  const { products } = useProducts();
  const monthly = useMemo(() => getOrdersByMonth(orders), [orders]);
  const categorySummary = useMemo(() => {
    const counts = products.reduce((result, product) => {
      const key = product.category || 'Uncategorized';
      result[key] = (result[key] || 0) + 1;
      return result;
    }, {});
    return Object.entries(counts).map(([category, count]) => ({ category, count })).sort((a, b) => b.count - a.count).slice(0, 8);
  }, [products]);
  return <section className="admin-workspace">
    <PageHeader title="Reports & Analytics" description="Explore measurements derived from the marketplace’s saved demo accounts, catalog, and orders." />
    <MetricCards metrics={[
      { label: 'Orders', value: orders.length, note: 'Saved marketplace orders', icon: ShoppingBag },
      { label: 'Order value', value: CURRENCY.format(orders.reduce((sum, order) => sum + orderAmount(order), 0)), note: 'Not collected payment', icon: CircleDollarSign },
      { label: 'Active accounts', value: users.filter((user) => user.status === 'active').length, note: 'From demo accounts list', icon: Users },
      { label: 'Catalog size', value: products.length, note: 'Existing shared product records', icon: Package },
    ]} />
    <div className="admin-workspace__chart-grid">
      <div className="admin-workspace__panel admin-workspace__chart-panel"><div className="admin-workspace__panel-heading"><div><h2>Monthly order activity</h2><p>Current six-month window · actual records</p></div></div>
        <div className="admin-workspace__chart"><ResponsiveChart type="orders" data={monthly} /></div>
      </div>
      <div className="admin-workspace__panel admin-workspace__chart-panel"><div className="admin-workspace__panel-heading"><div><h2>Catalog by category</h2><p>Counts from the shared product store</p></div></div>
        <div className="admin-workspace__category-bars">{categorySummary.map((item) => <div key={item.category}><span>{item.category}</span><i><b style={{ width: `${products.length ? (item.count / products.length) * 100 : 0}%` }} /></i><strong>{item.count}</strong></div>)}</div>
        {!categorySummary.length && <EmptyState title="No catalog data" />}
      </div>
    </div>
    <div className="admin-workspace__panel"><div className="admin-workspace__panel-heading"><div><h2>Monthly summary</h2><p>No activity is fabricated for months without order records.</p></div></div><div className="admin-workspace__table-wrap"><table className="admin-workspace__table"><thead><tr><th>Month</th><th>Order count</th><th>Recorded order value</th></tr></thead><tbody>{monthly.map((month) => <tr key={month.month}><td>{month.month}</td><td>{month.orders}</td><td>{CURRENCY.format(month.value)}</td></tr>)}</tbody></table></div></div>
  </section>;
}

function ResponsiveChart({ type, data }) {
  return <div className="admin-workspace__chart-empty">
    {data.some((item) => item.orders > 0) ? (
      <div className="admin-workspace__bar-chart" role="img" aria-label="Monthly order counts shown as a bar chart">
        {data.map((item) => {
          const max = Math.max(1, ...data.map((entry) => entry.orders));
          return <div key={`${item.month}-${item.orders}`} title={`${item.month}: ${item.orders} orders`}><span>{item.orders}</span><i style={{ height: `${Math.max(4, (item.orders / max) * 150)}px` }} /><small>{item.month}</small></div>;
        })}
      </div>
    ) : <EmptyState title="No order history to chart" description="The chart will populate as real demo orders are placed." />}
    {type === 'orders' && <span className="admin-workspace__chart-caption">Saved checkout records by month</span>}
  </div>;
}

export function AdminReports() {
  const { users, orders, activity } = useAdminData();
  const { products } = useProducts();
  const [notice, setNotice] = useState('');
  const download = (filename, rows) => {
    const exported = exportCsv(filename, rows);
    setNotice(exported ? `${filename} downloaded.` : 'There are no records to export.');
  };
  const reports = [
    { title: 'Order report', description: 'Buyer, status, date, and saved order totals.', icon: ShoppingBag, action: () => download('kisansetu-orders.csv', orders.map((order) => ({ id: order.id, buyer: orderBuyer(order), buyerEmail: order.customerEmail || '', status: order.status, amount: orderAmount(order), createdAt: order.createdAt, isDemo: Boolean(order.isDemo) }))) },
    { title: 'Product catalog', description: 'Existing marketplace listings and moderation state.', icon: Package, action: () => download('kisansetu-products.csv', products.map((product) => ({ id: product.id, name: product.name, category: product.category, seller: product.farmerName, price: product.pricePerUnit ?? product.price, stock: product.stock ?? product.quantity, status: product.status, review: productApproval(product) }))) },
    { title: 'Account report', description: 'Safe account fields only; passwords are excluded.', icon: Users, action: () => download('kisansetu-accounts.csv', users.map((user) => ({ id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role, status: user.status, createdAt: user.createdAt }))) },
    { title: 'Admin activity', description: 'Persisted actions taken in this browser demo.', icon: Activity, action: () => download('kisansetu-admin-activity.csv', activity.map(({ id, action, entityType, entityId, actor, createdAt, details }) => ({ id, action, entityType, entityId, actor, createdAt, details }))) },
  ];
  return <section className="admin-workspace">
    <PageHeader title="Reports" description="Export reports from saved KisanSetu demo data as CSV files." />
    <Notice message={notice} />
    <div className="admin-workspace__report-grid">{reports.map(({ title, description, icon: Icon, action }) => <article className="admin-workspace__report-card" key={title}><span className="admin-workspace__report-icon"><Icon size={20} /></span><h2>{title}</h2><p>{description}</p><button className="admin-workspace__button admin-workspace__button--primary" onClick={action}><Download size={15} /> Download CSV</button></article>)}</div>
    <div className="admin-workspace__warning"><FileBarChart2 size={17} /><span>Exports are generated locally from browser storage. They contain no provider settlement or live external analytics.</span></div>
  </section>;
}

export function AdminActivityLogs() {
  const { activity } = useAdminData();
  const [search, setSearch] = useState('');
  const filtered = useMemo(() => activity.filter((entry) => `${entry.actor} ${entry.action} ${entry.entityType} ${entry.entityId} ${entry.details}`.toLowerCase().includes(search.toLowerCase())), [activity, search]);
  return <section className="admin-workspace">
    <PageHeader title="Activity Logs" description="Review admin actions saved in this browser. Logs are local demo records, not a tamper-proof audit service." actions={<button className="admin-workspace__button admin-workspace__button--quiet" onClick={() => exportCsv('kisansetu-admin-activity.csv', filtered.map(({ id, action, entityType, entityId, actor, createdAt, details }) => ({ id, action, entityType, entityId, actor, createdAt, details })))}><Download size={15} /> Export</button>} />
    <div className="admin-workspace__panel"><TableToolbar search={search} setSearch={setSearch} />
      <DataTable rows={filtered} columns={[
        { key: 'createdAt', label: 'Time', render: (entry) => formatDate(entry.createdAt) },
        { key: 'actor', label: 'Actor' },
        { key: 'action', label: 'Action' },
        { key: 'entityType', label: 'Record type' },
        { key: 'entityId', label: 'Record ID' },
        { key: 'details', label: 'Details' },
      ]} emptyTitle="No admin actions yet" description="Changes made in Admin pages will be recorded here." />
    </div>
  </section>;
}

const NOTIFICATION_READ_KEY = 'kisansetu_admin_read_notifications';

export function AdminNotifications() {
  const { users, orders, recordActivity } = useAdminData();
  const { products } = useProducts();
  const [readIds, setReadIds] = useState(() => getStorageItem(NOTIFICATION_READ_KEY, []));
  const [announcement, setAnnouncement] = useState({ title: '', message: '' });
  const [announcementNotice, setAnnouncementNotice] = useState('');
  const [announcementError, setAnnouncementError] = useState('');
  const notifications = useMemo(() => [
    ...orders.filter((order) => order.status === 'Processing').map((order) => ({ id: `order-${order.id}`, title: 'Order awaiting fulfilment', detail: `${order.id} · ${orderBuyer(order)}`, date: order.createdAt, type: 'order' })),
    ...products.filter((product) => productApproval(product) === 'pending').map((product) => ({ id: `product-${product.id}`, title: 'Product awaiting review', detail: `${product.name} · ${product.farmerName || 'Seller not listed'}`, date: product.createdAt, type: 'product' })),
    ...users.filter((user) => user.status === 'pending').map((user) => ({ id: `user-${user.id}`, title: 'Account awaiting review', detail: `${user.name} · ${formatRole(user.role)}`, date: user.createdAt, type: 'user' })),
  ].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)), [orders, products, users]);
  const unread = notifications.filter((item) => !readIds.includes(item.id)).length;
  const markRead = (id) => {
    const next = [...new Set([...readIds, id])];
    if (!setStorageItem(NOTIFICATION_READ_KEY, next)) return;
    setReadIds(next);
  };
  const markAllRead = () => {
    const next = notifications.map((item) => item.id);
    if (!setStorageItem(NOTIFICATION_READ_KEY, next)) return;
    setReadIds(next);
  };
  const publishAnnouncement = (event) => {
    event.preventDefault();
    setAnnouncementError('');
    setAnnouncementNotice('');
    const title = announcement.title.trim();
    const message = announcement.message.trim();
    if (!title || !message) {
      setAnnouncementError('Enter both an announcement title and message.');
      return;
    }
    const recipients = users.filter((user) => user.id && user.role !== 'admin');
    if (!recipients.length) {
      setAnnouncementError('There are no non-admin demo accounts to notify.');
      return;
    }
    const id = `announcement-${Date.now()}`;
    const timestamp = new Date().toISOString();
    let sentCount = 0;
    recipients.forEach((user) => {
      const key = getCustomerStorageKey('kisansetu_notifications', user);
      const saved = getStorageItem(key, []);
      if (!Array.isArray(saved)) return;
      const current = saved;
      const stored = setStorageItem(key, [{
        id,
        type: 'announcement',
        title,
        message,
        timestamp,
        read: false,
        isDemo: true,
      }, ...current]);
      if (stored) sentCount += 1;
    });
    if (sentCount === 0) {
      setAnnouncementError('The announcement could not be saved for any account in this browser.');
      return;
    }
    recordActivity('Published demo announcement', 'notification', id, `Sent to ${sentCount} non-admin demo accounts.`);
    setAnnouncement({ title: '', message: '' });
    if (sentCount < recipients.length) {
      setAnnouncementError(`The demo announcement was saved for ${sentCount} of ${recipients.length} accounts. Some local storage writes failed.`);
      return;
    }
    setAnnouncementNotice(`Demo announcement saved for ${sentCount} non-admin account(s) in this browser.`);
  };
  return <section className="admin-workspace">
    <PageHeader title="Notifications" description="Alerts are generated from current saved accounts, products, and order states." actions={notifications.length > unread && <button className="admin-workspace__button admin-workspace__button--quiet" onClick={markAllRead}><Check size={15} /> Mark all read</button>} />
    <div className="admin-workspace__panel">
      <div className="admin-workspace__panel-heading"><div><h2><Megaphone size={18} /> Platform announcement</h2><p>Send a local demo notice to non-admin accounts stored in this browser.</p></div></div>
      <Notice message={announcementNotice} />
      {announcementError && <Notice message={announcementError} type="error" />}
      <form className="admin-workspace__form" onSubmit={publishAnnouncement}>
        <TextField label="Announcement title" value={announcement.title} onChange={(value) => setAnnouncement((current) => ({ ...current, title: value }))} required maxLength={100} />
        <label className="admin-workspace__field"><span>Announcement message<b> *</b></span><textarea value={announcement.message} onChange={(event) => setAnnouncement((current) => ({ ...current, message: event.target.value }))} rows={3} maxLength={500} required /></label>
        <div className="admin-workspace__form-actions"><button className="admin-workspace__button admin-workspace__button--primary" type="submit"><Send size={15} /> Publish demo announcement</button></div>
      </form>
    </div>
    <MetricCards metrics={[
      { label: 'Current alerts', value: notifications.length, note: 'Derived from shared demo data', icon: Bell },
      { label: 'Unread', value: unread, note: 'Read state saved locally', icon: Activity },
      { label: 'Orders to fulfil', value: orders.filter((order) => order.status === 'Processing').length, note: 'Processing status', icon: ShoppingBag },
      { label: 'Listings to review', value: products.filter((product) => productApproval(product) === 'pending').length, note: 'Pending approval', icon: Package },
    ]} />
    <div className="admin-workspace__notification-list">{notifications.length ? notifications.map((item) => <article key={item.id} className={`admin-workspace__notification ${readIds.includes(item.id) ? 'is-read' : ''}`}><span className="admin-workspace__notification-icon">{item.type === 'order' ? <ShoppingBag size={18} /> : item.type === 'product' ? <Package size={18} /> : <UserRound size={18} />}</span><div><h2>{item.title}</h2><p>{item.detail}</p><small>{formatDate(item.date)}</small></div>{!readIds.includes(item.id) && <button className="admin-workspace__button admin-workspace__button--quiet" onClick={() => markRead(item.id)}>Mark read</button>}</article>) : <div className="admin-workspace__panel"><EmptyState title="You’re all caught up" description="New actionable alerts appear when saved demo data needs attention." /></div>}</div>
  </section>;
}

const PREFERENCES_KEY = 'kisansetu_admin_preferences';

export function AdminSettings() {
  const { user, updateProfile } = useAuth();
  const { preference, setThemePreference } = useTheme();
  const { recordActivity } = useAdminData();
  const [savedPreferences, setSavedPreferences] = useState(() => getStorageItem(PREFERENCES_KEY, { emailAlerts: true, compactTables: false }));
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.mobile || user?.phone || '' });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const handleLoadDemo = () => {
    loadDemoData();
    setNotice('Demo data loaded. Reloading dashboards...');
    window.setTimeout(() => window.location.reload(), 300);
  };
  const handleResetDemo = () => {
    if (!window.confirm('Reset all KisanSetu demo localStorage data?')) return;
    resetDemoData();
    setNotice('Demo data reset. Reloading...');
    window.setTimeout(() => window.location.reload(), 300);
  };
  const saveProfile = async (event) => {
    event.preventDefault();
    setError('');
    if (!profile.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
      setError('Enter your name and a valid email address.');
      return;
    }
    try {
      await updateProfile({ name: profile.name.trim(), email: profile.email.trim(), mobile: profile.phone.trim() });
      recordActivity('Updated admin profile', 'profile', user?.id);
      setNotice('Profile saved to this browser.');
    } catch (saveError) {
      setError(saveError.message || 'Profile changes could not be saved.');
    }
  };
  const updatePreference = (key, value) => {
    const next = { ...savedPreferences, [key]: value };
    if (!setStorageItem(PREFERENCES_KEY, next)) {
      setError('Preference could not be saved in this browser.');
      return;
    }
    setSavedPreferences(next);
    window.dispatchEvent(new CustomEvent('kisansetu:admin-preferences-updated'));
    setNotice('Admin preference saved.');
  };
  return <section className="admin-workspace">
    <PageHeader title="Admin Settings" description="Manage your profile, display preferences, and local notification preferences." />
    <Notice message={notice} />
    {error && <Notice message={error} type="error" />}
    <div className="admin-workspace__settings-grid">
      <div className="admin-workspace__panel admin-workspace__settings-card">
        <div className="admin-workspace__panel-heading"><div><h2>Demo data</h2><p>Load ready dashboards or clear all kisansetu_* localStorage demo state.</p></div></div>
        <div className="admin-workspace__form-actions">
          <button type="button" className="admin-workspace__button admin-workspace__button--primary" onClick={handleLoadDemo}>Load Demo Data</button>
          <button type="button" className="admin-workspace__button" onClick={handleResetDemo}>Reset Demo Data</button>
        </div>
      </div>
      <form className="admin-workspace__panel admin-workspace__settings-card" onSubmit={saveProfile}>
        <div className="admin-workspace__panel-heading"><div><h2>Admin profile</h2><p>Only your display and contact details are editable here.</p></div><UserRound size={20} /></div>
        <div className="admin-workspace__form"><TextField label="Name" value={profile.name} onChange={(value) => setProfile((current) => ({ ...current, name: value }))} required /><TextField label="Email" type="email" value={profile.email} onChange={(value) => setProfile((current) => ({ ...current, email: value }))} required /><TextField label="Phone" type="tel" value={profile.phone} onChange={(value) => setProfile((current) => ({ ...current, phone: value }))} /><div className="admin-workspace__form-actions"><button className="admin-workspace__button admin-workspace__button--primary" type="submit">Save profile</button></div></div>
      </form>
      <div className="admin-workspace__panel admin-workspace__settings-card">
        <div className="admin-workspace__panel-heading"><div><h2>Display preferences</h2><p>Uses the shared application theme.</p></div><Settings2 size={20} /></div>
        <SelectField label="Color theme" value={preference} onChange={setThemePreference} options={[{ value: 'system', label: 'Use device setting' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
        <label className="admin-workspace__toggle"><span><strong>Compact tables</strong><small>Reduce table row spacing in Admin pages.</small></span><input type="checkbox" checked={Boolean(savedPreferences.compactTables)} onChange={(event) => updatePreference('compactTables', event.target.checked)} /></label>
        <label className="admin-workspace__toggle"><span><strong>Email alert preference</strong><small>Saved as a demo preference only; no email is sent.</small></span><input type="checkbox" checked={Boolean(savedPreferences.emailAlerts)} onChange={(event) => updatePreference('emailAlerts', event.target.checked)} /></label>
      </div>
    </div>
    <div className="admin-workspace__warning"><ShieldCheck size={17} /><span>Settings are local demo preferences. Payment integrations, secret keys, and external services are intentionally not configured in this workspace.</span></div>
  </section>;
}

export function AdminHelp() {
  return (
    <section className="admin-workspace">
      <PageHeader
        title="Admin Help & Support"
        description="Quick guidance for managing demo users, products, orders, and logistics in this browser workspace."
      />
      <div className="admin-workspace__settings-grid">
        <div className="admin-workspace__panel admin-workspace__settings-card">
          <div className="admin-workspace__panel-heading">
            <div>
              <h2>Common Admin Tasks</h2>
              <p>Everything in this admin portal operates on local browser demo storage.</p>
            </div>
            <ShieldCheck size={20} />
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '0.6rem' }}>
            <li>Review and approve farmer listings under <strong>Manage Products</strong>.</li>
            <li>Track fulfillment status and buyer orders under <strong>Manage Orders</strong>.</li>
            <li>Assign delivery partners and routes from <strong>Smart Logistics</strong>.</li>
            <li>Adjust theme or compact table layout under <strong>Settings</strong>.</li>
          </ul>
        </div>
        <div className="admin-workspace__panel admin-workspace__settings-card">
          <div className="admin-workspace__panel-heading">
            <div>
              <h2>Demo Support Contact</h2>
              <p>Placeholder contact details for the frontend demonstration.</p>
            </div>
            <Bell size={20} />
          </div>
          <p style={{ margin: '0 0 0.5rem' }}><strong>Email:</strong> 13vbhoomi@gmail.com</p>
          <p style={{ margin: 0 }}><strong>Demo Helpline:</strong> +91 1800-000-0000</p>
        </div>
      </div>
    </section>
  );
}
