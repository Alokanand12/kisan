import { useState, useEffect, useCallback } from 'react';
import {
  Save,
  RefreshCw,
  Trash2,
  Plus,
  Edit,
  Eye,
  EyeOff,
  ToggleLeft,
  ToggleRight,
  ChevronDown,
  ChevronUp,
  Truck,
  Package,
  MapPin,
  DollarSign,
  Bell,
  User,
  Settings,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  Copy,
  Download,
  Upload,
  FileText,
  Database,
  Shield,
  Globe,
  Mail,
  Phone,
  Clock,
  MapPin as MapPinIcon,
  CreditCard,
  Wallet,
  BarChart2,
  Zap,
  Feather,
  Anchor,
  RotateCcw,
} from 'lucide-react';
import { useLogistics } from '../../../context/LogisticsContext';
import './LogisticsSettings.css';

const SERVICE_TYPES = [
  { id: 'standard', name: 'Standard Delivery', description: 'Regular delivery within 2-5 business days', icon: Truck },
  { id: 'express', name: 'Express Delivery', description: 'Fast delivery within 1-2 business days', icon: Zap },
  { id: 'same_day', name: 'Same Day Delivery', description: 'Delivery within hours (metro areas only)', icon: Feather },
  { id: 'scheduled', name: 'Scheduled Delivery', description: 'Customer chooses delivery date/time', icon: Clock },
  { id: 'cold_chain', name: 'Cold Chain', description: 'Temperature-controlled for perishables', icon: Anchor },
  { id: 'bulk', name: 'Bulk Delivery', description: 'Large quantity / wholesale orders', icon: Package },
];

const NOTIFICATION_CHANNELS = [
  { id: 'email', name: 'Email', icon: Mail, description: 'Send notifications via email' },
  { id: 'sms', name: 'SMS', icon: Phone, description: 'Send notifications via SMS' },
  { id: 'push', name: 'Push Notification', icon: Bell, description: 'Send push notifications to app' },
  { id: 'webhook', name: 'Webhook', icon: Globe, description: 'Send to external webhook URL' },
];

function LogisticsSettings() {
  const {
    deliveryCharges,
    updateDeliveryCharges,
    partners,
    createPartner,
    updatePartner,
    deletePartner,
    togglePartnerStatus,
    notifications,
    markAllNotificationsRead,
  } = useLogistics();

  const [activeTab, setActiveTab] = useState('delivery-charges');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // 'success', 'error', null
  const [showPartnerModal, setShowPartnerModal] = useState(false);
  const [editingPartner, setEditingPartner] = useState(null);
  const [partnerForm, setPartnerForm] = useState({
    name: '',
    email: '',
    phone: '',
    vehicleType: 'bike',
    licenseNumber: '',
    serviceAreas: [],
    commissionRate: 10,
    maxDistance: 50,
    isActive: true,
  });
  const [partnerFormErrors, setPartnerFormErrors] = useState({});

  // Delivery charges form state
  const [chargesForm, setChargesForm] = useState({
    baseCharge: deliveryCharges?.baseCharge || DEFAULT_DELIVERY_CHARGES.baseCharge,
    perKmCharge: deliveryCharges?.perKmCharge || DEFAULT_DELIVERY_CHARGES.perKmCharge,
    perKgCharge: deliveryCharges?.perKgCharge || DEFAULT_DELIVERY_CHARGES.perKgCharge,
    minimumCharge: deliveryCharges?.minimumCharge || DEFAULT_DELIVERY_CHARGES.minimumCharge,
    maximumCharge: deliveryCharges?.maximumCharge || DEFAULT_DELIVERY_CHARGES.maximumCharge,
    codCharge: deliveryCharges?.codCharge || DEFAULT_DELIVERY_CHARGES.codCharge,
    insuranceRate: deliveryCharges?.insuranceRate || DEFAULT_DELIVERY_CHARGES.insuranceRate,
    serviceTypeMultipliers: deliveryCharges?.serviceTypeMultipliers || { ...DEFAULT_DELIVERY_CHARGES.serviceTypeMultipliers },
    distanceSlabs: deliveryCharges?.distanceSlabs || [...DEFAULT_DELIVERY_CHARGES.distanceSlabs],
    weightSlabs: deliveryCharges?.weightSlabs || [...DEFAULT_DELIVERY_CHARGES.weightSlabs],
  });

  // Notification settings
  const [notificationSettings, setNotificationSettings] = useState({
    channels: {
      email: true,
      sms: false,
      push: true,
      webhook: false,
    },
    webhookUrl: '',
    events: {
      shipment_created: true,
      shipment_assigned: true,
      shipment_picked_up: true,
      shipment_in_transit: true,
      shipment_out_for_delivery: true,
      shipment_delivered: true,
      shipment_cancelled: true,
      shipment_failed: true,
      shipment_returned: true,
      partner_created: true,
      partner_updated: true,
      partner_deactivated: true,
      system_alert: true,
      payment_received: true,
      review_received: false,
    },
    frequency: 'realtime', // realtime, hourly, daily
    quietHours: { enabled: false, start: '22:00', end: '08:00' },
  });

  // General settings
  const [generalSettings, setGeneralSettings] = useState({
    autoAssignPartner: true,
    autoAssignRadius: 25,
    maxRetries: 3,
    retryDelay: 15, // minutes
    defaultServiceType: 'standard',
    requireOtpForDelivery: true,
    requireSignatureForDelivery: true,
    requirePhotoProof: true,
    allowCustomerReschedule: true,
    maxRescheduleCount: 2,
    deliveryWindowHours: 2,
    trackingUpdateInterval: 5, // minutes
    partnerCommissionDefault: 10,
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
  });

  // Save handler
  const handleSave = useCallback(async (tab) => {
    setIsSaving(true);
    setSaveStatus(null);

    try {
      if (tab === 'delivery-charges') {
        await updateDeliveryCharges(chargesForm);
      }
      // Other tabs would save to context/localStorage
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(null), 3000);
    } catch (error) {
      setSaveStatus('error');
      console.error('Save failed:', error);
    } finally {
      setIsSaving(false);
    }
  }, [chargesForm, updateDeliveryCharges]);

  // Partner form handlers
  const handlePartnerFormChange = (field, value) => {
    setPartnerForm(prev => ({ ...prev, [field]: value }));
    if (partnerFormErrors[field]) {
      setPartnerFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleServiceAreaToggle = (area) => {
    setPartnerForm(prev => ({
      ...prev,
      serviceAreas: prev.serviceAreas.includes(area)
        ? prev.serviceAreas.filter(a => a !== area)
        : [...prev.serviceAreas, area]
    }));
  };

  const validatePartnerForm = () => {
    const errors = {};
    if (!partnerForm.name.trim()) errors.name = 'Name is required';
    if (!partnerForm.email.trim()) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(partnerForm.email)) errors.email = 'Invalid email format';
    if (!partnerForm.phone.trim()) errors.phone = 'Phone is required';
    else if (!/^[\d\s\-\+\(\)]{10,}$/.test(partnerForm.phone)) errors.phone = 'Invalid phone number';
    if (!partnerForm.licenseNumber.trim()) errors.licenseNumber = 'License number is required';
    if (partnerForm.serviceAreas.length === 0) errors.serviceAreas = 'At least one service area is required';
    if (partnerForm.commissionRate < 0 || partnerForm.commissionRate > 100) errors.commissionRate = 'Commission must be 0-100%';
    if (partnerForm.maxDistance < 1) errors.maxDistance = 'Max distance must be at least 1 km';
    setPartnerFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePartnerSubmit = async (e) => {
    e.preventDefault();
    if (!validatePartnerForm()) return;

    try {
      if (editingPartner) {
        await updatePartner(editingPartner.id, partnerForm);
      } else {
        await createPartner(partnerForm);
      }
      setShowPartnerModal(false);
      setEditingPartner(null);
      resetPartnerForm();
    } catch (error) {
      console.error('Partner save failed:', error);
    }
  };

  const resetPartnerForm = () => {
    setPartnerForm({
      name: '',
      email: '',
      phone: '',
      vehicleType: 'bike',
      licenseNumber: '',
      serviceAreas: [],
      commissionRate: 10,
      maxDistance: 50,
      isActive: true,
    });
    setPartnerFormErrors({});
  };

  const handleEditPartner = (partner) => {
    setEditingPartner(partner);
    setPartnerForm({
      name: partner.name,
      email: partner.email,
      phone: partner.phone,
      vehicleType: partner.vehicleType,
      licenseNumber: partner.licenseNumber,
      serviceAreas: partner.serviceAreas || [],
      commissionRate: partner.commissionRate,
      maxDistance: partner.maxDistance,
      isActive: partner.isActive,
    });
    setShowPartnerModal(true);
  };

  const handleDeletePartner = async (partnerId) => {
    if (window.confirm('Are you sure you want to delete this partner? This action cannot be undone.')) {
      try {
        const deleted = await deletePartner(partnerId);
        setSaveStatus(deleted ? 'success' : 'error');
      } catch (error) {
        console.error('Delete failed:', error);
        setSaveStatus('error');
      }
    }
  };

  const handleTogglePartner = async (partner) => {
    try {
      const toggled = await togglePartnerStatus(partner.id, !partner.isActive);
      if (!toggled) setSaveStatus('error');
    } catch (error) {
      console.error('Toggle failed:', error);
      setSaveStatus('error');
    }
  };

  // Charges form handlers
  const handleChargeChange = (field, value) => {
    setChargesForm(prev => ({ ...prev, [field]: value }));
  };

  const handleMultiplierChange = (serviceType, value) => {
    setChargesForm(prev => ({
      ...prev,
      serviceTypeMultipliers: { ...prev.serviceTypeMultipliers, [serviceType]: parseFloat(value) || 1 }
    }));
  };

  const handleSlabChange = (slabType, index, field, value) => {
    setChargesForm(prev => {
      const newSlabs = [...prev[slabType]];
      newSlabs[index] = { ...newSlabs[index], [field]: parseFloat(value) || 0 };
      return { ...prev, [slabType]: newSlabs };
    });
  };

  const addSlab = (slabType) => {
    setChargesForm(prev => {
      const newSlab = slabType === 'distanceSlabs'
        ? { min: 0, max: 10, multiplier: 1 }
        : { min: 0, max: 5, multiplier: 1 };
      return { ...prev, [slabType]: [...prev[slabType], newSlab] };
    });
  };

  const removeSlab = (slabType, index) => {
    setChargesForm(prev => {
      const newSlabs = prev[slabType].filter((_, i) => i !== index);
      return { ...prev, [slabType]: newSlabs };
    });
  };

  // Notification settings handlers
  const handleNotificationChannelChange = (channel, checked) => {
    setNotificationSettings(prev => ({
      ...prev,
      channels: { ...prev.channels, [channel]: checked }
    }));
  };

  const handleEventChange = (event, checked) => {
    setNotificationSettings(prev => ({
      ...prev,
      events: { ...prev.events, [event]: checked }
    }));
  };

  const handleFrequencyChange = (frequency) => {
    setNotificationSettings(prev => ({ ...prev, frequency }));
  };

  const handleQuietHoursChange = (field, value) => {
    setNotificationSettings(prev => ({
      ...prev,
      quietHours: { ...prev.quietHours, [field]: value }
    }));
  };

  const handleWebhookUrlChange = (value) => {
    setNotificationSettings(prev => ({ ...prev, webhookUrl: value }));
  };

  // General settings handlers
  const handleGeneralChange = (field, value) => {
    setGeneralSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleGeneralBoolChange = (field, checked) => {
    setGeneralSettings(prev => ({ ...prev, [field]: checked }));
  };

  const tabs = [
    { id: 'delivery-charges', label: 'Delivery Charges', icon: DollarSign },
    { id: 'partners', label: 'Delivery Partners', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'general', label: 'General', icon: Settings },
    { id: 'service-types', label: 'Service Types', icon: Truck },
    { id: 'advanced', label: 'Advanced', icon: Shield },
  ];

  const vehicleTypes = [
    { id: 'bike', name: 'Bike / Scooter', capacity: '50 kg' },
    { id: 'van', name: 'Van / Mini Truck', capacity: '500 kg' },
    { id: 'truck', name: 'Truck', capacity: '2000 kg' },
    { id: 'cycle', name: 'Bicycle', capacity: '20 kg' },
    { id: 'electric', name: 'Electric Vehicle', capacity: '100 kg' },
  ];

  const commonServiceAreas = [
    'Mumbai Central', 'Mumbai Suburban', 'Thane', 'Navi Mumbai',
    'Pune', 'Nashik', 'Nagpur', 'Aurangabad',
    'Delhi', 'Gurgaon', 'Noida', 'Faridabad',
    'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata',
    'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot',
  ];

  return (
    <div className="logistics-settings">
      {/* Header */}
      <div className="logistics-settings__header">
        <div className="logistics-settings__header-left">
          <h1 className="logistics-settings__title">Logistics Settings</h1>
          <p className="logistics-settings__subtitle">
            Configure delivery charges, partners, notifications, and system preferences
          </p>
        </div>
        <div className="logistics-settings__header-right">
          <button
            className="logistics-settings__btn logistics-settings__btn--secondary"
            onClick={() => { /* Reset to defaults */ }}
          >
            <RotateCcw size={18} />
            <span>Reset Defaults</span>
          </button>
          <button
            className="logistics-settings__btn logistics-settings__btn--secondary"
            onClick={() => { /* Export config */ }}
          >
            <Download size={18} />
            <span>Export Config</span>
          </button>
          <button
            className="logistics-settings__btn logistics-settings__btn--primary"
            onClick={() => handleSave(activeTab)}
            disabled={isSaving}
          >
            {isSaving && <Loader2 size={18} className="spin" />}
            <Save size={18} />
            <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* Save Status Toast */}
      {saveStatus && (
        <div className={`logistics-settings__toast logistics-settings__toast--${saveStatus}`}>
          <CheckCircle2 size={20} />
          <span>{saveStatus === 'success' ? 'Settings saved successfully!' : 'Failed to save settings. Please try again.'}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="logistics-settings__tabs" role="tablist">
        {tabs.map(tab => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`logistics-settings__tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon size={18} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="logistics-settings__content">
        {/* Delivery Charges Tab */}
        {activeTab === 'delivery-charges' && (
          <div className="logistics-settings__panel" role="tabpanel">
            <div className="logistics-settings__section">
              <h2>Base Charges</h2>
              <div className="logistics-settings__grid">
                <div className="logistics-settings__field">
                  <label>Base Charge (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={chargesForm.baseCharge}
                    onChange={(e) => handleChargeChange('baseCharge', parseInt(e.target.value) || 0)}
                    className="logistics-settings__input"
                  />
                  <span className="logistics-settings__help">Minimum charge applied to every delivery</span>
                </div>
                <div className="logistics-settings__field">
                  <label>Per Km Charge (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={chargesForm.perKmCharge}
                    onChange={(e) => handleChargeChange('perKmCharge', parseFloat(e.target.value) || 0)}
                    className="logistics-settings__input"
                  />
                  <span className="logistics-settings__help">Charge per kilometer of delivery distance</span>
                </div>
                <div className="logistics-settings__field">
                  <label>Per Kg Charge (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={chargesForm.perKgCharge}
                    onChange={(e) => handleChargeChange('perKgCharge', parseFloat(e.target.value) || 0)}
                    className="logistics-settings__input"
                  />
                  <span className="logistics-settings__help">Charge per kilogram of shipment weight</span>
                </div>
                <div className="logistics-settings__field">
                  <label>Minimum Charge (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={chargesForm.minimumCharge}
                    onChange={(e) => handleChargeChange('minimumCharge', parseInt(e.target.value) || 0)}
                    className="logistics-settings__input"
                  />
                  <span className="logistics-settings__help">Floor price for any delivery</span>
                </div>
                <div className="logistics-settings__field">
                  <label>Maximum Charge (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={chargesForm.maximumCharge}
                    onChange={(e) => handleChargeChange('maximumCharge', parseInt(e.target.value) || 0)}
                    className="logistics-settings__input"
                  />
                  <span className="logistics-settings__help">Ceiling price for any delivery</span>
                </div>
                <div className="logistics-settings__field">
                  <label>COD Charge (₹)</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={chargesForm.codCharge}
                    onChange={(e) => handleChargeChange('codCharge', parseInt(e.target.value) || 0)}
                    className="logistics-settings__input"
                  />
                  <span className="logistics-settings__help">Additional charge for Cash on Delivery orders</span>
                </div>
                <div className="logistics-settings__field">
                  <label>Insurance Rate (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.01"
                    value={chargesForm.insuranceRate * 100}
                    onChange={(e) => handleChargeChange('insuranceRate', (parseFloat(e.target.value) || 0) / 100)}
                    className="logistics-settings__input"
                  />
                  <span className="logistics-settings__help">Percentage of order value for insurance</span>
                </div>
              </div>
            </div>

            <div className="logistics-settings__section">
              <h2>Service Type Multipliers</h2>
              <p className="logistics-settings__section-desc">Multipliers applied to base charge based on service type</p>
              <div className="logistics-settings__multipliers-grid">
                {SERVICE_TYPES.map(service => (
                  <div key={service.id} className="logistics-settings__multiplier-card">
                    <service.icon size={24} className="logistics-settings__multiplier-icon" />
                    <h4>{service.name}</h4>
                    <p className="logistics-settings__multiplier-desc">{service.description}</p>
                    <div className="logistics-settings__multiplier-input">
                      <input
                        type="number"
                        min="0.1"
                        max="10"
                        step="0.1"
                        value={chargesForm.serviceTypeMultipliers[service.id] || 1}
                        onChange={(e) => handleMultiplierChange(service.id, e.target.value)}
                        className="logistics-settings__input logistics-settings__input--multiplier"
                      />
                      <span>x</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="logistics-settings__section">
              <h2>Distance Slabs</h2>
              <p className="logistics-settings__section-desc">Progressive pricing based on delivery distance</p>
              <div className="logistics-settings__slabs">
                <div className="logistics-settings__slab-header">
                  <span>Min (km)</span>
                  <span>Max (km)</span>
                  <span>Multiplier</span>
                  <span>Actions</span>
                </div>
                {chargesForm.distanceSlabs.map((slab, index) => (
                  <div key={index} className="logistics-settings__slab-row">
                    <input
                      type="number"
                      min="0"
                      value={slab.min}
                      onChange={(e) => handleSlabChange('distanceSlabs', index, 'min', e.target.value)}
                      className="logistics-settings__input logistics-settings__input--slab"
                    />
                    <input
                      type="number"
                      min="0"
                      value={slab.max}
                      onChange={(e) => handleSlabChange('distanceSlabs', index, 'max', e.target.value)}
                      className="logistics-settings__input logistics-settings__input--slab"
                    />
                    <input
                      type="number"
                      min="0.1"
                      max="5"
                      step="0.1"
                      value={slab.multiplier}
                      onChange={(e) => handleSlabChange('distanceSlabs', index, 'multiplier', e.target.value)}
                      className="logistics-settings__input logistics-settings__input--slab"
                    />
                    <button
                      className="logistics-settings__slab-remove"
                      onClick={() => removeSlab('distanceSlabs', index)}
                      disabled={chargesForm.distanceSlabs.length <= 1}
                      aria-label="Remove slab"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
              <button className="logistics-settings__btn logistics-settings__btn--outline" onClick={() => addSlab('distanceSlabs')}>
                <Plus size={18} /> Add Distance Slab
              </button>
            </div>

            <div className="logistics-settings__section">
              <h2>Weight Slabs</h2>
              <p className="logistics-settings__section-desc">Progressive pricing based on shipment weight</p>
              <div className="logistics-settings__slabs">
                <div className="logistics-settings__slab-header">
                  <span>Min (kg)</span>
                  <span>Max (kg)</span>
                  <span>Multiplier</span>
                  <span>Actions</span>
                </div>
                {chargesForm.weightSlabs.map((slab, index) => (
                  <div key={index} className="logistics-settings__slab-row">
                    <input
                      type="number"
                      min="0"
                      value={slab.min}
                      onChange={(e) => handleSlabChange('weightSlabs', index, 'min', e.target.value)}
                      className="logistics-settings__input logistics-settings__input--slab"
                    />
                    <input
                      type="number"
                      min="0"
                      value={slab.max}
                      onChange={(e) => handleSlabChange('weightSlabs', index, 'max', e.target.value)}
                      className="logistics-settings__input logistics-settings__input--slab"
                    />
                    <input
                      type="number"
                      min="0.1"
                      max="5"
                      step="0.1"
                      value={slab.multiplier}
                      onChange={(e) => handleSlabChange('weightSlabs', index, 'multiplier', e.target.value)}
                      className="logistics-settings__input logistics-settings__input--slab"
                    />
                    <button
                      className="logistics-settings__slab-remove"
                      onClick={() => removeSlab('weightSlabs', index)}
                      disabled={chargesForm.weightSlabs.length <= 1}
                      aria-label="Remove slab"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
              <button className="logistics-settings__btn logistics-settings__btn--outline" onClick={() => addSlab('weightSlabs')}>
                <Plus size={18} /> Add Weight Slab
              </button>
            </div>
          </div>
        )}

        {/* Partners Tab */}
        {activeTab === 'partners' && (
          <div className="logistics-settings__panel" role="tabpanel">
            <div className="logistics-settings__section logistics-settings__section--with-action">
              <h2>Delivery Partners</h2>
              <button className="logistics-settings__btn logistics-settings__btn--primary" onClick={() => { setEditingPartner(null); resetPartnerForm(); setShowPartnerModal(true); }}>
                <Plus size={18} /> Add Partner
              </button>
            </div>

            {partners.length === 0 ? (
              <div className="logistics-settings__empty">
                <User size={64} />
                <h3>No delivery partners yet</h3>
                <p>Add your first delivery partner to start managing deliveries</p>
                <button className="logistics-settings__btn logistics-settings__btn--primary" onClick={() => { setEditingPartner(null); resetPartnerForm(); setShowPartnerModal(true); }}>
                  <Plus size={18} /> Add Partner
                </button>
              </div>
            ) : (
              <div className="logistics-settings__partners-grid">
                {partners.map(partner => (
                  <div key={partner.id} className="logistics-settings__partner-card">
                    <div className="logistics-settings__partner-header">
                      <div className="logistics-settings__partner-info">
                        <h4>{partner.name}</h4>
                        <span className={`logistics-settings__partner-status ${partner.isActive ? 'active' : 'inactive'}`}>
                          {partner.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="logistics-settings__partner-actions">
                        <button
                          className="logistics-settings__icon-btn"
                          onClick={() => handleTogglePartner(partner)}
                          aria-label={partner.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {partner.isActive ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                        </button>
                        <button
                          className="logistics-settings__icon-btn"
                          onClick={() => handleEditPartner(partner)}
                          aria-label="Edit partner"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          className="logistics-settings__icon-btn logistics-settings__icon-btn--danger"
                          onClick={() => handleDeletePartner(partner.id)}
                          aria-label="Delete partner"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                    <div className="logistics-settings__partner-details">
                      <div className="logistics-settings__partner-detail">
                        <Mail size={16} /> {partner.email}
                      </div>
                      <div className="logistics-settings__partner-detail">
                        <Phone size={16} /> {partner.phone}
                      </div>
                      <div className="logistics-settings__partner-detail">
                        <Truck size={16} /> {partner.vehicleType}
                      </div>
                      <div className="logistics-settings__partner-detail">
                        <MapPinIcon size={16} /> {partner.serviceAreas?.length || 0} areas
                      </div>
                      <div className="logistics-settings__partner-detail">
                        <DollarSign size={16} /> {partner.commissionRate}% commission
                      </div>
                      <div className="logistics-settings__partner-detail">
                        <MapPinIcon size={16} /> Max {partner.maxDistance} km
                      </div>
                    </div>
                    <div className="logistics-settings__partner-stats">
                      <span>{partner.totalShipments || 0} shipments</span>
                      <span>{partner.completedShipments || 0} completed</span>
                      <span>⭐ {partner.avgRating || 0}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="logistics-settings__panel" role="tabpanel">
            <div className="logistics-settings__section">
              <h2>Notification Channels</h2>
              <p className="logistics-settings__section-desc">Choose how you want to receive notifications</p>
              <div className="logistics-settings__channels-grid">
                {NOTIFICATION_CHANNELS.map(channel => (
                  <label key={channel.id} className="logistics-settings__channel-card">
                    <div className="logistics-settings__channel-header">
                      <channel.icon size={24} className="logistics-settings__channel-icon" />
                      <div>
                        <h4>{channel.name}</h4>
                        <p>{channel.description}</p>
                      </div>
                    </div>
                    <div className="logistics-settings__channel-toggle">
                      <input
                        type="checkbox"
                        checked={notificationSettings.channels[channel.id]}
                        onChange={(e) => handleNotificationChannelChange(channel.id, e.target.checked)}
                        className="logistics-settings__toggle-input"
                      />
                      <span className="logistics-settings__toggle-slider"></span>
                    </div>
                  </label>
                ))}
              </div>
              {notificationSettings.channels.webhook && (
                <div className="logistics-settings__webhook-config">
                  <label>Webhook URL</label>
                  <input
                    type="url"
                    placeholder="https://your-webhook-endpoint.com/logistics"
                    value={notificationSettings.webhookUrl}
                    onChange={(e) => handleWebhookUrlChange(e.target.value)}
                    className="logistics-settings__input"
                  />
                  <span className="logistics-settings__help">Notifications will be POSTed to this URL as JSON</span>
                </div>
              )}
            </div>

            <div className="logistics-settings__section">
              <h2>Notification Events</h2>
              <p className="logistics-settings__section-desc">Select which events should trigger notifications</p>
              <div className="logistics-settings__events-grid">
                {Object.entries({
                  shipment_created: 'Shipment Created',
                  shipment_assigned: 'Partner Assigned',
                  shipment_picked_up: 'Picked Up',
                  shipment_in_transit: 'In Transit',
                  shipment_out_for_delivery: 'Out for Delivery',
                  shipment_delivered: 'Delivered',
                  shipment_cancelled: 'Cancelled',
                  shipment_failed: 'Delivery Failed',
                  shipment_returned: 'Returned',
                  partner_created: 'New Partner Added',
                  partner_updated: 'Partner Updated',
                  partner_deactivated: 'Partner Deactivated',
                  system_alert: 'System Alerts',
                  payment_received: 'Payment Received',
                  review_received: 'Review Received',
                }).map(([key, label]) => (
                  <label key={key} className="logistics-settings__event-item">
                    <input
                      type="checkbox"
                      checked={notificationSettings.events[key]}
                      onChange={(e) => handleEventChange(key, e.target.checked)}
                      className="logistics-settings__toggle-input"
                    />
                    <span className="logistics-settings__toggle-slider"></span>
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="logistics-settings__section">
              <h2>Delivery Frequency</h2>
              <div className="logistics-settings__frequency-options">
                {[
                  { value: 'realtime', label: 'Real-time', desc: 'Instant notifications as events occur' },
                  { value: 'hourly', label: 'Hourly Digest', desc: 'Summary of events every hour' },
                  { value: 'daily', label: 'Daily Digest', desc: 'Summary of events once per day' },
                ].map(opt => (
                  <label key={opt.value} className="logistics-settings__frequency-option">
                    <input
                      type="radio"
                      name="frequency"
                      value={opt.value}
                      checked={notificationSettings.frequency === opt.value}
                      onChange={() => handleFrequencyChange(opt.value)}
                      className="logistics-settings__radio-input"
                    />
                    <div className="logistics-settings__frequency-info">
                      <h4>{opt.label}</h4>
                      <p>{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="logistics-settings__section">
              <h2>Quiet Hours</h2>
              <label className="logistics-settings__quiet-hours-toggle">
                <input
                  type="checkbox"
                  checked={notificationSettings.quietHours.enabled}
                  onChange={(e) => handleQuietHoursChange('enabled', e.target.checked)}
                  className="logistics-settings__toggle-input"
                />
                <span className="logistics-settings__toggle-slider"></span>
                <span>Enable quiet hours (no notifications during this period)</span>
              </label>
              {notificationSettings.quietHours.enabled && (
                <div className="logistics-settings__quiet-hours-times">
                  <div className="logistics-settings__field">
                    <label>Start Time</label>
                    <input
                      type="time"
                      value={notificationSettings.quietHours.start}
                      onChange={(e) => handleQuietHoursChange('start', e.target.value)}
                      className="logistics-settings__input"
                    />
                  </div>
                  <div className="logistics-settings__field">
                    <label>End Time</label>
                    <input
                      type="time"
                      value={notificationSettings.quietHours.end}
                      onChange={(e) => handleQuietHoursChange('end', e.target.value)}
                      className="logistics-settings__input"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* General Tab */}
        {activeTab === 'general' && (
          <div className="logistics-settings__panel" role="tabpanel">
            <div className="logistics-settings__section">
              <h2>Auto Assignment</h2>
              <div className="logistics-settings__grid">
                <label className="logistics-settings__checkbox-label">
                  <input
                    type="checkbox"
                    checked={generalSettings.autoAssignPartner}
                    onChange={(e) => handleGeneralBoolChange('autoAssignPartner', e.target.checked)}
                    className="logistics-settings__toggle-input"
                  />
                  <span className="logistics-settings__toggle-slider"></span>
                  <span>Automatically assign nearest available partner</span>
                </label>
                <div className="logistics-settings__field">
                  <label>Assignment Radius (km)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={generalSettings.autoAssignRadius}
                    onChange={(e) => handleGeneralChange('autoAssignRadius', parseInt(e.target.value) || 25)}
                    className="logistics-settings__input"
                  />
                </div>
                <div className="logistics-settings__field">
                  <label>Max Retries</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={generalSettings.maxRetries}
                    onChange={(e) => handleGeneralChange('maxRetries', parseInt(e.target.value) || 3)}
                    className="logistics-settings__input"
                  />
                </div>
                <div className="logistics-settings__field">
                  <label>Retry Delay (minutes)</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={generalSettings.retryDelay}
                    onChange={(e) => handleGeneralChange('retryDelay', parseInt(e.target.value) || 15)}
                    className="logistics-settings__input"
                  />
                </div>
              </div>
            </div>

            <div className="logistics-settings__section">
              <h2>Delivery Requirements</h2>
              <div className="logistics-settings__grid">
                <label className="logistics-settings__checkbox-label">
                  <input
                    type="checkbox"
                    checked={generalSettings.requireOtpForDelivery}
                    onChange={(e) => handleGeneralBoolChange('requireOtpForDelivery', e.target.checked)}
                    className="logistics-settings__toggle-input"
                  />
                  <span className="logistics-settings__toggle-slider"></span>
                  <span>Require OTP verification for delivery</span>
                </label>
                <label className="logistics-settings__checkbox-label">
                  <input
                    type="checkbox"
                    checked={generalSettings.requireSignatureForDelivery}
                    onChange={(e) => handleGeneralBoolChange('requireSignatureForDelivery', e.target.checked)}
                    className="logistics-settings__toggle-input"
                  />
                  <span className="logistics-settings__toggle-slider"></span>
                  <span>Require customer signature on delivery</span>
                </label>
                <label className="logistics-settings__checkbox-label">
                  <input
                    type="checkbox"
                    checked={generalSettings.requirePhotoProof}
                    onChange={(e) => handleGeneralBoolChange('requirePhotoProof', e.target.checked)}
                    className="logistics-settings__toggle-input"
                  />
                  <span className="logistics-settings__toggle-slider"></span>
                  <span>Require photo proof of delivery</span>
                </label>
                <label className="logistics-settings__checkbox-label">
                  <input
                    type="checkbox"
                    checked={generalSettings.allowCustomerReschedule}
                    onChange={(e) => handleGeneralBoolChange('allowCustomerReschedule', e.target.checked)}
                    className="logistics-settings__toggle-input"
                  />
                  <span className="logistics-settings__toggle-slider"></span>
                  <span>Allow customers to reschedule delivery</span>
                </label>
              </div>
              <div className="logistics-settings__grid">
                <div className="logistics-settings__field">
                  <label>Max Reschedules Allowed</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={generalSettings.maxRescheduleCount}
                    onChange={(e) => handleGeneralChange('maxRescheduleCount', parseInt(e.target.value) || 2)}
                    className="logistics-settings__input"
                  />
                </div>
                <div className="logistics-settings__field">
                  <label>Delivery Window (hours)</label>
                  <input
                    type="number"
                    min="1"
                    max="24"
                    value={generalSettings.deliveryWindowHours}
                    onChange={(e) => handleGeneralChange('deliveryWindowHours', parseInt(e.target.value) || 2)}
                    className="logistics-settings__input"
                  />
                </div>
                <div className="logistics-settings__field">
                  <label>Tracking Update Interval (min)</label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={generalSettings.trackingUpdateInterval}
                    onChange={(e) => handleGeneralChange('trackingUpdateInterval', parseInt(e.target.value) || 5)}
                    className="logistics-settings__input"
                  />
                </div>
                <div className="logistics-settings__field">
                  <label>Default Partner Commission (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={generalSettings.partnerCommissionDefault}
                    onChange={(e) => handleGeneralChange('partnerCommissionDefault', parseInt(e.target.value) || 10)}
                    className="logistics-settings__input"
                  />
                </div>
              </div>
            </div>

            <div className="logistics-settings__section">
              <h2>Regional Settings</h2>
              <div className="logistics-settings__grid">
                <div className="logistics-settings__field">
                  <label>Currency</label>
                  <select
                    value={generalSettings.currency}
                    onChange={(e) => handleGeneralChange('currency', e.target.value)}
                    className="logistics-settings__select"
                  >
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                  </select>
                </div>
                <div className="logistics-settings__field">
                  <label>Timezone</label>
                  <select
                    value={generalSettings.timezone}
                    onChange={(e) => handleGeneralChange('timezone', e.target.value)}
                    className="logistics-settings__select"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="UTC">UTC</option>
                    <option value="Asia/Dubai">Asia/Dubai</option>
                    <option value="Asia/Singapore">Asia/Singapore</option>
                  </select>
                </div>
                <div className="logistics-settings__field">
                  <label>Date Format</label>
                  <select
                    value={generalSettings.dateFormat}
                    onChange={(e) => handleGeneralChange('dateFormat', e.target.value)}
                    className="logistics-settings__select"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
                <div className="logistics-settings__field">
                  <label>Time Format</label>
                  <select
                    value={generalSettings.timeFormat}
                    onChange={(e) => handleGeneralChange('timeFormat', e.target.value)}
                    className="logistics-settings__select"
                  >
                    <option value="24h">24 Hour</option>
                    <option value="12h">12 Hour</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Service Types Tab */}
        {activeTab === 'service-types' && (
          <div className="logistics-settings__panel" role="tabpanel">
            <div className="logistics-settings__section">
              <h2>Available Service Types</h2>
              <p className="logistics-settings__section-desc">Configure the delivery service types offered to customers</p>
              <div className="logistics-settings__service-types-grid">
                {SERVICE_TYPES.map(service => (
                  <div key={service.id} className="logistics-settings__service-type-card">
                    <div className="logistics-settings__service-type-header">
                      <service.icon size={32} className="logistics-settings__service-type-icon" />
                      <div>
                        <h4>{service.name}</h4>
                        <p>{service.description}</p>
                      </div>
                    </div>
                    <div className="logistics-settings__service-type-config">
                      <div className="logistics-settings__field">
                        <label>Multiplier</label>
                        <input
                          type="number"
                          min="0.1"
                          max="10"
                          step="0.1"
                          value={chargesForm.serviceTypeMultipliers[service.id] || 1}
                          onChange={(e) => handleMultiplierChange(service.id, e.target.value)}
                          className="logistics-settings__input"
                        />
                      </div>
                      <div className="logistics-settings__field">
                        <label>Active</label>
                        <label className="logistics-settings__checkbox-label">
                          <input
                            type="checkbox"
                            defaultChecked={true}
                            className="logistics-settings__toggle-input"
                          />
                          <span className="logistics-settings__toggle-slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="logistics-settings__section">
              <h2>Default Service Type</h2>
              <div className="logistics-settings__field">
                <label>Default for new orders</label>
                <select
                  value={generalSettings.defaultServiceType}
                  onChange={(e) => handleGeneralChange('defaultServiceType', e.target.value)}
                  className="logistics-settings__select"
                >
                  {SERVICE_TYPES.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Advanced Tab */}
        {activeTab === 'advanced' && (
          <div className="logistics-settings__panel" role="tabpanel">
            <div className="logistics-settings__section">
              <h2>Data Management</h2>
              <div className="logistics-settings__advanced-actions">
                <button className="logistics-settings__btn logistics-settings__btn--outline">
                  <Download size={18} /> Export All Data
                </button>
                <button className="logistics-settings__btn logistics-settings__btn--outline">
                  <Upload size={18} /> Import Data
                </button>
                <button className="logistics-settings__btn logistics-settings__btn--outline">
                  <Database size={18} /> Backup Database
                </button>
                <button className="logistics-settings__btn logistics-settings__btn--danger">
                  <Trash2 size={18} /> Clear All Data
                </button>
              </div>
            </div>

            <div className="logistics-settings__section">
              <h2>API Integration</h2>
              <div className="logistics-settings__grid">
                <div className="logistics-settings__field">
                  <label>Google Maps API Key</label>
                  <input type="password" placeholder="Enter API key" className="logistics-settings__input" />
                </div>
                <div className="logistics-settings__field">
                  <label>SMS Gateway API Key</label>
                  <input type="password" placeholder="Enter API key" className="logistics-settings__input" />
                </div>
                <div className="logistics-settings__field">
                  <label>Email Service API Key</label>
                  <input type="password" placeholder="Enter API key" className="logistics-settings__input" />
                </div>
                <div className="logistics-settings__field">
                  <label>Webhook Secret</label>
                  <input type="password" placeholder="Enter secret" className="logistics-settings__input" />
                </div>
              </div>
            </div>

            <div className="logistics-settings__section">
              <h2>Feature Flags</h2>
              <div className="logistics-settings__feature-flags">
                {[
                  { id: 'live_tracking', name: 'Live GPS Tracking', desc: 'Enable real-time partner location tracking' },
                  { id: 'route_optimization', name: 'Route Optimization', desc: 'Auto-optimize delivery routes for partners' },
                  { id: 'predictive_eta', name: 'Predictive ETA', desc: 'ML-based delivery time predictions' },
                  { id: 'auto_dispatch', name: 'Auto Dispatch', desc: 'Automatically dispatch orders to partners' },
                  { id: 'customer_chat', name: 'Customer-Partner Chat', desc: 'Allow direct messaging between customer and partner' },
                  { id: 'delivery_photos', name: 'Delivery Photos', desc: 'Require photos for proof of delivery' },
                  { id: 'multi_order_pickup', name: 'Multi-Order Pickup', desc: 'Allow partners to pick up multiple orders at once' },
                  { id: 'instant_payout', name: 'Instant Payout', desc: 'Enable instant partner payouts after delivery' },
                ].map(feature => (
                  <label key={feature.id} className="logistics-settings__feature-flag">
                    <input type="checkbox" defaultChecked={true} className="logistics-settings__toggle-input" />
                    <span className="logistics-settings__toggle-slider"></span>
                    <div>
                      <h4>{feature.name}</h4>
                      <p>{feature.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="logistics-settings__section">
              <h2>System Information</h2>
              <div className="logistics-settings__system-info">
                <div className="logistics-settings__info-row">
                  <span>Version</span>
                  <span>2.1.0</span>
                </div>
                <div className="logistics-settings__info-row">
                  <span>Build Date</span>
                  <span>2025-01-15</span>
                </div>
                <div className="logistics-settings__info-row">
                  <span>Storage Used</span>
                  <span>2.4 MB / 10 MB</span>
                </div>
                <div className="logistics-settings__info-row">
                  <span>Total Shipments</span>
                  <span>{notifications.length}</span>
                </div>
                <div className="logistics-settings__info-row">
                  <span>Active Partners</span>
                  <span>{partners.filter(p => p.isActive).length}</span>
                </div>
                <div className="logistics-settings__info-row">
                  <span>Last Backup</span>
                  <span>Never</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Partner Modal */}
      {showPartnerModal && (
        <div className="logistics-settings__modal-overlay" onClick={() => { setShowPartnerModal(false); setEditingPartner(null); resetPartnerForm(); }}>
          <div className="logistics-settings__modal" onClick={e => e.stopPropagation()}>
            <div className="logistics-settings__modal-header">
              <h3>{editingPartner ? 'Edit Partner' : 'Add New Partner'}</h3>
              <button className="logistics-settings__modal-close" onClick={() => { setShowPartnerModal(false); setEditingPartner(null); resetPartnerForm(); }}>
                <XCircle size={24} />
              </button>
            </div>
            <form onSubmit={handlePartnerSubmit} className="logistics-settings__modal-form">
              <div className="logistics-settings__modal-grid">
                <div className="logistics-settings__modal-field">
                  <label>Name *</label>
                  <input
                    type="text"
                    value={partnerForm.name}
                    onChange={(e) => handlePartnerFormChange('name', e.target.value)}
                    className={`logistics-settings__input ${partnerFormErrors.name ? 'error' : ''}`}
                    placeholder="Partner name"
                  />
                  {partnerFormErrors.name && <span className="logistics-settings__error">{partnerFormErrors.name}</span>}
                </div>
                <div className="logistics-settings__modal-field">
                  <label>Email *</label>
                  <input
                    type="email"
                    value={partnerForm.email}
                    onChange={(e) => handlePartnerFormChange('email', e.target.value)}
                    className={`logistics-settings__input ${partnerFormErrors.email ? 'error' : ''}`}
                    placeholder="partner@example.com"
                  />
                  {partnerFormErrors.email && <span className="logistics-settings__error">{partnerFormErrors.email}</span>}
                </div>
                <div className="logistics-settings__modal-field">
                  <label>Phone *</label>
                  <input
                    type="tel"
                    value={partnerForm.phone}
                    onChange={(e) => handlePartnerFormChange('phone', e.target.value)}
                    className={`logistics-settings__input ${partnerFormErrors.phone ? 'error' : ''}`}
                    placeholder="+91 98765 43210"
                  />
                  {partnerFormErrors.phone && <span className="logistics-settings__error">{partnerFormErrors.phone}</span>}
                </div>
                <div className="logistics-settings__modal-field">
                  <label>Vehicle Type *</label>
                  <select
                    value={partnerForm.vehicleType}
                    onChange={(e) => handlePartnerFormChange('vehicleType', e.target.value)}
                    className="logistics-settings__select"
                  >
                    {vehicleTypes.map(v => (
                      <option key={v.id} value={v.id}>{v.name} ({v.capacity})</option>
                    ))}
                  </select>
                </div>
                <div className="logistics-settings__modal-field">
                  <label>License Number *</label>
                  <input
                    type="text"
                    value={partnerForm.licenseNumber}
                    onChange={(e) => handlePartnerFormChange('licenseNumber', e.target.value)}
                    className={`logistics-settings__input ${partnerFormErrors.licenseNumber ? 'error' : ''}`}
                    placeholder="DL/RC number"
                  />
                  {partnerFormErrors.licenseNumber && <span className="logistics-settings__error">{partnerFormErrors.licenseNumber}</span>}
                </div>
                <div className="logistics-settings__modal-field">
                  <label>Commission Rate (%) *</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={partnerForm.commissionRate}
                    onChange={(e) => handlePartnerFormChange('commissionRate', parseInt(e.target.value) || 0)}
                    className={`logistics-settings__input ${partnerFormErrors.commissionRate ? 'error' : ''}`}
                  />
                  {partnerFormErrors.commissionRate && <span className="logistics-settings__error">{partnerFormErrors.commissionRate}</span>}
                </div>
                <div className="logistics-settings__modal-field">
                  <label>Max Distance (km) *</label>
                  <input
                    type="number"
                    min="1"
                    value={partnerForm.maxDistance}
                    onChange={(e) => handlePartnerFormChange('maxDistance', parseInt(e.target.value) || 0)}
                    className={`logistics-settings__input ${partnerFormErrors.maxDistance ? 'error' : ''}`}
                  />
                  {partnerFormErrors.maxDistance && <span className="logistics-settings__error">{partnerFormErrors.maxDistance}</span>}
                </div>
                <div className="logistics-settings__modal-field logistics-settings__modal-field--full">
                  <label>Service Areas *</label>
                  <div className="logistics-settings__service-areas">
                    {commonServiceAreas.map(area => (
                      <label key={area} className="logistics-settings__service-area-checkbox">
                        <input
                          type="checkbox"
                          checked={partnerForm.serviceAreas.includes(area)}
                          onChange={() => handleServiceAreaToggle(area)}
                        />
                        <span>{area}</span>
                      </label>
                    ))}
                  </div>
                  {partnerFormErrors.serviceAreas && <span className="logistics-settings__error">{partnerFormErrors.serviceAreas}</span>}
                </div>
                <div className="logistics-settings__modal-field logistics-settings__modal-field--full">
                  <label className="logistics-settings__checkbox-label">
                    <input
                      type="checkbox"
                      checked={partnerForm.isActive}
                      onChange={(e) => handlePartnerFormChange('isActive', e.target.checked)}
                      className="logistics-settings__toggle-input"
                    />
                    <span className="logistics-settings__toggle-slider"></span>
                    <span>Active (available for assignments)</span>
                  </label>
                </div>
              </div>
              <div className="logistics-settings__modal-actions">
                <button type="button" className="logistics-settings__btn logistics-settings__btn--secondary" onClick={() => { setShowPartnerModal(false); setEditingPartner(null); resetPartnerForm(); }}>
                  Cancel
                </button>
                <button type="submit" className="logistics-settings__btn logistics-settings__btn--primary">
                  <Save size={18} /> {editingPartner ? 'Update Partner' : 'Add Partner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default LogisticsSettings;