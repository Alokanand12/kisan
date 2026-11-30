import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Building2, ShoppingBag, Sprout } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { validateEmail, validateMobile, validateRequired, validatePrice } from '../utils/validation';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import './Register.css';

const ROLES = [
  {
    id: 'farmer',
    title: 'Farmer',
    description:
      'List your harvest directly, reach households and bulk buyers, and manage your farm produce.',
    image:
      'https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?auto=format&fit=crop&w=700&q=80',
    icon: Sprout,
  },
  {
    id: 'customer',
    title: 'Customer',
    description:
      'Discover fresh seasonal vegetables, fruits, grains, and spices directly from Indian farms.',
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80',
    icon: ShoppingBag,
  },
  {
    id: 'bulk',
    title: 'Bulk Buyer',
    description:
      'Source wholesale agricultural produce directly from regional growers for your business.',
    image:
      'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=700&q=80',
    icon: Building2,
  },
];

const INITIAL_FORM = {
  fullName: '',
  businessName: '',
  contactPerson: '',
  mobile: '',
  email: '',
  password: '',
  confirmPassword: '',
  state: '',
  district: '',
  village: '',
  farmName: '',
  farmingCategory: 'Vegetables',
  deliveryAddress: '',
  businessType: 'Retailer / Grocery',
  businessAddress: '',
};

function Register() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRole = searchParams.get('role');
  const [selectedRole, setSelectedRole] = useState(
    ['farmer', 'customer', 'bulk'].includes(initialRole) ? initialRole : null
  );
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { registerUser } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (['farmer', 'customer', 'bulk'].includes(roleParam)) {
      setSelectedRole(roleParam);
    }
  }, [searchParams]);

  const handleSelectRole = (roleId) => {
    setSelectedRole(roleId);
    setSearchParams({ role: roleId });
    setErrors({});
    setSuccessMsg('');
  };

  const handleBackToRoles = () => {
    setSelectedRole(null);
    setSearchParams({});
    setErrors({});
    setSuccessMsg('');
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const nextErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const mobileRegex = /^[6-9]\d{9}$/;

    if (selectedRole === 'bulk') {
      if (!validateRequired(form.businessName)) nextErrors.businessName = t('register.businessNameRequired');
      if (!validateRequired(form.contactPerson)) nextErrors.contactPerson = t('register.contactPersonRequired');
      if (!validateRequired(form.businessAddress)) nextErrors.businessAddress = t('register.businessAddressRequired');
    } else {
      if (!validateRequired(form.fullName)) nextErrors.fullName = t('register.fullNameRequired');
    }

    if (!validateMobile(form.mobile)) {
      nextErrors.mobile = t('register.invalidMobile');
    }

    if (!validateEmail(form.email)) {
      nextErrors.email = t('register.invalidEmail');
    }

    if (form.password.length < 6) {
      nextErrors.password = t('register.passwordMin');
    }

    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = t('register.passwordMismatch');
    }

    if (!validateRequired(form.state)) nextErrors.state = t('register.stateRequired');
    if (!validateRequired(form.district)) nextErrors.district = t('register.districtRequired');

    if (selectedRole === 'farmer') {
      if (!validateRequired(form.village)) nextErrors.village = t('register.villageRequired');
      if (!validateRequired(form.farmName)) nextErrors.farmName = t('register.farmNameRequired');
    }

    if (selectedRole === 'customer') {
      if (!validateRequired(form.deliveryAddress)) nextErrors.deliveryAddress = t('register.deliveryAddressRequired');
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccessMsg('');
    if (!validate()) return;

    setLoading(true);
    setTimeout(() => {
      const payload = {
        role: selectedRole,
        fullName: selectedRole === 'bulk' ? form.contactPerson : form.fullName,
        businessName: form.businessName,
        mobile: form.mobile.trim(),
        email: form.email.trim(),
        password: form.password,
        state: form.state.trim(),
        district: form.district.trim(),
        village: form.village.trim(),
        farmName: form.farmName.trim(),
        farmingCategory: form.farmingCategory,
        deliveryAddress: form.deliveryAddress.trim(),
        businessType: form.businessType,
        businessAddress: form.businessAddress.trim(),
      };

      const result = registerUser(payload);
      setLoading(false);

      if (result.success) {
        setSuccessMsg('Registration successful! Redirecting to your dashboard...');
        setTimeout(() => {
          navigate(result.redirectPath);
        }, 700);
      }
    }, 350);
  };

  if (!selectedRole) {
    return (
      <motion.div
        className="ks-register-page"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div className="ks-register-header">
          <span className="ks-section__eyebrow">Join KisanSetu</span>
          <h1>Choose Your Account Type</h1>
          <p className="ks-section__subtitle">
            Select how you would like to participate in the KisanSetu marketplace.
          </p>
        </div>

        <div className="ks-roles-grid">
          {ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <motion.div
                key={role.id}
                className="ks-role-card"
                whileHover={{ y: -5 }}
                transition={{ duration: 0.2 }}
              >
                <img src={role.image} alt={role.title} className="ks-role-card__img" />
                <div className="ks-role-card__body">
                  <h3 className="ks-role-card__title">
                    <Icon size={20} aria-hidden="true" />
                    <span>{role.title}</span>
                  </h3>
                  <p className="ks-role-card__desc">{role.description}</p>
                  <Button variant="primary" onClick={() => handleSelectRole(role.id)}>
                    Continue as {role.title}
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="ks-login-footer">
          Already have an account? <Link to="/login">Login here</Link>
        </div>
      </motion.div>
    );
  }

  const activeRoleObj = ROLES.find((r) => r.id === selectedRole);

  return (
    <motion.div
      className="ks-register-page"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="ks-reg-form-card">
        <button type="button" className="ks-reg-back-btn" onClick={handleBackToRoles}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Change Role</span>
        </button>

        <h2>{activeRoleObj?.title} Registration</h2>
        <p className="ks-section__subtitle">
          Create your demonstration {activeRoleObj?.title.toLowerCase()} account.
        </p>

        <form className="ks-reg-form" onSubmit={handleSubmit} noValidate>
          {successMsg && (
            <ErrorMessage message={successMsg} type="success" />
          )}

          {selectedRole === 'bulk' ? (
            <div className="ks-reg-grid">
              <Input
                id="reg-business-name"
                label={t('register.businessName')}
                placeholder={t('register.businessNamePlaceholder')}
                value={form.businessName}
                onChange={handleChange('businessName')}
                error={errors.businessName}
              />
              <Input
                id="reg-contact-person"
                label={t('register.contactPerson')}
                placeholder={t('register.contactPersonPlaceholder')}
                value={form.contactPerson}
                onChange={handleChange('contactPerson')}
                error={errors.contactPerson}
              />
            </div>
          ) : (
            <Input
              id="reg-full-name"
              label={t('register.fullName')}
              placeholder={t('register.fullNamePlaceholder')}
              value={form.fullName}
              onChange={handleChange('fullName')}
              error={errors.fullName}
            />
          )}

          <div className="ks-reg-grid">
            <Input
              id="reg-mobile"
              label={t('register.mobile')}
              type="tel"
              placeholder={t('register.mobilePlaceholder')}
              value={form.mobile}
              onChange={handleChange('mobile')}
              error={errors.mobile}
            />
            <Input
              id="reg-email"
              label={t('register.email')}
              type="email"
              placeholder={t('register.emailPlaceholder')}
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
            />
          </div>

          <div className="ks-reg-grid">
            <Input
              id="reg-password"
              label={t('register.password')}
              type="password"
              placeholder={t('register.passwordPlaceholder')}
              value={form.password}
              onChange={handleChange('password')}
              error={errors.password}
            />
            <Input
              id="reg-confirm-password"
              label={t('register.confirmPassword')}
              type="password"
              placeholder={t('register.confirmPasswordPlaceholder')}
              value={form.confirmPassword}
              onChange={handleChange('confirmPassword')}
              error={errors.confirmPassword}
            />
          </div>

          <div className="ks-reg-grid">
            <Input
              id="reg-state"
              label={t('register.state')}
              placeholder={t('register.statePlaceholder')}
              value={form.state}
              onChange={handleChange('state')}
              error={errors.state}
            />
            <Input
              id="reg-district"
              label={t('register.district')}
              placeholder={t('register.districtPlaceholder')}
              value={form.district}
              onChange={handleChange('district')}
              error={errors.district}
            />
          </div>

          {selectedRole === 'farmer' && (
            <>
              <div className="ks-reg-grid">
                <Input
                  id="reg-village"
                  label={t('register.village')}
                  placeholder={t('register.villagePlaceholder')}
                  value={form.village}
                  onChange={handleChange('village')}
                  error={errors.village}
                />
                <Input
                  id="reg-farm-name"
                  label={t('register.farmName')}
                  placeholder={t('register.farmNamePlaceholder')}
                  value={form.farmName}
                  onChange={handleChange('farmName')}
                  error={errors.farmName}
                />
              </div>

              <div className="ks-select-group">
                <label htmlFor="reg-farming-category" className="ks-input-label">
                  {t('register.farmingCategory')}
                </label>
                <select
                  id="reg-farming-category"
                  className="ks-select-field"
                  value={form.farmingCategory}
                  onChange={handleChange('farmingCategory')}
                >
                  <option value="Vegetables">{t('register.categories.vegetables')}</option>
                  <option value="Fruits">{t('register.categories.fruits')}</option>
                  <option value="Grains">{t('register.categories.grains')}</option>
                  <option value="Pulses">{t('register.categories.pulses')}</option>
                  <option value="Spices">{t('register.categories.spices')}</option>
                  <option value="Dairy Products">{t('register.categories.dairy')}</option>
                </select>
              </div>
            </>
          )}

          {selectedRole === 'customer' && (
            <Input
              id="reg-delivery-address"
              label={t('register.deliveryAddress')}
              placeholder={t('register.deliveryAddressPlaceholder')}
              value={form.deliveryAddress}
              onChange={handleChange('deliveryAddress')}
              error={errors.deliveryAddress}
            />
          )}

          {selectedRole === 'bulk' && (
            <>
              <div className="ks-select-group">
                <label htmlFor="reg-business-type" className="ks-input-label">
                  {t('register.businessType')}
                </label>
                <select
                  id="reg-business-type"
                  className="ks-select-field"
                  value={form.businessType}
                  onChange={handleChange('businessType')}
                >
                  <option value="Retailer / Grocery">{t('register.businessTypes.retailer')}</option>
                  <option value="Restaurant / Hotel">{t('register.businessTypes.restaurant')}</option>
                  <option value="Food Processor">{t('register.businessTypes.processor')}</option>
                  <option value="Wholesaler / Distributor">{t('register.businessTypes.wholesaler')}</option>
                </select>
              </div>

              <Input
                id="reg-business-address"
                label={t('register.businessAddress')}
                placeholder={t('register.businessAddressPlaceholder')}
                value={form.businessAddress}
                onChange={handleChange('businessAddress')}
                error={errors.businessAddress}
              />
            </>
          )}

          <Button type="submit" variant="primary" loading={loading}>
            {t('register.createAccount', 'Create {role} Account').replace(
              '{role}',
              activeRoleObj?.title || ''
            )}
          </Button>
        </form>

        <div className="ks-login-footer">
          Already registered? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </motion.div>
  );
}

export default Register;
