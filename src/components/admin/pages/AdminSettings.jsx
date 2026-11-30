import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Settings,
  Shield,
  Globe,
  Bell,
  Mail,
  Database,
  Users,
  CreditCard,
  Truck,
  Lock,
  Key,
  Palette,
  Layout,
  Zap,
  ShieldCheck,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Edit,
  Save,
  RotateCcw,
  TestTube,
  Server,
  HardDrive,
  Cloud,
  RefreshCw,
  Download,
  Upload,
  Trash2,
  Eye,
  Copy,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useLanguage } from '../../../context/LanguageContext';
import { validateRequired, validateEmail, validateNumber, validateUrl } from '../../../utils/validation';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import './AdminSettings.css';

function AdminSettings() {
  const { user } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [activeSection, setActiveSection] = useState('general');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [formData, setFormData] = useState({
    // General
    siteName: 'KisanSetu',
    siteDescription: 'India\'s Leading Agritech Marketplace',
    siteUrl: 'https://kisansetu.com',
    adminEmail: 'admin@kisansetu.com',
    supportEmail: 'support@kisansetu.com',
    defaultLanguage: 'en',
    timezone: 'Asia/Kolkata',
    currency: 'INR',
    maintenanceMode: false,
    maintenanceMessage: 'We are performing scheduled maintenance. Please check back soon.',

    // Security
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    lockoutDuration: 15,
    require2FA: false,
    passwordMinLength: 8,
    passwordRequireUppercase: true,
    passwordRequireNumbers: true,
    passwordRequireSymbols: false,
    apiRateLimit: 1000,

    // Notifications
    emailNotifications: true,
    pushNotifications: true,
    smsNotifications: false,
    orderNotifications: true,
    paymentNotifications: true,
    reviewNotifications: true,
    farmerRegistrationNotifications: true,
    lowStockNotifications: true,
    systemAlertNotifications: true,
    weeklyReports: true,
    monthlyReports: false,

    // Payments
    defaultPaymentGateway: 'razorpay',
    razorpayKeyId: 'rzp_test_****',
    razorpayKeySecret: '****',
    stripePublishableKey: 'pk_test_****',
    stripeSecretKey: 'sk_test_****',
    paytmMerchantId: '',
    paytmMerchantKey: '',
    upiEnabled: true,
    codEnabled: true,
    walletEnabled: true,
    bankTransferEnabled: true,
    commissionRate: 5,

    // Shipping
    freeShippingThreshold: 500,
    defaultShippingFee: 50,
    expressShippingFee: 150,
    codFee: 25,
    shippingZones: [
      { name: 'Local (Ahmedabad)', fee: 30, minDays: 1, maxDays: 2 },
      { name: 'Regional (Gujarat)', fee: 50, minDays: 2, maxDays: 4 },
      { name: 'National', fee: 100, minDays: 3, maxDays: 7 },
    ],

    // Appearance
    primaryColor: '#123d2b',
    secondaryColor: '#2d7d4e',
    accentColor: '#4ade80',
    logoUrl: '/logo.png',
    faviconUrl: '/favicon.ico',
    theme: 'light',
    compactMode: false,
    animationsEnabled: true,

    // Integrations
    googleAnalyticsId: 'G-XXXXXXXXXX',
    facebookPixelId: '',
    sentryDsn: '',
    slackWebhookUrl: '',
    webhookUrl: '',
    webhookEvents: ['order.created', 'order.updated', 'payment.completed', 'user.registered'],

    // Storage & Backup
    backupFrequency: 'daily',
    backupRetention: 30,
    backupStorage: 'local',
    awsAccessKey: '',
    awsSecretKey: '',
    awsBucket: '',
    awsRegion: 'ap-south-1',
    cdnUrl: '',
    imageOptimization: true,
    maxFileSize: 10,

    // Advanced
    debugMode: false,
    logLevel: 'info',
    cacheEnabled: true,
    cacheTtl: 3600,
    searchEngine: 'algolia',
    algoliaAppId: '',
    algoliaApiKey: '',
    algoliaIndex: 'kisansetu_products',
    elasticsearchUrl: '',
  });

  const sections = useMemo(() => [
    { id: 'general', label: 'General', icon: Settings, description: 'Site name, description, contact info, and basic settings' },
    { id: 'security', label: 'Security', icon: Shield, description: 'Authentication, sessions, passwords, and API security' },
    { id: 'notifications', label: 'Notifications', icon: Bell, description: 'Email, push, SMS, and system notification preferences' },
    { id: 'payments', label: 'Payments', icon: CreditCard, description: 'Payment gateways, methods, and commission settings' },
    { id: 'shipping', label: 'Shipping', icon: Truck, description: 'Shipping zones, fees, and delivery settings' },
    { id: 'appearance', label: 'Appearance', icon: Palette, description: 'Colors, logo, theme, and UI customization' },
    { id: 'integrations', label: 'Integrations', icon: Zap, description: 'Third-party services, analytics, and webhooks' },
    { id: 'storage', label: 'Storage & Backup', icon: Database, description: 'File storage, backups, CDN, and image optimization' },
    { id: 'advanced', label: 'Advanced', icon: Server, description: 'Debug, caching, search, and developer settings' },
  ], []);

  // Validation functions for each section
  const validateGeneral = () => {
    const errors = {};
    if (!validateRequired(formData.siteName)) errors.siteName = 'Site name is required';
    if (!validateRequired(formData.siteUrl)) errors.siteUrl = 'Site URL is required';
    else if (!validateUrl(formData.siteUrl)) errors.siteUrl = 'Invalid URL format';
    if (!validateRequired(formData.adminEmail)) errors.adminEmail = 'Admin email is required';
    else if (!validateEmail(formData.adminEmail)) errors.adminEmail = 'Invalid email format';
    if (!validateRequired(formData.supportEmail)) errors.supportEmail = 'Support email is required';
    else if (!validateEmail(formData.supportEmail)) errors.supportEmail = 'Invalid email format';
    return errors;
  };

  const validateSecurity = () => {
    const errors = {};
    const sessionTimeout = validateNumber(formData.sessionTimeout, { min: 5, max: 1440 });
    if (!sessionTimeout.valid) errors.sessionTimeout = sessionTimeout.error;
    const maxLoginAttempts = validateNumber(formData.maxLoginAttempts, { min: 3, max: 20 });
    if (!maxLoginAttempts.valid) errors.maxLoginAttempts = maxLoginAttempts.error;
    const lockoutDuration = validateNumber(formData.lockoutDuration, { min: 5, max: 120 });
    if (!lockoutDuration.valid) errors.lockoutDuration = lockoutDuration.error;
    const passwordMinLength = validateNumber(formData.passwordMinLength, { min: 6, max: 32 });
    if (!passwordMinLength.valid) errors.passwordMinLength = passwordMinLength.error;
    const apiRateLimit = validateNumber(formData.apiRateLimit, { min: 100, max: 10000 });
    if (!apiRateLimit.valid) errors.apiRateLimit = apiRateLimit.error;
    return errors;
  };

  const validatePayments = () => {
    const errors = {};
    const commissionRate = validateNumber(formData.commissionRate, { min: 0, max: 30 });
    if (!commissionRate.valid) errors.commissionRate = commissionRate.error;
    if (formData.razorpayKeyId && !validateRequired(formData.razorpayKeyId)) errors.razorpayKeyId = 'Razorpay Key ID is required';
    if (formData.stripePublishableKey && !validateRequired(formData.stripePublishableKey)) errors.stripePublishableKey = 'Stripe Publishable Key is required';
    if (formData.paytmMerchantId && !validateRequired(formData.paytmMerchantId)) errors.paytmMerchantId = 'Paytm Merchant ID is required';
    return errors;
  };

  const validateShipping = () => {
    const errors = {};
    const freeShippingThreshold = validateNumber(formData.freeShippingThreshold, { min: 0 });
    if (!freeShippingThreshold.valid) errors.freeShippingThreshold = freeShippingThreshold.error;
    const defaultShippingFee = validateNumber(formData.defaultShippingFee, { min: 0 });
    if (!defaultShippingFee.valid) errors.defaultShippingFee = defaultShippingFee.error;
    const expressShippingFee = validateNumber(formData.expressShippingFee, { min: 0 });
    if (!expressShippingFee.valid) errors.expressShippingFee = expressShippingFee.error;
    const codFee = validateNumber(formData.codFee, { min: 0 });
    if (!codFee.valid) errors.codFee = codFee.error;
    formData.shippingZones.forEach((zone, index) => {
      if (!validateRequired(zone.name)) errors[`shippingZones[${index}].name`] = `Zone ${index + 1} name is required`;
      const fee = validateNumber(zone.fee, { min: 0 });
      if (!fee.valid) errors[`shippingZones[${index}].fee`] = fee.error;
      const minDays = validateNumber(zone.minDays, { min: 1 });
      if (!minDays.valid) errors[`shippingZones[${index}].minDays`] = minDays.error;
      const maxDays = validateNumber(zone.maxDays, { min: 1 });
      if (!maxDays.valid) errors[`shippingZones[${index}].maxDays`] = maxDays.error;
    });
    return errors;
  };

  const validateAppearance = () => {
    const errors = {};
    if (formData.logoUrl && !validateUrl(formData.logoUrl)) errors.logoUrl = 'Invalid logo URL format';
    if (formData.faviconUrl && !validateUrl(formData.faviconUrl)) errors.faviconUrl = 'Invalid favicon URL format';
    return errors;
  };

  const validateIntegrations = () => {
    const errors = {};
    if (formData.slackWebhookUrl && !validateUrl(formData.slackWebhookUrl)) errors.slackWebhookUrl = 'Invalid Slack webhook URL';
    if (formData.webhookUrl && !validateUrl(formData.webhookUrl)) errors.webhookUrl = 'Invalid webhook URL';
    return errors;
  };

  const validateStorage = () => {
    const errors = {};
    const backupRetention = validateNumber(formData.backupRetention, { min: 1, max: 365 });
    if (!backupRetention.valid) errors.backupRetention = backupRetention.error;
    const maxFileSize = validateNumber(formData.maxFileSize, { min: 1, max: 100 });
    if (!maxFileSize.valid) errors.maxFileSize = maxFileSize.error;
    if (formData.cdnUrl && !validateUrl(formData.cdnUrl)) errors.cdnUrl = 'Invalid CDN URL';
    if (formData.backupStorage === 'aws') {
      if (!validateRequired(formData.awsAccessKey)) errors.awsAccessKey = 'AWS Access Key is required';
      if (!validateRequired(formData.awsSecretKey)) errors.awsSecretKey = 'AWS Secret Key is required';
      if (!validateRequired(formData.awsBucket)) errors.awsBucket = 'AWS Bucket name is required';
    }
    return errors;
  };

  const validateAdvanced = () => {
    const errors = {};
    const cacheTtl = validateNumber(formData.cacheTtl, { min: 60, max: 86400 });
    if (!cacheTtl.valid) errors.cacheTtl = cacheTtl.error;
    if (formData.searchEngine === 'algolia') {
      if (!validateRequired(formData.algoliaAppId)) errors.algoliaAppId = 'Algolia App ID is required';
      if (!validateRequired(formData.algoliaApiKey)) errors.algoliaApiKey = 'Algolia API Key is required';
      if (!validateRequired(formData.algoliaIndex)) errors.algoliaIndex = 'Algolia Index name is required';
    }
    if (formData.searchEngine === 'elasticsearch') {
      if (!validateRequired(formData.elasticsearchUrl)) errors.elasticsearchUrl = 'Elasticsearch URL is required';
      else if (!validateUrl(formData.elasticsearchUrl)) errors.elasticsearchUrl = 'Invalid Elasticsearch URL';
    }
    return errors;
  };

  const validateSection = (section) => {
    switch (section) {
      case 'general': return validateGeneral();
      case 'security': return validateSecurity();
      case 'payments': return validatePayments();
      case 'shipping': return validateShipping();
      case 'appearance': return validateAppearance();
      case 'integrations': return validateIntegrations();
      case 'storage': return validateStorage();
      case 'advanced': return validateAdvanced();
      default: return {};
    }
  };

  const handleChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    setSaved(false);
    // Clear error for this field when user types
    if (formErrors[key]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  const handleSave = async (section) => {
    // Validate before saving
    const errors = validateSection(section);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    setSaving(true);
    setSaved(false);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = (section) => {
    if (confirm(`Reset ${section} settings to defaults?`)) {
      // Reset logic would go here
      alert(`${section} settings reset to defaults`);
    }
  };

  const handleExportConfig = () => {
    const blob = new Blob([JSON.stringify(formData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kisansetu-config-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportConfig = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const config = JSON.parse(event.target.result);
        setFormData(prev => ({ ...prev, ...config }));
        alert('Configuration imported successfully!');
      } catch (err) {
        alert('Invalid configuration file');
      }
    };
    reader.readAsText(file);
  };

  const renderGeneral = () => (
    <div className="admin-settings__section">
      <div className="admin-settings__section-header">
        <h2>General Settings</h2>
        <p>Basic site information and configuration</p>
      </div>
      <ErrorMessage message={formErrors.general} type="error" dismissible onDismiss={() => setFormErrors(prev => { const n = {...prev}; delete n.general; return n; })} />

      <div className="admin-settings__card">
        <h3>Site Information</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="siteName">Site Name <span className="required">*</span></label>
            <input id="siteName" type="text" value={formData.siteName} onChange={(e) => handleChange('siteName', e.target.value)} aria-invalid={!!formErrors.siteName} aria-describedby={formErrors.siteName ? 'siteName-error' : undefined} />
            <ErrorMessage message={formErrors.siteName} idPrefix="siteName" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="siteUrl">Site URL <span className="required">*</span></label>
            <input id="siteUrl" type="url" value={formData.siteUrl} onChange={(e) => handleChange('siteUrl', e.target.value)} aria-invalid={!!formErrors.siteUrl} aria-describedby={formErrors.siteUrl ? 'siteUrl-error' : undefined} />
            <ErrorMessage message={formErrors.siteUrl} idPrefix="siteUrl" />
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--full">
            <label htmlFor="siteDescription">Site Description</label>
            <textarea id="siteDescription" value={formData.siteDescription} onChange={(e) => handleChange('siteDescription', e.target.value)} rows={3} />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Contact Information</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="adminEmail">Admin Email <span className="required">*</span></label>
            <input id="adminEmail" type="email" value={formData.adminEmail} onChange={(e) => handleChange('adminEmail', e.target.value)} aria-invalid={!!formErrors.adminEmail} aria-describedby={formErrors.adminEmail ? 'adminEmail-error' : undefined} />
            <ErrorMessage message={formErrors.adminEmail} idPrefix="adminEmail" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="supportEmail">Support Email <span className="required">*</span></label>
            <input id="supportEmail" type="email" value={formData.supportEmail} onChange={(e) => handleChange('supportEmail', e.target.value)} aria-invalid={!!formErrors.supportEmail} aria-describedby={formErrors.supportEmail ? 'supportEmail-error' : undefined} />
            <ErrorMessage message={formErrors.supportEmail} idPrefix="supportEmail" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Localization</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="defaultLanguage">Default Language</label>
            <select id="defaultLanguage" value={formData.defaultLanguage} onChange={(e) => handleChange('defaultLanguage', e.target.value)}>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="gu">Gujarati</option>
            </select>
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="timezone">Timezone</label>
            <select id="timezone" value={formData.timezone} onChange={(e) => handleChange('timezone', e.target.value)}>
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
              <option value="Asia/Dubai">Asia/Dubai</option>
            </select>
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="currency">Currency</label>
            <select id="currency" value={formData.currency} onChange={(e) => handleChange('currency', e.target.value)}>
              <option value="INR">Indian Rupee (₹)</option>
              <option value="USD">US Dollar ($)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Maintenance Mode</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.maintenanceMode} onChange={(e) => handleChange('maintenanceMode', e.target.checked)} />
              <span>Enable Maintenance Mode</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--full">
            <label htmlFor="maintenanceMessage">Maintenance Message</label>
            <textarea id="maintenanceMessage" value={formData.maintenanceMessage} onChange={(e) => handleChange('maintenanceMessage', e.target.value)} rows={3} disabled={!formData.maintenanceMode} />
          </div>
        </div>
      </div>

      <div className="admin-settings__actions">
        <button className="admin-settings__btn admin-settings__btn--secondary" onClick={() => handleReset('general')}>
          <RotateCcw size={16} /> Reset to Defaults
        </button>
        <button className="admin-settings__btn admin-settings__btn--primary" onClick={() => handleSave('general')} disabled={saving}>
          {saving ? <RefreshCw size={16} className="admin-settings__spinning" /> : <> <Save size={16} /> Save Changes </>}
          {saved && <CheckCircle size={16} className="admin-settings__saved-icon" />}
        </button>
      </div>
    </div>
  );

  const renderSecurity = () => (
    <div className="admin-settings__section">
      <div className="admin-settings__section-header">
        <h2>Security Settings</h2>
        <p>Authentication, session management, and access control</p>
      </div>
      <ErrorMessage message={formErrors.security} type="error" dismissible onDismiss={() => setFormErrors(prev => { const n = {...prev}; delete n.security; return n; })} />

      <div className="admin-settings__card">
        <h3>Session Management</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="sessionTimeout">Session Timeout (minutes)</label>
            <input id="sessionTimeout" type="number" min="5" max="1440" value={formData.sessionTimeout} onChange={(e) => handleChange('sessionTimeout', parseInt(e.target.value))} aria-invalid={!!formErrors.sessionTimeout} aria-describedby={formErrors.sessionTimeout ? 'sessionTimeout-error' : undefined} />
            <ErrorMessage message={formErrors.sessionTimeout} idPrefix="sessionTimeout" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="maxLoginAttempts">Max Login Attempts</label>
            <input id="maxLoginAttempts" type="number" min="3" max="20" value={formData.maxLoginAttempts} onChange={(e) => handleChange('maxLoginAttempts', parseInt(e.target.value))} aria-invalid={!!formErrors.maxLoginAttempts} aria-describedby={formErrors.maxLoginAttempts ? 'maxLoginAttempts-error' : undefined} />
            <ErrorMessage message={formErrors.maxLoginAttempts} idPrefix="maxLoginAttempts" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="lockoutDuration">Lockout Duration (minutes)</label>
            <input id="lockoutDuration" type="number" min="5" max="120" value={formData.lockoutDuration} onChange={(e) => handleChange('lockoutDuration', parseInt(e.target.value))} aria-invalid={!!formErrors.lockoutDuration} aria-describedby={formErrors.lockoutDuration ? 'lockoutDuration-error' : undefined} />
            <ErrorMessage message={formErrors.lockoutDuration} idPrefix="lockoutDuration" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Two-Factor Authentication</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group admin-settings__form-group--checkbox admin-settings__form-group--full">
            <label>
              <input type="checkbox" checked={formData.require2FA} onChange={(e) => handleChange('require2FA', e.target.checked)} />
              <span>Require 2FA for Admin Users</span>
            </label>
            <p className="admin-settings__help-text">When enabled, all admin users must set up 2FA on next login</p>
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Password Policy</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="passwordMinLength">Minimum Length</label>
            <input id="passwordMinLength" type="number" min="6" max="32" value={formData.passwordMinLength} onChange={(e) => handleChange('passwordMinLength', parseInt(e.target.value))} aria-invalid={!!formErrors.passwordMinLength} aria-describedby={formErrors.passwordMinLength ? 'passwordMinLength-error' : undefined} />
            <ErrorMessage message={formErrors.passwordMinLength} idPrefix="passwordMinLength" />
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.passwordRequireUppercase} onChange={(e) => handleChange('passwordRequireUppercase', e.target.checked)} />
              <span>Require Uppercase</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.passwordRequireNumbers} onChange={(e) => handleChange('passwordRequireNumbers', e.target.checked)} />
              <span>Require Numbers</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.passwordRequireSymbols} onChange={(e) => handleChange('passwordRequireSymbols', e.target.checked)} />
              <span>Require Symbols</span>
            </label>
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>API Security</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="apiRateLimit">Rate Limit (requests/minute)</label>
            <input id="apiRateLimit" type="number" min="100" max="10000" value={formData.apiRateLimit} onChange={(e) => handleChange('apiRateLimit', parseInt(e.target.value))} aria-invalid={!!formErrors.apiRateLimit} aria-describedby={formErrors.apiRateLimit ? 'apiRateLimit-error' : undefined} />
            <ErrorMessage message={formErrors.apiRateLimit} idPrefix="apiRateLimit" />
          </div>
        </div>
      </div>

      <div className="admin-settings__actions">
        <button className="admin-settings__btn admin-settings__btn--secondary" onClick={() => handleReset('security')}>
          <RotateCcw size={16} /> Reset to Defaults
        </button>
        <button className="admin-settings__btn admin-settings__btn--primary" onClick={() => handleSave('security')} disabled={saving}>
          {saving ? <RefreshCw size={16} className="admin-settings__spinning" /> : <> <Save size={16} /> Save Changes </>}
          {saved && <CheckCircle size={16} className="admin-settings__saved-icon" />}
        </button>
      </div>
    </div>
  );

  const renderNotifications = () => (
    <div className="admin-settings__section">
      <div className="admin-settings__section-header">
        <h2>Notification Preferences</h2>
        <p>Configure how and when you receive notifications</p>
      </div>
      <ErrorMessage message={formErrors.notifications} type="error" dismissible onDismiss={() => setFormErrors(prev => { const n = {...prev}; delete n.notifications; return n; })} />

      <div className="admin-settings__card">
        <h3>Delivery Channels</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group admin-settings__form-group--checkbox admin-settings__form-group--full">
            <label>
              <input type="checkbox" checked={formData.emailNotifications} onChange={(e) => handleChange('emailNotifications', e.target.checked)} />
              <span>Email Notifications</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox admin-settings__form-group--full">
            <label>
              <input type="checkbox" checked={formData.pushNotifications} onChange={(e) => handleChange('pushNotifications', e.target.checked)} />
              <span>Push Notifications</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox admin-settings__form-group--full">
            <label>
              <input type="checkbox" checked={formData.smsNotifications} onChange={(e) => handleChange('smsNotifications', e.target.checked)} />
              <span>SMS Notifications</span>
            </label>
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Event Notifications</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.orderNotifications} onChange={(e) => handleChange('orderNotifications', e.target.checked)} />
              <span>New Orders</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.paymentNotifications} onChange={(e) => handleChange('paymentNotifications', e.target.checked)} />
              <span>Payment Events</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.reviewNotifications} onChange={(e) => handleChange('reviewNotifications', e.target.checked)} />
              <span>Reviews & Ratings</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.farmerRegistrationNotifications} onChange={(e) => handleChange('farmerRegistrationNotifications', e.target.checked)} />
              <span>Farmer Registrations</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.lowStockNotifications} onChange={(e) => handleChange('lowStockNotifications', e.target.checked)} />
              <span>Low Stock Alerts</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.systemAlertNotifications} onChange={(e) => handleChange('systemAlertNotifications', e.target.checked)} />
              <span>System Alerts</span>
            </label>
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Reports</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group admin-settings__form-group--checkbox admin-settings__form-group--full">
            <label>
              <input type="checkbox" checked={formData.weeklyReports} onChange={(e) => handleChange('weeklyReports', e.target.checked)} />
              <span>Weekly Summary Reports</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox admin-settings__form-group--full">
            <label>
              <input type="checkbox" checked={formData.monthlyReports} onChange={(e) => handleChange('monthlyReports', e.target.checked)} />
              <span>Monthly Analytics Reports</span>
            </label>
          </div>
        </div>
      </div>

      <div className="admin-settings__actions">
        <button className="admin-settings__btn admin-settings__btn--secondary" onClick={() => handleReset('notifications')}>
          <RotateCcw size={16} /> Reset to Defaults
        </button>
        <button className="admin-settings__btn admin-settings__btn--primary" onClick={() => handleSave('notifications')} disabled={saving}>
          {saving ? <RefreshCw size={16} className="admin-settings__spinning" /> : <> <Save size={16} /> Save Changes </>}
          {saved && <CheckCircle size={16} className="admin-settings__saved-icon" />}
        </button>
      </div>
    </div>
  );

  const renderPayments = () => (
    <div className="admin-settings__section">
      <div className="admin-settings__section-header">
        <h2>Payment Settings</h2>
        <p>Configure payment gateways, methods, and commission</p>
      </div>
      <ErrorMessage message={formErrors.payments} type="error" dismissible onDismiss={() => setFormErrors(prev => { const n = {...prev}; delete n.payments; return n; })} />

      <div className="admin-settings__card">
        <h3>Default Gateway</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="defaultPaymentGateway">Default Payment Gateway</label>
            <select id="defaultPaymentGateway" value={formData.defaultPaymentGateway} onChange={(e) => handleChange('defaultPaymentGateway', e.target.value)}>
              <option value="razorpay">Razorpay</option>
              <option value="stripe">Stripe</option>
              <option value="paytm">Paytm</option>
            </select>
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="commissionRate">Platform Commission (%) <span className="required">*</span></label>
            <input id="commissionRate" type="number" min="0" max="30" step="0.5" value={formData.commissionRate} onChange={(e) => handleChange('commissionRate', parseFloat(e.target.value))} aria-invalid={!!formErrors.commissionRate} aria-describedby={formErrors.commissionRate ? 'commissionRate-error' : undefined} />
            <ErrorMessage message={formErrors.commissionRate} idPrefix="commissionRate" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Razorpay Configuration</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="razorpayKeyId">Key ID</label>
            <input id="razorpayKeyId" type="text" value={formData.razorpayKeyId} onChange={(e) => handleChange('razorpayKeyId', e.target.value)} placeholder="rzp_test_****" aria-invalid={!!formErrors.razorpayKeyId} aria-describedby={formErrors.razorpayKeyId ? 'razorpayKeyId-error' : undefined} />
            <ErrorMessage message={formErrors.razorpayKeyId} idPrefix="razorpayKeyId" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="razorpayKeySecret">Key Secret</label>
            <input id="razorpayKeySecret" type="password" value={formData.razorpayKeySecret} onChange={(e) => handleChange('razorpayKeySecret', e.target.value)} placeholder="****" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Stripe Configuration</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="stripePublishableKey">Publishable Key</label>
            <input id="stripePublishableKey" type="text" value={formData.stripePublishableKey} onChange={(e) => handleChange('stripePublishableKey', e.target.value)} placeholder="pk_test_****" aria-invalid={!!formErrors.stripePublishableKey} aria-describedby={formErrors.stripePublishableKey ? 'stripePublishableKey-error' : undefined} />
            <ErrorMessage message={formErrors.stripePublishableKey} idPrefix="stripePublishableKey" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="stripeSecretKey">Secret Key</label>
            <input id="stripeSecretKey" type="password" value={formData.stripeSecretKey} onChange={(e) => handleChange('stripeSecretKey', e.target.value)} placeholder="sk_test_****" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Paytm Configuration</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="paytmMerchantId">Merchant ID</label>
            <input id="paytmMerchantId" type="text" value={formData.paytmMerchantId} onChange={(e) => handleChange('paytmMerchantId', e.target.value)} aria-invalid={!!formErrors.paytmMerchantId} aria-describedby={formErrors.paytmMerchantId ? 'paytmMerchantId-error' : undefined} />
            <ErrorMessage message={formErrors.paytmMerchantId} idPrefix="paytmMerchantId" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="paytmMerchantKey">Merchant Key</label>
            <input id="paytmMerchantKey" type="password" value={formData.paytmMerchantKey} onChange={(e) => handleChange('paytmMerchantKey', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Payment Methods</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.upiEnabled} onChange={(e) => handleChange('upiEnabled', e.target.checked)} />
              <span>UPI Payments</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.codEnabled} onChange={(e) => handleChange('codEnabled', e.target.checked)} />
              <span>Cash on Delivery</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.walletEnabled} onChange={(e) => handleChange('walletEnabled', e.target.checked)} />
              <span>Wallet Payments</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.bankTransferEnabled} onChange={(e) => handleChange('bankTransferEnabled', e.target.checked)} />
              <span>Bank Transfer</span>
            </label>
          </div>
        </div>
      </div>

      <div className="admin-settings__actions">
        <button className="admin-settings__btn admin-settings__btn--secondary" onClick={() => handleReset('payments')}>
          <RotateCcw size={16} /> Reset to Defaults
        </button>
        <button className="admin-settings__btn admin-settings__btn--primary" onClick={() => handleSave('payments')} disabled={saving}>
          {saving ? <RefreshCw size={16} className="admin-settings__spinning" /> : <> <Save size={16} /> Save Changes </>}
          {saved && <CheckCircle size={16} className="admin-settings__saved-icon" />}
        </button>
      </div>
    </div>
  );

  const renderShipping = () => (
    <div className="admin-settings__section">
      <div className="admin-settings__section-header">
        <h2>Shipping Settings</h2>
        <p>Configure shipping zones, fees, and delivery options</p>
      </div>
      <ErrorMessage message={formErrors.shipping} type="error" dismissible onDismiss={() => setFormErrors(prev => { const n = {...prev}; delete n.shipping; return n; })} />

      <div className="admin-settings__card">
        <h3>Shipping Fees</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="freeShippingThreshold">Free Shipping Threshold (₹) <span className="required">*</span></label>
            <input id="freeShippingThreshold" type="number" min="0" value={formData.freeShippingThreshold} onChange={(e) => handleChange('freeShippingThreshold', parseInt(e.target.value))} aria-invalid={!!formErrors.freeShippingThreshold} aria-describedby={formErrors.freeShippingThreshold ? 'freeShippingThreshold-error' : undefined} />
            <ErrorMessage message={formErrors.freeShippingThreshold} idPrefix="freeShippingThreshold" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="defaultShippingFee">Default Shipping Fee (₹) <span className="required">*</span></label>
            <input id="defaultShippingFee" type="number" min="0" value={formData.defaultShippingFee} onChange={(e) => handleChange('defaultShippingFee', parseInt(e.target.value))} aria-invalid={!!formErrors.defaultShippingFee} aria-describedby={formErrors.defaultShippingFee ? 'defaultShippingFee-error' : undefined} />
            <ErrorMessage message={formErrors.defaultShippingFee} idPrefix="defaultShippingFee" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="expressShippingFee">Express Shipping Fee (₹) <span className="required">*</span></label>
            <input id="expressShippingFee" type="number" min="0" value={formData.expressShippingFee} onChange={(e) => handleChange('expressShippingFee', parseInt(e.target.value))} aria-invalid={!!formErrors.expressShippingFee} aria-describedby={formErrors.expressShippingFee ? 'expressShippingFee-error' : undefined} />
            <ErrorMessage message={formErrors.expressShippingFee} idPrefix="expressShippingFee" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="codFee">COD Fee (₹) <span className="required">*</span></label>
            <input id="codFee" type="number" min="0" value={formData.codFee} onChange={(e) => handleChange('codFee', parseInt(e.target.value))} aria-invalid={!!formErrors.codFee} aria-describedby={formErrors.codFee ? 'codFee-error' : undefined} />
            <ErrorMessage message={formErrors.codFee} idPrefix="codFee" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Shipping Zones</h3>
        <div className="admin-settings__zones">
          {formData.shippingZones.map((zone, index) => (
            <div key={index} className="admin-settings__zone-card">
              <div className="admin-settings__zone-header">
                <h4>Zone {index + 1}</h4>
                {formData.shippingZones.length > 1 && (
                  <button className="admin-settings__zone-remove" onClick={() => {
                    const zones = [...formData.shippingZones];
                    zones.splice(index, 1);
                    handleChange('shippingZones', zones);
                  }}>
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              <div className="admin-settings__form-grid">
                <div className="admin-settings__form-group">
                  <label>Zone Name <span className="required">*</span></label>
                  <input type="text" value={zone.name} onChange={(e) => {
                    const zones = [...formData.shippingZones];
                    zones[index] = { ...zones[index], name: e.target.value };
                    handleChange('shippingZones', zones);
                  }} aria-invalid={!!formErrors[`shippingZones[${index}].name`]} aria-describedby={formErrors[`shippingZones[${index}].name`] ? `shippingZones[${index}].name-error` : undefined} />
                  <ErrorMessage message={formErrors[`shippingZones[${index}].name`]} idPrefix={`shippingZones[${index}].name`} />
                </div>
                <div className="admin-settings__form-group">
                  <label>Fee (₹) <span className="required">*</span></label>
                  <input type="number" min="0" value={zone.fee} onChange={(e) => {
                    const zones = [...formData.shippingZones];
                    zones[index] = { ...zones[index], fee: parseInt(e.target.value) };
                    handleChange('shippingZones', zones);
                  }} aria-invalid={!!formErrors[`shippingZones[${index}].fee`]} aria-describedby={formErrors[`shippingZones[${index}].fee`] ? `shippingZones[${index}].fee-error` : undefined} />
                  <ErrorMessage message={formErrors[`shippingZones[${index}].fee`]} idPrefix={`shippingZones[${index}].fee`} />
                </div>
                <div className="admin-settings__form-group">
                  <label>Min Days <span className="required">*</span></label>
                  <input type="number" min="1" value={zone.minDays} onChange={(e) => {
                    const zones = [...formData.shippingZones];
                    zones[index] = { ...zones[index], minDays: parseInt(e.target.value) };
                    handleChange('shippingZones', zones);
                  }} aria-invalid={!!formErrors[`shippingZones[${index}].minDays`]} aria-describedby={formErrors[`shippingZones[${index}].minDays`] ? `shippingZones[${index}].minDays-error` : undefined} />
                  <ErrorMessage message={formErrors[`shippingZones[${index}].minDays`]} idPrefix={`shippingZones[${index}].minDays`} />
                </div>
                <div className="admin-settings__form-group">
                  <label>Max Days <span className="required">*</span></label>
                  <input type="number" min="1" value={zone.maxDays} onChange={(e) => {
                    const zones = [...formData.shippingZones];
                    zones[index] = { ...zones[index], maxDays: parseInt(e.target.value) };
                    handleChange('shippingZones', zones);
                  }} aria-invalid={!!formErrors[`shippingZones[${index}].maxDays`]} aria-describedby={formErrors[`shippingZones[${index}].maxDays`] ? `shippingZones[${index}].maxDays-error` : undefined} />
                  <ErrorMessage message={formErrors[`shippingZones[${index}].maxDays`]} idPrefix={`shippingZones[${index}].maxDays`} />
                </div>
              </div>
            </div>
          ))}
          <button className="admin-settings__btn admin-settings__btn--secondary admin-settings__add-zone" onClick={() => {
            handleChange('shippingZones', [...formData.shippingZones, { name: '', fee: 0, minDays: 1, maxDays: 3 }]);
          }}>
            <Plus size={16} /> Add Shipping Zone
          </button>
        </div>
      </div>

      <div className="admin-settings__actions">
        <button className="admin-settings__btn admin-settings__btn--secondary" onClick={() => handleReset('shipping')}>
          <RotateCcw size={16} /> Reset to Defaults
        </button>
        <button className="admin-settings__btn admin-settings__btn--primary" onClick={() => handleSave('shipping')} disabled={saving}>
          {saving ? <RefreshCw size={16} className="admin-settings__spinning" /> : <> <Save size={16} /> Save Changes </>}
          {saved && <CheckCircle size={16} className="admin-settings__saved-icon" />}
        </button>
      </div>
    </div>
  );

  const renderAppearance = () => (
    <div className="admin-settings__section">
      <div className="admin-settings__section-header">
        <h2>Appearance Settings</h2>
        <p>Customize colors, logo, theme, and UI preferences</p>
      </div>
      <ErrorMessage message={formErrors.appearance} type="error" dismissible onDismiss={() => setFormErrors(prev => { const n = {...prev}; delete n.appearance; return n; })} />

      <div className="admin-settings__card">
        <h3>Brand Colors</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="primaryColor">Primary Color <span className="required">*</span></label>
            <div className="admin-settings__color-input">
              <input id="primaryColor" type="color" value={formData.primaryColor} onChange={(e) => handleChange('primaryColor', e.target.value)} aria-invalid={!!formErrors.primaryColor} aria-describedby={formErrors.primaryColor ? 'primaryColor-error' : undefined} />
              <input type="text" value={formData.primaryColor} onChange={(e) => handleChange('primaryColor', e.target.value)} style={{ flex: 1 }} />
            </div>
            <ErrorMessage message={formErrors.primaryColor} idPrefix="primaryColor" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="secondaryColor">Secondary Color <span className="required">*</span></label>
            <div className="admin-settings__color-input">
              <input id="secondaryColor" type="color" value={formData.secondaryColor} onChange={(e) => handleChange('secondaryColor', e.target.value)} aria-invalid={!!formErrors.secondaryColor} aria-describedby={formErrors.secondaryColor ? 'secondaryColor-error' : undefined} />
              <input type="text" value={formData.secondaryColor} onChange={(e) => handleChange('secondaryColor', e.target.value)} style={{ flex: 1 }} />
            </div>
            <ErrorMessage message={formErrors.secondaryColor} idPrefix="secondaryColor" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="accentColor">Accent Color <span className="required">*</span></label>
            <div className="admin-settings__color-input">
              <input id="accentColor" type="color" value={formData.accentColor} onChange={(e) => handleChange('accentColor', e.target.value)} aria-invalid={!!formErrors.accentColor} aria-describedby={formErrors.accentColor ? 'accentColor-error' : undefined} />
              <input type="text" value={formData.accentColor} onChange={(e) => handleChange('accentColor', e.target.value)} style={{ flex: 1 }} />
            </div>
            <ErrorMessage message={formErrors.accentColor} idPrefix="accentColor" />
          </div>
        </div>
        <div className="admin-settings__color-preview">
          <div className="admin-settings__preview-item" style={{ background: formData.primaryColor }}><span>Primary</span></div>
          <div className="admin-settings__preview-item" style={{ background: formData.secondaryColor }}><span>Secondary</span></div>
          <div className="admin-settings__preview-item" style={{ background: formData.accentColor }}><span>Accent</span></div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Brand Assets</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="logoUrl">Logo URL</label>
            <input id="logoUrl" type="url" value={formData.logoUrl} onChange={(e) => handleChange('logoUrl', e.target.value)} placeholder="/logo.png" aria-invalid={!!formErrors.logoUrl} aria-describedby={formErrors.logoUrl ? 'logoUrl-error' : undefined} />
            <ErrorMessage message={formErrors.logoUrl} idPrefix="logoUrl" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="faviconUrl">Favicon URL</label>
            <input id="faviconUrl" type="url" value={formData.faviconUrl} onChange={(e) => handleChange('faviconUrl', e.target.value)} placeholder="/favicon.ico" aria-invalid={!!formErrors.faviconUrl} aria-describedby={formErrors.faviconUrl ? 'faviconUrl-error' : undefined} />
            <ErrorMessage message={formErrors.faviconUrl} idPrefix="faviconUrl" />
          </div>
        </div>
        <div className="admin-settings__logo-preview">
          <img src={formData.logoUrl} alt="Logo Preview" onError={(e) => e.target.style.display = 'none'} />
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Theme & UI</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="theme">Default Theme</label>
            <select id="theme" value={formData.theme} onChange={(e) => handleChange('theme', e.target.value)} aria-invalid={!!formErrors.theme} aria-describedby={formErrors.theme ? 'theme-error' : undefined}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System Preference</option>
            </select>
            <ErrorMessage message={formErrors.theme} idPrefix="theme" />
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.compactMode} onChange={(e) => handleChange('compactMode', e.target.checked)} />
              <span>Compact Mode</span>
            </label>
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.animationsEnabled} onChange={(e) => handleChange('animationsEnabled', e.target.checked)} />
              <span>Enable Animations</span>
            </label>
          </div>
        </div>
      </div>

      <div className="admin-settings__actions">
        <button className="admin-settings__btn admin-settings__btn--secondary" onClick={() => handleReset('appearance')}>
          <RotateCcw size={16} /> Reset to Defaults
        </button>
        <button className="admin-settings__btn admin-settings__btn--primary" onClick={() => handleSave('appearance')} disabled={saving}>
          {saving ? <RefreshCw size={16} className="admin-settings__spinning" /> : <> <Save size={16} /> Save Changes </>}
          {saved && <CheckCircle size={16} className="admin-settings__saved-icon" />}
        </button>
      </div>
    </div>
  );

  const renderIntegrations = () => (
    <div className="admin-settings__section">
      <div className="admin-settings__section-header">
        <h2>Integrations</h2>
        <p>Third-party services, analytics, and webhooks</p>
      </div>
      <ErrorMessage message={formErrors.integrations} type="error" dismissible onDismiss={() => setFormErrors(prev => { const n = {...prev}; delete n.integrations; return n; })} />

      <div className="admin-settings__card">
        <h3>Analytics</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="googleAnalyticsId">Google Analytics (GA4) Measurement ID</label>
            <input id="googleAnalyticsId" type="text" value={formData.googleAnalyticsId} onChange={(e) => handleChange('googleAnalyticsId', e.target.value)} placeholder="G-XXXXXXXXXX" aria-invalid={!!formErrors.googleAnalyticsId} aria-describedby={formErrors.googleAnalyticsId ? 'googleAnalyticsId-error' : undefined} />
            <ErrorMessage message={formErrors.googleAnalyticsId} idPrefix="googleAnalyticsId" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="facebookPixelId">Facebook Pixel ID</label>
            <input id="facebookPixelId" type="text" value={formData.facebookPixelId} onChange={(e) => handleChange('facebookPixelId', e.target.value)} placeholder="1234567890" aria-invalid={!!formErrors.facebookPixelId} aria-describedby={formErrors.facebookPixelId ? 'facebookPixelId-error' : undefined} />
            <ErrorMessage message={formErrors.facebookPixelId} idPrefix="facebookPixelId" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Error Tracking</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="sentryDsn">Sentry DSN</label>
            <input id="sentryDsn" type="text" value={formData.sentryDsn} onChange={(e) => handleChange('sentryDsn', e.target.value)} placeholder="https://****@sentry.io/****" aria-invalid={!!formErrors.sentryDsn} aria-describedby={formErrors.sentryDsn ? 'sentryDsn-error' : undefined} />
            <ErrorMessage message={formErrors.sentryDsn} idPrefix="sentryDsn" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Slack Integration</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="slackWebhookUrl">Slack Webhook URL</label>
            <input id="slackWebhookUrl" type="url" value={formData.slackWebhookUrl} onChange={(e) => handleChange('slackWebhookUrl', e.target.value)} placeholder="https://hooks.slack.com/services/****" aria-invalid={!!formErrors.slackWebhookUrl} aria-describedby={formErrors.slackWebhookUrl ? 'slackWebhookUrl-error' : undefined} />
            <ErrorMessage message={formErrors.slackWebhookUrl} idPrefix="slackWebhookUrl" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Webhooks</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="webhookUrl">Webhook URL <span className="required">*</span></label>
            <input id="webhookUrl" type="url" value={formData.webhookUrl} onChange={(e) => handleChange('webhookUrl', e.target.value)} placeholder="https://your-domain.com/webhook" aria-invalid={!!formErrors.webhookUrl} aria-describedby={formErrors.webhookUrl ? 'webhookUrl-error' : undefined} />
            <ErrorMessage message={formErrors.webhookUrl} idPrefix="webhookUrl" />
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--full">
            <label>Webhook Events</label>
            <div className="admin-settings__webhook-events">
              {['order.created', 'order.updated', 'order.cancelled', 'payment.completed', 'payment.failed', 'payment.refunded', 'user.registered', 'farmer.registered', 'product.created', 'product.updated', 'review.created', 'inventory.low'].map(event => (
                <label key={event} className="admin-settings__webhook-event">
                  <input
                    type="checkbox"
                    checked={formData.webhookEvents.includes(event)}
                    onChange={(e) => {
                      const events = [...formData.webhookEvents];
                      if (e.target.checked) events.push(event);
                      else events.splice(events.indexOf(event), 1);
                      handleChange('webhookEvents', events);
                    }}
                  />
                  <span>{event}</span>
                </label>
              ))}
            </div>
            <ErrorMessage message={formErrors.webhookEvents} idPrefix="webhookEvents" />
          </div>
        </div>
      </div>

      <div className="admin-settings__actions">
        <button className="admin-settings__btn admin-settings__btn--secondary" onClick={() => handleReset('integrations')}>
          <RotateCcw size={16} /> Reset to Defaults
        </button>
        <button className="admin-settings__btn admin-settings__btn--primary" onClick={() => handleSave('integrations')} disabled={saving}>
          {saving ? <RefreshCw size={16} className="admin-settings__spinning" /> : <> <Save size={16} /> Save Changes </>}
          {saved && <CheckCircle size={16} className="admin-settings__saved-icon" />}
        </button>
      </div>
    </div>
  );

  const renderStorage = () => (
    <div className="admin-settings__section">
      <div className="admin-settings__section-header">
        <h2>Storage & Backup</h2>
        <p>File storage, backups, CDN, and image optimization</p>
      </div>
      <ErrorMessage message={formErrors.storage} type="error" dismissible onDismiss={() => setFormErrors(prev => { const n = {...prev}; delete n.storage; return n; })} />

      <div className="admin-settings__card">
        <h3>Backup Configuration</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="backupFrequency">Backup Frequency <span className="required">*</span></label>
            <select id="backupFrequency" value={formData.backupFrequency} onChange={(e) => handleChange('backupFrequency', e.target.value)} aria-invalid={!!formErrors.backupFrequency} aria-describedby={formErrors.backupFrequency ? 'backupFrequency-error' : undefined}>
              <option value="hourly">Hourly</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
            <ErrorMessage message={formErrors.backupFrequency} idPrefix="backupFrequency" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="backupRetention">Retention Period (days) <span className="required">*</span></label>
            <input id="backupRetention" type="number" min="1" max="365" value={formData.backupRetention} onChange={(e) => handleChange('backupRetention', parseInt(e.target.value))} aria-invalid={!!formErrors.backupRetention} aria-describedby={formErrors.backupRetention ? 'backupRetention-error' : undefined} />
            <ErrorMessage message={formErrors.backupRetention} idPrefix="backupRetention" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="backupStorage">Storage Provider <span className="required">*</span></label>
            <select id="backupStorage" value={formData.backupStorage} onChange={(e) => handleChange('backupStorage', e.target.value)} aria-invalid={!!formErrors.backupStorage} aria-describedby={formErrors.backupStorage ? 'backupStorage-error' : undefined}>
              <option value="local">Local Server</option>
              <option value="aws">AWS S3</option>
              <option value="gcp">Google Cloud Storage</option>
              <option value="azure">Azure Blob Storage</option>
            </select>
            <ErrorMessage message={formErrors.backupStorage} idPrefix="backupStorage" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card" style={{ display: formData.backupStorage === 'aws' ? 'block' : 'none' }}>
        <h3>AWS S3 Configuration</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="awsAccessKey">Access Key ID <span className="required">*</span></label>
            <input id="awsAccessKey" type="text" value={formData.awsAccessKey} onChange={(e) => handleChange('awsAccessKey', e.target.value)} aria-invalid={!!formErrors.awsAccessKey} aria-describedby={formErrors.awsAccessKey ? 'awsAccessKey-error' : undefined} />
            <ErrorMessage message={formErrors.awsAccessKey} idPrefix="awsAccessKey" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="awsSecretKey">Secret Access Key <span className="required">*</span></label>
            <input id="awsSecretKey" type="password" value={formData.awsSecretKey} onChange={(e) => handleChange('awsSecretKey', e.target.value)} aria-invalid={!!formErrors.awsSecretKey} aria-describedby={formErrors.awsSecretKey ? 'awsSecretKey-error' : undefined} />
            <ErrorMessage message={formErrors.awsSecretKey} idPrefix="awsSecretKey" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="awsBucket">Bucket Name <span className="required">*</span></label>
            <input id="awsBucket" type="text" value={formData.awsBucket} onChange={(e) => handleChange('awsBucket', e.target.value)} aria-invalid={!!formErrors.awsBucket} aria-describedby={formErrors.awsBucket ? 'awsBucket-error' : undefined} />
            <ErrorMessage message={formErrors.awsBucket} idPrefix="awsBucket" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="awsRegion">Region <span className="required">*</span></label>
            <select id="awsRegion" value={formData.awsRegion} onChange={(e) => handleChange('awsRegion', e.target.value)} aria-invalid={!!formErrors.awsRegion} aria-describedby={formErrors.awsRegion ? 'awsRegion-error' : undefined}>
              <option value="ap-south-1">Asia Pacific (Mumbai)</option>
              <option value="us-east-1">US East (N. Virginia)</option>
              <option value="eu-west-1">EU (Ireland)</option>
            </select>
            <ErrorMessage message={formErrors.awsRegion} idPrefix="awsRegion" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>CDN & Image Optimization</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="cdnUrl">CDN URL</label>
            <input id="cdnUrl" type="url" value={formData.cdnUrl} onChange={(e) => handleChange('cdnUrl', e.target.value)} placeholder="https://cdn.example.com" aria-invalid={!!formErrors.cdnUrl} aria-describedby={formErrors.cdnUrl ? 'cdnUrl-error' : undefined} />
            <ErrorMessage message={formErrors.cdnUrl} idPrefix="cdnUrl" />
          </div>
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.imageOptimization} onChange={(e) => handleChange('imageOptimization', e.target.checked)} />
              <span>Enable Image Optimization</span>
            </label>
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="maxFileSize">Max File Size (MB) <span className="required">*</span></label>
            <input id="maxFileSize" type="number" min="1" max="100" value={formData.maxFileSize} onChange={(e) => handleChange('maxFileSize', parseInt(e.target.value))} aria-invalid={!!formErrors.maxFileSize} aria-describedby={formErrors.maxFileSize ? 'maxFileSize-error' : undefined} />
            <ErrorMessage message={formErrors.maxFileSize} idPrefix="maxFileSize" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Actions</h3>
        <div className="admin-settings__action-buttons">
          <button className="admin-settings__btn admin-settings__btn--secondary" onClick={() => alert('Manual backup initiated')}>
            <Database size={16} /> Create Backup Now
          </button>
          <button className="admin-settings__btn admin-settings__btn--secondary" onClick={handleExportConfig}>
            <Download size={16} /> Export Configuration
          </button>
          <label className="admin-settings__btn admin-settings__btn--secondary">
            <Upload size={16} /> Import Configuration
            <input type="file" accept=".json" onChange={handleImportConfig} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      <div className="admin-settings__actions">
        <button className="admin-settings__btn admin-settings__btn--secondary" onClick={() => handleReset('storage')}>
          <RotateCcw size={16} /> Reset to Defaults
        </button>
        <button className="admin-settings__btn admin-settings__btn--primary" onClick={() => handleSave('storage')} disabled={saving}>
          {saving ? <RefreshCw size={16} className="admin-settings__spinning" /> : <> <Save size={16} /> Save Changes </>}
          {saved && <CheckCircle size={16} className="admin-settings__saved-icon" />}
        </button>
      </div>
    </div>
  );

  const renderAdvanced = () => (
    <div className="admin-settings__section">
      <div className="admin-settings__section-header">
        <h2>Advanced Settings</h2>
        <p>Debug, caching, search, and developer settings</p>
      </div>
      <ErrorMessage message={formErrors.advanced} type="error" dismissible onDismiss={() => setFormErrors(prev => { const n = {...prev}; delete n.advanced; return n; })} />

      <div className="admin-settings__card">
        <h3>Debug & Logging</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.debugMode} onChange={(e) => handleChange('debugMode', e.target.checked)} />
              <span>Debug Mode</span>
            </label>
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="logLevel">Log Level <span className="required">*</span></label>
            <select id="logLevel" value={formData.logLevel} onChange={(e) => handleChange('logLevel', e.target.value)} aria-invalid={!!formErrors.logLevel} aria-describedby={formErrors.logLevel ? 'logLevel-error' : undefined}>
              <option value="debug">Debug</option>
              <option value="info">Info</option>
              <option value="warn">Warn</option>
              <option value="error">Error</option>
            </select>
            <ErrorMessage message={formErrors.logLevel} idPrefix="logLevel" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Caching</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group admin-settings__form-group--checkbox">
            <label>
              <input type="checkbox" checked={formData.cacheEnabled} onChange={(e) => handleChange('cacheEnabled', e.target.checked)} />
              <span>Enable Caching</span>
            </label>
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="cacheTtl">Cache TTL (seconds) <span className="required">*</span></label>
            <input id="cacheTtl" type="number" min="60" max="86400" value={formData.cacheTtl} onChange={(e) => handleChange('cacheTtl', parseInt(e.target.value))} aria-invalid={!!formErrors.cacheTtl} aria-describedby={formErrors.cacheTtl ? 'cacheTtl-error' : undefined} />
            <ErrorMessage message={formErrors.cacheTtl} idPrefix="cacheTtl" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card">
        <h3>Search Engine</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="searchEngine">Search Engine <span className="required">*</span></label>
            <select id="searchEngine" value={formData.searchEngine} onChange={(e) => handleChange('searchEngine', e.target.value)} aria-invalid={!!formErrors.searchEngine} aria-describedby={formErrors.searchEngine ? 'searchEngine-error' : undefined}>
              <option value="algolia">Algolia</option>
              <option value="elasticsearch">Elasticsearch</option>
              <option value="meilisearch">Meilisearch</option>
              <option value="database">Database Full-text</option>
            </select>
            <ErrorMessage message={formErrors.searchEngine} idPrefix="searchEngine" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card" style={{ display: formData.searchEngine === 'algolia' ? 'block' : 'none' }}>
        <h3>Algolia Configuration</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group">
            <label htmlFor="algoliaAppId">Application ID <span className="required">*</span></label>
            <input id="algoliaAppId" type="text" value={formData.algoliaAppId} onChange={(e) => handleChange('algoliaAppId', e.target.value)} aria-invalid={!!formErrors.algoliaAppId} aria-describedby={formErrors.algoliaAppId ? 'algoliaAppId-error' : undefined} />
            <ErrorMessage message={formErrors.algoliaAppId} idPrefix="algoliaAppId" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="algoliaApiKey">Search API Key <span className="required">*</span></label>
            <input id="algoliaApiKey" type="password" value={formData.algoliaApiKey} onChange={(e) => handleChange('algoliaApiKey', e.target.value)} aria-invalid={!!formErrors.algoliaApiKey} aria-describedby={formErrors.algoliaApiKey ? 'algoliaApiKey-error' : undefined} />
            <ErrorMessage message={formErrors.algoliaApiKey} idPrefix="algoliaApiKey" />
          </div>
          <div className="admin-settings__form-group">
            <label htmlFor="algoliaIndex">Index Name <span className="required">*</span></label>
            <input id="algoliaIndex" type="text" value={formData.algoliaIndex} onChange={(e) => handleChange('algoliaIndex', e.target.value)} aria-invalid={!!formErrors.algoliaIndex} aria-describedby={formErrors.algoliaIndex ? 'algoliaIndex-error' : undefined} />
            <ErrorMessage message={formErrors.algoliaIndex} idPrefix="algoliaIndex" />
          </div>
        </div>
      </div>

      <div className="admin-settings__card" style={{ display: formData.searchEngine === 'elasticsearch' ? 'block' : 'none' }}>
        <h3>Elasticsearch Configuration</h3>
        <div className="admin-settings__form-grid">
          <div className="admin-settings__form-group admin-settings__form-group--full">
            <label htmlFor="elasticsearchUrl">Elasticsearch URL <span className="required">*</span></label>
            <input id="elasticsearchUrl" type="url" value={formData.elasticsearchUrl} onChange={(e) => handleChange('elasticsearchUrl', e.target.value)} placeholder="https://your-cluster.es.amazonaws.com" aria-invalid={!!formErrors.elasticsearchUrl} aria-describedby={formErrors.elasticsearchUrl ? 'elasticsearchUrl-error' : undefined} />
            <ErrorMessage message={formErrors.elasticsearchUrl} idPrefix="elasticsearchUrl" />
          </div>
        </div>
      </div>

      <div className="admin-settings__actions">
        <button className="admin-settings__btn admin-settings__btn--secondary" onClick={() => handleReset('advanced')}>
          <RotateCcw size={16} /> Reset to Defaults
        </button>
        <button className="admin-settings__btn admin-settings__btn--primary" onClick={() => handleSave('advanced')} disabled={saving}>
          {saving ? <RefreshCw size={16} className="admin-settings__spinning" /> : <> <Save size={16} /> Save Changes </>}
          {saved && <CheckCircle size={16} className="admin-settings__saved-icon" />}
        </button>
      </div>
    </div>
  );

  const renderSection = () => {
    switch (activeSection) {
      case 'security': return renderSecurity();
      case 'notifications': return renderNotifications();
      case 'payments': return renderPayments();
      case 'shipping': return renderShipping();
      case 'appearance': return renderAppearance();
      case 'integrations': return renderIntegrations();
      case 'storage': return renderStorage();
      case 'advanced': return renderAdvanced();
      default: return renderGeneral();
    }
  };

  return (
    <div className="admin-settings">
      <div className="admin-settings__header">
        <div>
          <h1 className="admin-settings__title">Settings</h1>
          <p className="admin-settings__subtitle">Configure platform settings, integrations, and preferences</p>
        </div>
        <div className="admin-settings__header-actions">
          <button className="admin-settings__btn admin-settings__btn--secondary" onClick={handleExportConfig}>
            <Download size={18} />
            <span>Export Config</span>
          </button>
          <label className="admin-settings__btn admin-settings__btn--secondary">
            <Upload size={18} />
            <span>Import Config</span>
            <input type="file" accept=".json" onChange={handleImportConfig} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      <div className="admin-settings__layout">
        {/* Sidebar Navigation */}
        <nav className="admin-settings__sidebar" aria-label="Settings sections">
          <ul className="admin-settings__nav">
            {sections.map((section) => (
              <li key={section.id}>
                <button
                  className={`admin-settings__nav-item ${activeSection === section.id ? 'admin-settings__nav-item--active' : ''}`}
                  onClick={() => setActiveSection(section.id)}
                >
                  <section.icon size={20} aria-hidden="true" />
                  <span>{section.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Main Content */}
        <div className="admin-settings__content">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {renderSection()}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default AdminSettings;