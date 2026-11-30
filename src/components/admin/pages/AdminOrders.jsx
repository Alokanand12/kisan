import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Truck,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  DollarSign,
  Package,
  MapPin,
  User,
  CreditCard,
  RefreshCw,
  Send,
  Shield,
  Flag,
  X,
  Save,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import AdminTable from '../AdminTable';
import AdminSearch from '../AdminSearch';
import AdminFilters from '../AdminFilters';
import { validateRequired, validateEmail, validateMobile, validatePincode, validateNumber } from '../../../utils/validation';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import './AdminOrders.css';

function AdminOrders() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterValues, setFilterValues] = useState({
    status: '',
    paymentStatus: '',
    paymentMethod: '',
    dateRange: { start: '', end: '' },
    amountRange: { min: '', max: '' },
  });
  const [filters, setFilters] = useState({});
  const [selectedRows, setSelectedRows] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editForm, setEditForm] = useState({
    id: '',
    customerId: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    shippingAddress: '',
    billingAddress: '',
    items: [],
    subtotal: '',
    deliveryFee: '',
    tax: '',
    discount: '',
    total: '',
    status: 'pending',
    paymentStatus: 'pending',
    paymentMethod: 'upi',
    paymentId: '',
    trackingNumber: '',
    notes: '',
    isBulk: false,
  });
  const [formErrors, setFormErrors] = useState({});

  // Mock order data
  const allOrders = useMemo(() => [
    {
      id: 'ORD-2024-001234',
      customer: 'Priya Sharma',
      customerId: 2,
      customerEmail: 'priya.sharma@email.com',
      customerPhone: '+91 98765 43211',
      items: [
        { name: 'Organic Tomatoes (1kg)', farmer: 'Green Fields Farm', quantity: 5, price: 80, total: 400 },
        { name: 'Fresh Wheat Flour (5kg)', farmer: 'Golden Grains', quantity: 2, price: 180, total: 360 },
      ],
      subtotal: 760,
      deliveryFee: 50,
      tax: 72.8,
      discount: 0,
      total: 882.8,
      status: 'delivered',
      paymentStatus: 'paid',
      paymentMethod: 'upi',
      paymentId: 'upi_20241228_001',
      shippingAddress: 'Flat 302, Sunrise Apartments, Satellite, Ahmedabad, Gujarat',
      billingAddress: 'Flat 302, Sunrise Apartments, Satellite, Ahmedabad, Gujarat',
      placedAt: '2024-12-25T10:30:00',
      confirmedAt: '2024-12-25T10:35:00',
      shippedAt: '2024-12-26T09:00:00',
      deliveredAt: '2024-12-27T14:20:00',
      cancelledAt: null,
      cancellationReason: null,
      trackingNumber: 'TRK20241226001',
      notes: 'Customer requested morning delivery',
      isBulk: false,
    },
    {
      id: 'ORD-2024-001235',
      customer: 'Amit Patel',
      customerId: 4,
      customerEmail: 'amit.patel@email.com',
      customerPhone: '+91 98765 43213',
      items: [
        { name: 'Alphonso Mangoes (1kg)', farmer: 'Tropical Orchards', quantity: 3, price: 320, total: 960 },
      ],
      subtotal: 960,
      deliveryFee: 0,
      tax: 172.8,
      discount: 100,
      total: 1032.8,
      status: 'in_transit',
      paymentStatus: 'paid',
      paymentMethod: 'card',
      paymentId: 'card_20241227_045',
      shippingAddress: 'B-45, Green Valley Society, Thaltej, Ahmedabad, Gujarat',
      billingAddress: 'B-45, Green Valley Society, Thaltej, Ahmedabad, Gujarat',
      placedAt: '2024-12-27T14:15:00',
      confirmedAt: '2024-12-27T14:20:00',
      shippedAt: '2024-12-28T08:30:00',
      deliveredAt: null,
      cancelledAt: null,
      cancellationReason: null,
      trackingNumber: 'TRK20241228002',
      notes: '',
      isBulk: false,
    },
    {
      id: 'ORD-2024-001236',
      customer: 'Wholesale Mart',
      customerId: 6,
      customerEmail: 'procurement@wholesalemart.com',
      customerPhone: '+91 98765 43215',
      items: [
        { name: 'Organic Tomatoes (1kg)', farmer: 'Green Fields Farm', quantity: 100, price: 75, total: 7500 },
        { name: 'Fresh Wheat Flour (5kg)', farmer: 'Golden Grains', quantity: 50, price: 170, total: 8500 },
        { name: 'Basmati Rice (5kg)', farmer: 'Golden Grains', quantity: 30, price: 420, total: 12600 },
      ],
      subtotal: 28600,
      deliveryFee: 0,
      tax: 5148,
      discount: 2860,
      total: 30888,
      status: 'processing',
      paymentStatus: 'paid',
      paymentMethod: 'bank_transfer',
      paymentId: 'bt_20241228_012',
      shippingAddress: 'Warehouse 12, Industrial Estate, Sanand, Ahmedabad, Gujarat',
      billingAddress: 'Office 401, Business Hub, SG Highway, Ahmedabad, Gujarat',
      placedAt: '2024-12-28T09:00:00',
      confirmedAt: '2024-12-28T09:15:00',
      shippedAt: null,
      deliveredAt: null,
      cancelledAt: null,
      cancellationReason: null,
      trackingNumber: null,
      notes: 'Bulk order - wholesale pricing applied',
      isBulk: true,
    },
    {
      id: 'ORD-2024-001237',
      customer: 'Neha Gupta',
      customerId: 10,
      customerEmail: 'neha.gupta@email.com',
      customerPhone: '+91 98765 43219',
      items: [
        { name: 'A2 Gir Cow Milk (1L)', farmer: 'Divine Dairy', quantity: 10, price: 95, total: 950 },
        { name: 'Desi Ghee (500ml)', farmer: 'Divine Dairy', quantity: 2, price: 350, total: 700 },
      ],
      subtotal: 1650,
      deliveryFee: 40,
      tax: 297,
      discount: 0,
      total: 1987,
      status: 'confirmed',
      paymentStatus: 'pending',
      paymentMethod: 'cod',
      paymentId: null,
      shippingAddress: 'House No. 12, Sector 7, Gandhinagar, Gujarat',
      billingAddress: 'House No. 12, Sector 7, Gandhinagar, Gujarat',
      placedAt: '2024-12-28T11:30:00',
      confirmedAt: '2024-12-28T11:35:00',
      shippedAt: null,
      deliveredAt: null,
      cancelledAt: null,
      cancellationReason: null,
      trackingNumber: null,
      notes: 'COD order - payment on delivery',
      isBulk: false,
    },
    {
      id: 'ORD-2024-001238',
      customer: 'Deepak Singh',
      customerId: 7,
      customerEmail: 'deepak.singh@email.com',
      customerPhone: '+91 98765 43216',
      items: [
        { name: 'Organic Turmeric Powder (100g)', farmer: 'Spice Garden', quantity: 1, price: 120, total: 120 },
      ],
      subtotal: 120,
      deliveryFee: 50,
      tax: 21.6,
      discount: 0,
      total: 191.6,
      status: 'cancelled',
      paymentStatus: 'refunded',
      paymentMethod: 'upi',
      paymentId: 'upi_20241220_089',
      shippingAddress: 'Plot 56, Shyamal Cross Road, Satellite, Ahmedabad, Gujarat',
      billingAddress: 'Plot 56, Shyamal Cross Road, Satellite, Ahmedabad, Gujarat',
      placedAt: '2024-12-20T16:45:00',
      confirmedAt: '2024-12-20T16:50:00',
      shippedAt: null,
      deliveredAt: null,
      cancelledAt: '2024-12-21T10:00:00',
      cancellationReason: 'Customer changed mind',
      trackingNumber: null,
      notes: '',
      isBulk: false,
    },
    {
      id: 'ORD-2024-001239',
      customer: 'Kavya Reddy',
      customerId: 6,
      customerEmail: 'kavya.reddy@email.com',
      customerPhone: '+91 98765 43225',
      items: [
        { name: 'Fresh Spinach (500g)', farmer: "Nature's Basket", quantity: 5, price: 45, total: 225 },
        { name: 'Organic Tomatoes (1kg)', farmer: 'Green Fields Farm', quantity: 3, price: 80, total: 240 },
      ],
      subtotal: 465,
      deliveryFee: 50,
      tax: 83.7,
      discount: 50,
      total: 548.7,
      status: 'pending',
      paymentStatus: 'pending',
      paymentMethod: 'wallet',
      paymentId: 'wallet_20241228_003',
      shippingAddress: 'Villa 12, Palm Springs, Bopal, Ahmedabad, Gujarat',
      billingAddress: 'Villa 12, Palm Springs, Bopal, Ahmedabad, Gujarat',
      placedAt: '2024-12-28T15:20:00',
      confirmedAt: null,
      shippedAt: null,
      deliveredAt: null,
      cancelledAt: null,
      cancellationReason: null,
      trackingNumber: null,
      notes: 'Wallet payment pending verification',
      isBulk: false,
    },
    {
      id: 'ORD-2024-001240',
      customer: 'Rahul Mehta',
      customerId: 12,
      customerEmail: 'rahul.mehta@email.com',
      customerPhone: '+91 98765 43221',
      items: [
        { name: 'Alphonso Mangoes (1kg)', farmer: 'Tropical Orchards', quantity: 20, price: 300, total: 6000 },
        { name: 'Basmati Rice (5kg)', farmer: 'Golden Grains', quantity: 15, price: 420, total: 6300 },
      ],
      subtotal: 12300,
      deliveryFee: 0,
      tax: 2214,
      discount: 1230,
      total: 13284,
      status: 'delivered',
      paymentStatus: 'paid',
      paymentMethod: 'bank_transfer',
      paymentId: 'bt_20241226_078',
      shippingAddress: 'Office 401, Business Hub, SG Highway, Ahmedabad, Gujarat',
      billingAddress: 'Office 401, Business Hub, SG Highway, Ahmedabad, Gujarat',
      placedAt: '2024-12-24T10:00:00',
      confirmedAt: '2024-12-24T10:10:00',
      shippedAt: '2024-12-25T08:00:00',
      deliveredAt: '2024-12-26T16:30:00',
      cancelledAt: null,
      cancellationReason: null,
      trackingNumber: 'TRK20241225003',
      notes: 'Regular wholesale customer',
      isBulk: true,
    },
  ], []);

  const filteredOrders = useMemo(() => {
    return allOrders.filter((order) => {
      const matchesSearch = !searchQuery ||
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerPhone.includes(searchQuery) ||
        order.items.some(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus = !filters.status || order.status === filters.status;
      const matchesPaymentStatus = !filters.paymentStatus || order.paymentStatus === filters.paymentStatus;
      const matchesPaymentMethod = !filters.paymentMethod || order.paymentMethod === filters.paymentMethod;
      const matchesAmount = (!filterValues.amountRange.min || order.total >= parseFloat(filterValues.amountRange.min)) &&
        (!filterValues.amountRange.max || order.total <= parseFloat(filterValues.amountRange.max));

      return matchesSearch && matchesStatus && matchesPaymentStatus && matchesPaymentMethod && matchesAmount;
    });
  }, [allOrders, searchQuery, filters, filterValues]);

  const columns = useMemo(() => [
    {
      key: 'orderId',
      label: 'Order ID',
      width: '160px',
      render: (_, row) => (
        <div className="admin-orders__order-id">
          <span className="admin-orders__id-text">{row.id}</span>
          {row.isBulk && <span className="admin-orders__bulk-badge">BULK</span>}
        </div>
      ),
    },
    {
      key: 'customer',
      label: 'Customer',
      width: '200px',
      render: (_, row) => (
        <div className="admin-orders__customer-cell">
          <div className="admin-orders__customer-name">{row.customer}</div>
          <div className="admin-orders__customer-contact">
            <span>{row.customerEmail}</span>
            <span>|</span>
            <span>{row.customerPhone}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'items',
      label: 'Items',
      width: '250px',
      render: (_, row) => (
        <div className="admin-orders__items">
          {row.items.slice(0, 2).map((item, index) => (
            <div key={index} className="admin-orders__item-row">
              <span className="admin-orders__item-name">{item.name}</span>
              <span className="admin-orders__item-qty">×{item.quantity}</span>
              <span className="admin-orders__item-farmer">{item.farmer}</span>
            </div>
          ))}
          {row.items.length > 2 && (
            <div className="admin-orders__more-items">+{row.items.length - 2} more items</div>
          )}
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      align: 'right',
      width: '130px',
      render: (_, row) => (
        <div className="admin-orders__amount">
          <span className="admin-orders__total">₹{row.total.toFixed(2)}</span>
          <span className="admin-orders__subtotal">Subtotal: ₹{row.subtotal}</span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Order Status',
      align: 'center',
      width: '130px',
      render: (_, row) => (
        <span className={`admin-orders__status-badge admin-orders__status-badge--${row.status}`}>
          {row.status === 'pending' && <Clock size={14} />}
          {row.status === 'confirmed' && <CheckCircle size={14} />}
          {row.status === 'processing' && <RefreshCw size={14} className="admin-orders__spinning" />}
          {row.status === 'in_transit' && <Truck size={14} />}
          {row.status === 'delivered' && <CheckCircle size={14} />}
          {row.status === 'cancelled' && <XCircle size={14} />}
          {row.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
        </span>
      ),
    },
    {
      key: 'payment',
      label: 'Payment',
      align: 'center',
      width: '150px',
      render: (_, row) => (
        <div className="admin-orders__payment">
          <span className={`admin-orders__payment-badge admin-orders__payment-badge--${row.paymentStatus}`}>
            {row.paymentStatus === 'paid' && <CheckCircle size={12} />}
            {row.paymentStatus === 'pending' && <Clock size={12} />}
            {row.paymentStatus === 'refunded' && <RefreshCw size={12} />}
            {row.paymentStatus.charAt(0).toUpperCase() + row.paymentStatus.slice(1)}
          </span>
          <span className="admin-orders__payment-method">{row.paymentMethod.toUpperCase()}</span>
        </div>
      ),
    },
    {
      key: 'dates',
      label: 'Timeline',
      width: '180px',
      render: (_, row) => (
        <div className="admin-orders__dates">
          <div className="admin-orders__date-row">
            <span className="admin-orders__date-label">Placed</span>
            <span className="admin-orders__date-value">{new Date(row.placedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
          </div>
          {row.deliveredAt && (
            <div className="admin-orders__date-row">
              <span className="admin-orders__date-label">Delivered</span>
              <span className="admin-orders__date-value">{new Date(row.deliveredAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'center',
      width: '140px',
      render: (_, row) => (
        <div className="admin-orders__actions">
          <button className="admin-orders__action-btn" onClick={() => handleView(row)} aria-label="View" title="View">
            <Eye size={16} />
          </button>
          <button className="admin-orders__action-btn" onClick={() => handleEdit(row)} aria-label="Edit" title="Edit">
            <Edit size={16} />
          </button>
          <div className="admin-orders__dropdown">
            <button className="admin-orders__action-btn admin-orders__action-btn--dropdown" onClick={(e) => handleDropdownToggle(e, row.id)} aria-label="More" title="More">
              <MoreVertical size={16} />
            </button>
            {dropdownOpen === row.id && (
              <div className="admin-orders__dropdown-menu" role="menu">
                <button role="menuitem" onClick={() => handleView(row)}>
                  <Eye size={14} /> View Details
                </button>
                <button role="menuitem" onClick={() => handleEdit(row)}>
                  <Edit size={14} /> Edit Order
                </button>
                <hr />
                {['pending', 'confirmed'].includes(row.status) && (
                  <button role="menuitem" onClick={() => handleConfirm(row)}>
                    <CheckCircle size={14} /> Confirm Order
                  </button>
                )}
                {['confirmed', 'processing'].includes(row.status) && (
                  <button role="menuitem" onClick={() => handleShip(row)}>
                    <Truck size={14} /> Mark Shipped
                  </button>
                )}
                {row.status === 'in_transit' && (
                  <button role="menuitem" onClick={() => handleDeliver(row)}>
                    <Flag size={14} /> Mark Delivered
                  </button>
                )}
                {['pending', 'confirmed', 'processing'].includes(row.status) && (
                  <button role="menuitem" className="admin-orders__dropdown-item--warning" onClick={() => handleCancel(row)}>
                    <XCircle size={14} /> Cancel Order
                  </button>
                )}
                {row.paymentStatus === 'pending' && (
                  <button role="menuitem" onClick={() => handlePaymentVerify(row)}>
                    <Shield size={14} /> Verify Payment
                  </button>
                )}
                {row.paymentStatus === 'paid' && (
                  <button role="menuitem" onClick={() => handleRefund(row)}>
                    <RefreshCw size={14} /> Refund
                  </button>
                )}
                <hr />
                <button role="menuitem" onClick={() => handlePrint(row)}>
                  <Package size={14} /> Print Invoice
                </button>
                <button role="menuitem" onClick={() => handleResend(row)}>
                  <Send size={14} /> Resend Confirmation
                </button>
              </div>
            )}
          </div>
        </div>
      ),
    },
  ], []);

  const handleDropdownToggle = (e, id) => {
    e.stopPropagation();
    setDropdownOpen(dropdownOpen === id ? null : id);
  };

  const handleSearch = (query) => setSearchQuery(query);

  const handleFilterChange = (newValues) => setFilterValues(newValues);

  const handleClearFilters = () => {
    setFilterValues({
      status: '',
      paymentStatus: '',
      paymentMethod: '',
      dateRange: { start: '', end: '' },
      amountRange: { min: '', max: '' },
    });
    setSearchQuery('');
  };

  const handleApplyFilters = () => {
    setFilters({ ...filterValues });
    setShowFilters(false);
  };

  const handleSelectionChange = (selected) => setSelectedRows(selected);

  const handleBulkAction = (action) => {
    if (selectedRows.length === 0) return;
    if (confirm(`${action} ${selectedRows.length} selected orders?`)) {
      alert(`${action} completed for ${selectedRows.length} orders`);
      setSelectedRows([]);
    }
  };

  const handleView = (row) => alert(`View order: ${row.id} for ${row.customer}\nTotal: ₹${row.total}\nStatus: ${row.status}`);
  const handleConfirm = (row) => { if (confirm(`Confirm order ${row.id}?`)) alert(`Order ${row.id} confirmed!`); };
  const handleShip = (row) => { const tracking = prompt(`Enter tracking number for ${row.id}:`); if (tracking) alert(`Order ${row.id} shipped with tracking: ${tracking}`); };
  const handleDeliver = (row) => { if (confirm(`Mark order ${row.id} as delivered?`)) alert(`Order ${row.id} marked as delivered!`); };
  const handleCancel = (row) => { const reason = prompt(`Cancel order ${row.id}. Reason:`); if (reason) alert(`Order ${row.id} cancelled. Reason: ${reason}`); };
  const handlePaymentVerify = (row) => { if (confirm(`Verify payment for ${row.id}?`)) alert(`Payment verified for ${row.id}!`); };
  const handleRefund = (row) => { const amount = prompt(`Refund amount for ${row.id} (max ₹${row.total}):`); if (amount) alert(`Refund of ₹${amount} processed for ${row.id}!`); };
  const handlePrint = (row) => alert(`Printing invoice for ${row.id}`);
  const handleResend = (row) => alert(`Confirmation email resent for ${row.id}`);

  const validateForm = () => {
    const errors = {};
    if (!editForm.id.trim()) errors.id = 'Order ID is required';
    if (!editForm.customerId.trim()) errors.customerId = 'Customer ID is required';
    if (!editForm.customerName.trim()) errors.customerName = 'Customer name is required';
    const emailError = validateEmail(editForm.customerEmail);
    if (emailError) errors.customerEmail = emailError;
    const phoneError = validateMobile(editForm.customerPhone);
    if (phoneError) errors.customerPhone = phoneError;
    if (!editForm.shippingAddress.trim()) errors.shippingAddress = 'Shipping address is required';
    if (!editForm.billingAddress.trim()) errors.billingAddress = 'Billing address is required';
    const subtotalError = validateNumber(editForm.subtotal, 'Subtotal', 0);
    if (subtotalError) errors.subtotal = subtotalError;
    const deliveryFeeError = validateNumber(editForm.deliveryFee, 'Delivery fee', 0);
    if (deliveryFeeError) errors.deliveryFee = deliveryFeeError;
    const taxError = validateNumber(editForm.tax, 'Tax', 0);
    if (taxError) errors.tax = taxError;
    const discountError = validateNumber(editForm.discount, 'Discount', 0);
    if (discountError) errors.discount = discountError;
    const totalError = validateNumber(editForm.total, 'Total', 0.01);
    if (totalError) errors.total = totalError;
    if (!editForm.paymentId.trim() && editForm.paymentStatus === 'paid') errors.paymentId = 'Payment ID is required for paid orders';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setEditForm({
      id: '',
      customerId: '',
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      shippingAddress: '',
      billingAddress: '',
      items: [],
      subtotal: '',
      deliveryFee: '',
      tax: '',
      discount: '',
      total: '',
      status: 'pending',
      paymentStatus: 'pending',
      paymentMethod: 'upi',
      paymentId: '',
      trackingNumber: '',
      notes: '',
      isBulk: false,
    });
    setFormErrors({});
  };

  const handleEdit = (row) => {
    setEditingOrder(row);
    setShowAddModal(false);
    setEditForm({
      id: row.id,
      customerId: row.customerId,
      customerName: row.customer,
      customerEmail: row.customerEmail,
      customerPhone: row.customerPhone,
      shippingAddress: row.shippingAddress,
      billingAddress: row.billingAddress,
      items: row.items,
      subtotal: row.subtotal,
      deliveryFee: row.deliveryFee,
      tax: row.tax,
      discount: row.discount,
      total: row.total,
      status: row.status,
      paymentStatus: row.paymentStatus,
      paymentMethod: row.paymentMethod,
      paymentId: row.paymentId || '',
      trackingNumber: row.trackingNumber || '',
      notes: row.notes || '',
      isBulk: row.isBulk,
    });
    setFormErrors({});
  };

  const handleAddOrder = () => {
    setEditingOrder(null);
    setShowAddModal(true);
    resetForm();
    setEditForm(prev => ({
      ...prev,
      id: `ORD-${new Date().getFullYear()}-${String(allOrders.length + 1).padStart(6, '0')}`,
    }));
  };

  const handleSaveOrder = () => {
    if (validateForm()) {
      alert(editingOrder ? `Order ${editForm.id} updated successfully!` : `Order ${editForm.id} created successfully!`);
      setEditingOrder(null);
      setShowAddModal(false);
      resetForm();
    }
  };

  const filterConfig = useMemo(() => [
    {
      key: 'status',
      label: 'Order Status',
      type: 'select',
      options: [
        { value: 'pending', label: 'Pending' },
        { value: 'confirmed', label: 'Confirmed' },
        { value: 'processing', label: 'Processing' },
        { value: 'in_transit', label: 'In Transit' },
        { value: 'delivered', label: 'Delivered' },
        { value: 'cancelled', label: 'Cancelled' },
      ],
      width: '180px',
    },
    {
      key: 'paymentStatus',
      label: 'Payment Status',
      type: 'select',
      options: [
        { value: 'paid', label: 'Paid' },
        { value: 'pending', label: 'Pending' },
        { value: 'refunded', label: 'Refunded' },
        { value: 'failed', label: 'Failed' },
      ],
      width: '180px',
    },
    {
      key: 'paymentMethod',
      label: 'Payment Method',
      type: 'select',
      options: [
        { value: 'upi', label: 'UPI' },
        { value: 'card', label: 'Card' },
        { value: 'bank_transfer', label: 'Bank Transfer' },
        { value: 'cod', label: 'COD' },
        { value: 'wallet', label: 'Wallet' },
      ],
      width: '180px',
    },
    {
      key: 'amountRange',
      label: 'Amount Range',
      type: 'range',
      min: 0,
      max: 500000,
      step: 100,
      width: '240px',
    },
    {
      key: 'dateRange',
      label: 'Order Date',
      type: 'daterange',
      min: '2023-01-01',
      max: new Date().toISOString().split('T')[0],
      width: '320px',
    },
  ], []);

  // Stats
  const stats = useMemo(() => ({
    total: allOrders.length,
    pending: allOrders.filter(o => o.status === 'pending').length,
    processing: allOrders.filter(o => ['confirmed', 'processing', 'in_transit'].includes(o.status)).length,
    delivered: allOrders.filter(o => o.status === 'delivered').length,
    cancelled: allOrders.filter(o => o.status === 'cancelled').length,
    totalRevenue: allOrders.filter(o => o.paymentStatus === 'paid').reduce((sum, o) => sum + o.total, 0),
    pendingPayments: allOrders.filter(o => o.paymentStatus === 'pending').length,
    codOrders: allOrders.filter(o => o.paymentMethod === 'cod').length,
  }), [allOrders]);

  return (
    <div className="admin-orders">
      <div className="admin-orders__header">
        <div>
          <h1 className="admin-orders__title">Manage Orders</h1>
          <p className="admin-orders__subtitle">Order tracking, fulfillment, and management</p>
        </div>
        <button className="admin-orders__btn admin-orders__btn--primary">
          <Plus size={18} />
          <span>Create Order</span>
        </button>
      </div>

      {/* Order Stats */}
      <div className="admin-orders__stats-bar">
        <div className="admin-orders__stat-item admin-orders__stat-item--total">
          <span className="admin-orders__stat-value">{stats.total}</span>
          <span className="admin-orders__stat-label">Total Orders</span>
        </div>
        <div className="admin-orders__stat-item admin-orders__stat-item--pending">
          <span className="admin-orders__stat-value">{stats.pending}</span>
          <span className="admin-orders__stat-label">Pending</span>
        </div>
        <div className="admin-orders__stat-item admin-orders__stat-item--processing">
          <span className="admin-orders__stat-value">{stats.processing}</span>
          <span className="admin-orders__stat-label">Processing</span>
        </div>
        <div className="admin-orders__stat-item admin-orders__stat-item--delivered">
          <span className="admin-orders__stat-value">{stats.delivered}</span>
          <span className="admin-orders__stat-label">Delivered</span>
        </div>
        <div className="admin-orders__stat-item admin-orders__stat-item--cancelled">
          <span className="admin-orders__stat-value">{stats.cancelled}</span>
          <span className="admin-orders__stat-label">Cancelled</span>
        </div>
        <div className="admin-orders__stat-item admin-orders__stat-item--revenue">
          <span className="admin-orders__stat-value">₹{(stats.totalRevenue / 100000).toFixed(1)}L</span>
          <span className="admin-orders__stat-label">Revenue</span>
        </div>
        <div className="admin-orders__stat-item admin-orders__stat-item--pending-payments">
          <span className="admin-orders__stat-value">{stats.pendingPayments}</span>
          <span className="admin-orders__stat-label">Pending Payments</span>
        </div>
        <div className="admin-orders__stat-item admin-orders__stat-item--cod">
          <span className="admin-orders__stat-value">{stats.codOrders}</span>
          <span className="admin-orders__stat-label">COD Orders</span>
        </div>
      </div>

      <div className="admin-orders__toolbar">
        <AdminSearch
          value={searchQuery}
          onChange={handleSearch}
          placeholder="Search by order ID, customer, email, phone, product..."
          showFilterButton={true}
          onFilterClick={() => setShowFilters(!showFilters)}
          filterButtonActive={showFilters}
        />

        {showFilters && (
          <AdminFilters
            filters={filterConfig}
            values={filterValues}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
            onApply={handleApplyFilters}
            collapsed={false}
          />
        )}
      </div>

      <AdminTable
        columns={columns}
        data={filteredOrders}
        keyField="id"
        selectable={true}
        onSelectionChange={handleSelectionChange}
        selectedRows={selectedRows}
        pagination={{ pageSize: 10, pageSizeOptions: [10, 25, 50, 100] }}
        hoverable={true}
        striped={true}
        emptyMessage="No orders found matching your criteria"
        loading={false}
      />

      {selectedRows.length > 0 && (
        <div className="admin-orders__bulk-actions">
          <span>{selectedRows.length} orders selected</span>
          <div className="admin-orders__bulk-buttons">
            <button className="admin-orders__bulk-btn" onClick={() => handleBulkAction('Confirm')}>
              Confirm
            </button>
            <button className="admin-orders__bulk-btn" onClick={() => handleBulkAction('Ship')}>
              Ship
            </button>
            <button className="admin-orders__bulk-btn" onClick={() => handleBulkAction('Deliver')}>
              Mark Delivered
            </button>
            <button className="admin-orders__bulk-btn admin-orders__bulk-btn--warning" onClick={() => handleBulkAction('Cancel')}>
              Cancel
            </button>
            <button className="admin-orders__bulk-btn" onClick={() => handleBulkAction('Export')}>
              Export
            </button>
          </div>
        </div>
      )}

      {(editingOrder || showAddModal) && (
        <div className="admin-orders__modal-overlay" onClick={() => { setEditingOrder(null); setShowAddModal(false); resetForm(); }}>
          <div className="admin-orders__modal" onClick={e => e.stopPropagation()}>
            <div className="admin-orders__modal-header">
              <h3>{editingOrder ? 'Edit Order' : 'Create Order'}</h3>
              <button className="admin-orders__modal-close" onClick={() => { setEditingOrder(null); setShowAddModal(false); resetForm(); }} aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <div className="admin-orders__modal-body">
              <form>
                <div className="admin-orders__form-row">
                  <div className="admin-orders__form-group">
                    <label htmlFor="orderId">Order ID <span className="required">*</span></label>
                    <input
                      type="text"
                      id="orderId"
                      value={editForm.id}
                      onChange={e => setEditForm(prev => ({ ...prev, id: e.target.value }))}
                      placeholder="Enter order ID"
                      aria-invalid={!!formErrors.id}
                      aria-describedby={formErrors.id ? 'idError' : undefined}
                    />
                    {formErrors.id && (
                      <ErrorMessage type="error" message={formErrors.id} id="idError" />
                    )}
                  </div>

                  <div className="admin-orders__form-group">
                    <label htmlFor="orderCustomerId">Customer ID <span className="required">*</span></label>
                    <input
                      type="number"
                      id="orderCustomerId"
                      value={editForm.customerId}
                      onChange={e => setEditForm(prev => ({ ...prev, customerId: e.target.value }))}
                      placeholder="Enter customer ID"
                      aria-invalid={!!formErrors.customerId}
                      aria-describedby={formErrors.customerId ? 'customerIdError' : undefined}
                    />
                    {formErrors.customerId && (
                      <ErrorMessage type="error" message={formErrors.customerId} id="customerIdError" />
                    )}
                  </div>
                </div>

                <div className="admin-orders__form-row">
                  <div className="admin-orders__form-group">
                    <label htmlFor="orderCustomerName">Customer Name <span className="required">*</span></label>
                    <input
                      type="text"
                      id="orderCustomerName"
                      value={editForm.customerName}
                      onChange={e => setEditForm(prev => ({ ...prev, customerName: e.target.value }))}
                      placeholder="Enter customer name"
                      aria-invalid={!!formErrors.customerName}
                      aria-describedby={formErrors.customerName ? 'customerNameError' : undefined}
                    />
                    {formErrors.customerName && (
                      <ErrorMessage type="error" message={formErrors.customerName} id="customerNameError" />
                    )}
                  </div>

                  <div className="admin-orders__form-group">
                    <label htmlFor="orderCustomerEmail">Email <span className="required">*</span></label>
                    <input
                      type="email"
                      id="orderCustomerEmail"
                      value={editForm.customerEmail}
                      onChange={e => setEditForm(prev => ({ ...prev, customerEmail: e.target.value }))}
                      placeholder="Enter email"
                      aria-invalid={!!formErrors.customerEmail}
                      aria-describedby={formErrors.customerEmail ? 'customerEmailError' : undefined}
                    />
                    {formErrors.customerEmail && (
                      <ErrorMessage type="error" message={formErrors.customerEmail} id="customerEmailError" />
                    )}
                  </div>
                </div>

                <div className="admin-orders__form-row">
                  <div className="admin-orders__form-group">
                    <label htmlFor="orderCustomerPhone">Phone <span className="required">*</span></label>
                    <input
                      type="tel"
                      id="orderCustomerPhone"
                      value={editForm.customerPhone}
                      onChange={e => setEditForm(prev => ({ ...prev, customerPhone: e.target.value }))}
                      placeholder="Enter phone number"
                      aria-invalid={!!formErrors.customerPhone}
                      aria-describedby={formErrors.customerPhone ? 'customerPhoneError' : undefined}
                    />
                    {formErrors.customerPhone && (
                      <ErrorMessage type="error" message={formErrors.customerPhone} id="customerPhoneError" />
                    )}
                  </div>

                  <div className="admin-orders__form-group">
                    <label htmlFor="orderPaymentMethod">Payment Method <span className="required">*</span></label>
                    <select
                      id="orderPaymentMethod"
                      value={editForm.paymentMethod}
                      onChange={e => setEditForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
                      aria-invalid={!!formErrors.paymentMethod}
                      aria-describedby={formErrors.paymentMethod ? 'paymentMethodError' : undefined}
                    >
                      <option value="upi">UPI</option>
                      <option value="card">Card</option>
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="cod">COD</option>
                      <option value="wallet">Wallet</option>
                    </select>
                    {formErrors.paymentMethod && (
                      <ErrorMessage type="error" message={formErrors.paymentMethod} id="paymentMethodError" />
                    )}
                  </div>
                </div>

                <div className="admin-orders__form-row">
                  <div className="admin-orders__form-group">
                    <label htmlFor="orderShippingAddress">Shipping Address <span className="required">*</span></label>
                    <textarea
                      id="orderShippingAddress"
                      value={editForm.shippingAddress}
                      onChange={e => setEditForm(prev => ({ ...prev, shippingAddress: e.target.value }))}
                      placeholder="Enter shipping address"
                      rows={3}
                      aria-invalid={!!formErrors.shippingAddress}
                      aria-describedby={formErrors.shippingAddress ? 'shippingAddressError' : undefined}
                    />
                    {formErrors.shippingAddress && (
                      <ErrorMessage type="error" message={formErrors.shippingAddress} id="shippingAddressError" />
                    )}
                  </div>

                  <div className="admin-orders__form-group">
                    <label htmlFor="orderBillingAddress">Billing Address <span className="required">*</span></label>
                    <textarea
                      id="orderBillingAddress"
                      value={editForm.billingAddress}
                      onChange={e => setEditForm(prev => ({ ...prev, billingAddress: e.target.value }))}
                      placeholder="Enter billing address"
                      rows={3}
                      aria-invalid={!!formErrors.billingAddress}
                      aria-describedby={formErrors.billingAddress ? 'billingAddressError' : undefined}
                    />
                    {formErrors.billingAddress && (
                      <ErrorMessage type="error" message={formErrors.billingAddress} id="billingAddressError" />
                    )}
                  </div>
                </div>

                <div className="admin-orders__form-row">
                  <div className="admin-orders__form-group">
                    <label htmlFor="orderStatus">Order Status <span className="required">*</span></label>
                    <select
                      id="orderStatus"
                      value={editForm.status}
                      onChange={e => setEditForm(prev => ({ ...prev, status: e.target.value }))}
                      aria-invalid={!!formErrors.status}
                      aria-describedby={formErrors.status ? 'statusError' : undefined}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="in_transit">In Transit</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    {formErrors.status && (
                      <ErrorMessage type="error" message={formErrors.status} id="statusError" />
                    )}
                  </div>

                  <div className="admin-orders__form-group">
                    <label htmlFor="orderPaymentStatus">Payment Status <span className="required">*</span></label>
                    <select
                      id="orderPaymentStatus"
                      value={editForm.paymentStatus}
                      onChange={e => setEditForm(prev => ({ ...prev, paymentStatus: e.target.value }))}
                      aria-invalid={!!formErrors.paymentStatus}
                      aria-describedby={formErrors.paymentStatus ? 'paymentStatusError' : undefined}
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="refunded">Refunded</option>
                      <option value="failed">Failed</option>
                    </select>
                    {formErrors.paymentStatus && (
                      <ErrorMessage type="error" message={formErrors.paymentStatus} id="paymentStatusError" />
                    )}
                  </div>
                </div>

                <div className="admin-orders__form-row">
                  <div className="admin-orders__form-group">
                    <label htmlFor="orderSubtotal">Subtotal (₹) <span className="required">*</span></label>
                    <input
                      type="number"
                      id="orderSubtotal"
                      value={editForm.subtotal}
                      onChange={e => setEditForm(prev => ({ ...prev, subtotal: e.target.value }))}
                      placeholder="Enter subtotal"
                      step="0.01"
                      min="0"
                      aria-invalid={!!formErrors.subtotal}
                      aria-describedby={formErrors.subtotal ? 'subtotalError' : undefined}
                    />
                    {formErrors.subtotal && (
                      <ErrorMessage type="error" message={formErrors.subtotal} id="subtotalError" />
                    )}
                  </div>

                  <div className="admin-orders__form-group">
                    <label htmlFor="orderDeliveryFee">Delivery Fee (₹) <span className="required">*</span></label>
                    <input
                      type="number"
                      id="orderDeliveryFee"
                      value={editForm.deliveryFee}
                      onChange={e => setEditForm(prev => ({ ...prev, deliveryFee: e.target.value }))}
                      placeholder="Enter delivery fee"
                      step="0.01"
                      min="0"
                      aria-invalid={!!formErrors.deliveryFee}
                      aria-describedby={formErrors.deliveryFee ? 'deliveryFeeError' : undefined}
                    />
                    {formErrors.deliveryFee && (
                      <ErrorMessage type="error" message={formErrors.deliveryFee} id="deliveryFeeError" />
                    )}
                  </div>
                </div>

                <div className="admin-orders__form-row">
                  <div className="admin-orders__form-group">
                    <label htmlFor="orderTax">Tax (₹) <span className="required">*</span></label>
                    <input
                      type="number"
                      id="orderTax"
                      value={editForm.tax}
                      onChange={e => setEditForm(prev => ({ ...prev, tax: e.target.value }))}
                      placeholder="Enter tax"
                      step="0.01"
                      min="0"
                      aria-invalid={!!formErrors.tax}
                      aria-describedby={formErrors.tax ? 'taxError' : undefined}
                    />
                    {formErrors.tax && (
                      <ErrorMessage type="error" message={formErrors.tax} id="taxError" />
                    )}
                  </div>

                  <div className="admin-orders__form-group">
                    <label htmlFor="orderDiscount">Discount (₹) <span className="required">*</span></label>
                    <input
                      type="number"
                      id="orderDiscount"
                      value={editForm.discount}
                      onChange={e => setEditForm(prev => ({ ...prev, discount: e.target.value }))}
                      placeholder="Enter discount"
                      step="0.01"
                      min="0"
                      aria-invalid={!!formErrors.discount}
                      aria-describedby={formErrors.discount ? 'discountError' : undefined}
                    />
                    {formErrors.discount && (
                      <ErrorMessage type="error" message={formErrors.discount} id="discountError" />
                    )}
                  </div>
                </div>

                <div className="admin-orders__form-row">
                  <div className="admin-orders__form-group">
                    <label htmlFor="orderTotal">Total (₹) <span className="required">*</span></label>
                    <input
                      type="number"
                      id="orderTotal"
                      value={editForm.total}
                      onChange={e => setEditForm(prev => ({ ...prev, total: e.target.value }))}
                      placeholder="Enter total"
                      step="0.01"
                      min="0.01"
                      aria-invalid={!!formErrors.total}
                      aria-describedby={formErrors.total ? 'totalError' : undefined}
                    />
                    {formErrors.total && (
                      <ErrorMessage type="error" message={formErrors.total} id="totalError" />
                    )}
                  </div>

                  <div className="admin-orders__form-group">
                    <label htmlFor="orderPaymentId">Payment ID</label>
                    <input
                      type="text"
                      id="orderPaymentId"
                      value={editForm.paymentId}
                      onChange={e => setEditForm(prev => ({ ...prev, paymentId: e.target.value }))}
                      placeholder="Enter payment ID (required for paid orders)"
                      aria-invalid={!!formErrors.paymentId}
                      aria-describedby={formErrors.paymentId ? 'paymentIdError' : undefined}
                    />
                    {formErrors.paymentId && (
                      <ErrorMessage type="error" message={formErrors.paymentId} id="paymentIdError" />
                    )}
                  </div>
                </div>

                <div className="admin-orders__form-row">
                  <div className="admin-orders__form-group">
                    <label htmlFor="orderTrackingNumber">Tracking Number</label>
                    <input
                      type="text"
                      id="orderTrackingNumber"
                      value={editForm.trackingNumber}
                      onChange={e => setEditForm(prev => ({ ...prev, trackingNumber: e.target.value }))}
                      placeholder="Enter tracking number"
                    />
                  </div>

                  <div className="admin-orders__form-group">
                    <label htmlFor="orderIsBulk">Bulk Order</label>
                    <label className="admin-orders__checkbox-label">
                      <input
                        type="checkbox"
                        id="orderIsBulk"
                        checked={editForm.isBulk}
                        onChange={e => setEditForm(prev => ({ ...prev, isBulk: e.target.checked }))}
                      />
                      <span>Mark as bulk order</span>
                    </label>
                  </div>
                </div>

                <div className="admin-orders__form-group">
                  <label htmlFor="orderNotes">Notes</label>
                  <textarea
                    id="orderNotes"
                    value={editForm.notes}
                    onChange={e => setEditForm(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Enter notes"
                    rows={3}
                  />
                </div>
              </form>
            </div>
            <div className="admin-orders__modal-footer">
              <button className="admin-orders__btn admin-orders__btn--secondary" onClick={() => { setEditingOrder(null); setShowAddModal(false); resetForm(); }}>
                Cancel
              </button>
              <button className="admin-orders__btn admin-orders__btn--primary" onClick={handleSaveOrder}>
                <Save size={16} />
                {editingOrder ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;