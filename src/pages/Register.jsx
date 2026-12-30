import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Building2, ShoppingBag, Sprout, ShieldCheck, Users } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { ErrorMessage } from '../components/common/ErrorMessage';
import { validateEmail, validateMobile, validateRequired } from '../utils/validation';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { INDIAN_LOCATIONS, districtsByState, getVillageSuggestions } from '../utils/locationMatcher';
import './Register.css';

const OTHER_CITY = '__other__';

const ROLES = [
  {
    id: 'farmer',
    titleKey: 'roleFarmer',
    descriptionKey: 'roleFarmerDescription',
    image:
      'https://images.unsplash.com/photo-1595841696677-6489ff3f8cd1?auto=format&fit=crop&w=700&q=80',
    icon: Sprout,
  },
  {
    id: 'customer',
    titleKey: 'roleCustomer',
    descriptionKey: 'roleCustomerDescription',
    image:
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80',
    icon: ShoppingBag,
  },
  {
    id: 'bulk',
    titleKey: 'roleBulk',
    descriptionKey: 'roleBulkDescription',
    image:
      'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=700&q=80',
    icon: Building2,
  },
  {
    id: 'fpo',
    titleKey: 'roleFpo',
    descriptionKey: 'roleFpoDescription',
    image:
      'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=700&q=80',
    icon: Users,
  },
  {
    id: 'admin',
    titleKey: 'roleAdmin',
    descriptionKey: 'roleAdminDescription',
    image:
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=700&q=80',
    icon: ShieldCheck,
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
  customDistrict: '',
  village: '',
  farmName: '',
  farmingCategory: 'Vegetables',
  deliveryAddress: '',
  businessType: 'Retailer / Grocery',
  businessAddress: '',
  fpoName: '',
  registrationNumber: '',
  memberCount: '',
};

function Register() {
  const [searchParams, setSearchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const selectedRole = ROLES.some((role) => role.id === roleParam) ? roleParam : null;
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { registerUser } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const activeRoleTitle = selectedRole
    ? t(`auth.role${selectedRole.charAt(0).toUpperCase()}${selectedRole.slice(1)}`, selectedRole === 'fpo' ? 'FPO' : undefined)
    : '';
  const selectedCity = form.district === OTHER_CITY ? form.customDistrict : form.district;
  const villageSuggestions = getVillageSuggestions(form.state, selectedCity);

  const handleSelectRole = (roleId) => {
    setSearchParams({ role: roleId });
    setErrors({});
    setSuccessMsg('');
  };

  const handleBackToRoles = () => {
    setSearchParams({});
    setErrors({});
    setSuccessMsg('');
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleStateChange = (e) => {
    const state = e.target.value;
    setForm((prev) => ({ ...prev, state, district: '', customDistrict: '', village: '' }));
    setErrors((previous) => ({ ...previous, state: '', district: '', village: '' }));
  };

  const handleDistrictChange = (e) => {
    const district = e.target.value;
    setForm((prev) => ({ ...prev, district, customDistrict: '', village: '' }));
    setErrors((previous) => ({ ...previous, district: '', village: '' }));
  };

  const validate = () => {
    const nextErrors = {};
    if (selectedRole === 'bulk') {
      if (!validateRequired(form.businessName)) nextErrors.businessName = t('register.businessNameRequired');
      if (!validateRequired(form.contactPerson)) nextErrors.contactPerson = t('register.contactPersonRequired');
      if (!validateRequired(form.businessAddress)) nextErrors.businessAddress = t('register.businessAddressRequired');
    } else if (selectedRole === 'fpo') {
      if (!validateRequired(form.fpoName)) nextErrors.fpoName = t('auth.fpoNameRequired');
      if (!validateRequired(form.registrationNumber)) nextErrors.registrationNumber = t('auth.registrationNumberRequired');
      if (Number(form.memberCount) <= 0) nextErrors.memberCount = t('auth.memberCountRequired');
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
    const selectedCity = form.district === OTHER_CITY ? form.customDistrict : form.district;
    if (!validateRequired(selectedCity)) nextErrors.district = t('register.districtRequired');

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
      const selectedCity = form.district === OTHER_CITY
        ? form.customDistrict.trim()
        : form.district.trim();
      const payload = {
        role: selectedRole,
        fullName: selectedRole === 'bulk' ? form.contactPerson : selectedRole === 'fpo' ? form.fpoName : form.fullName,
        fpoName: form.fpoName.trim(),
        registrationNumber: form.registrationNumber.trim(),
        memberCount: Number(form.memberCount) || 0,
        businessName: selectedRole === 'fpo' ? form.fpoName.trim() : form.businessName,
        mobile: form.mobile.trim(),
        email: form.email.trim(),
        password: form.password,
        state: form.state.trim(),
        district: selectedCity,
        city: selectedCity,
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
        setSuccessMsg(t('auth.registrationSuccess'));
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
          <span className="ks-section__eyebrow">{t('auth.joinKisanSetu')}</span>
          <h1>{t('auth.chooseAccountType')}</h1>
          <p className="ks-section__subtitle">
            {t('auth.chooseAccountTypeDescription')}
          </p>
        </div>

        <div className="ks-roles-grid">
          {ROLES.map((role) => {
            const Icon = role.icon;
            const title = t(`auth.${role.titleKey}`, role.id === 'fpo' ? 'FPO' : undefined);
            return (
              <motion.div
                key={role.id}
                className="ks-role-card"
                whileHover={{ y: -5 }}
                transition={{ duration: 0.2 }}
              >
                <img src={role.image} alt={title} className="ks-role-card__img" />
                <div className="ks-role-card__body">
                  <h3 className="ks-role-card__title">
                    <Icon size={20} aria-hidden="true" />
                    <span>{title}</span>
                  </h3>
                  <p className="ks-role-card__desc">{t(`auth.${role.descriptionKey}`, role.id === 'fpo' ? 'Collective supply, member farmers, and bulk buyer RFQs.' : undefined)}</p>
                  <Button variant="primary" onClick={() => handleSelectRole(role.id)}>
                    {t('auth.continueAsRole').replace('{role}', title)}
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="ks-login-footer">
          {t('auth.alreadyAccount')} <Link to="/login">{t('auth.signInNow')}</Link>
        </div>
      </motion.div>
    );
  }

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
          <span>{t('auth.changeRole')}</span>
        </button>

        <h2>{activeRoleTitle} {t('auth.registrationTitle')}</h2>
        <p className="ks-section__subtitle">
          {t('auth.createDemoAccount').replace('{role}', activeRoleTitle.toLowerCase())}
        </p>

        <form className="ks-reg-form" onSubmit={handleSubmit} noValidate>
          {successMsg && (
            <ErrorMessage message={successMsg} type="success" />
          )}

          {selectedRole === 'fpo' ? (
            <div className="ks-reg-grid">
              <Input id="reg-fpo-name" label={t('auth.fpoName')} value={form.fpoName} onChange={handleChange('fpoName')} error={errors.fpoName} />
              <Input id="reg-fpo-registration" label={t('auth.registrationNumber')} value={form.registrationNumber} onChange={handleChange('registrationNumber')} error={errors.registrationNumber} />
              <Input id="reg-fpo-members" label={t('auth.memberCount')} type="number" value={form.memberCount} onChange={handleChange('memberCount')} error={errors.memberCount} />
            </div>
          ) : selectedRole === 'bulk' ? (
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
            <div className="ks-select-group">
              <label htmlFor="reg-state" className="ks-input-label">
                {t('register.state')}
              </label>
              <select
                id="reg-state"
                className={`ks-select-field${errors.state ? ' ks-input-field--error' : ''}`}
                value={form.state}
                onChange={handleStateChange}
                aria-invalid={Boolean(errors.state)}
                required
              >
                <option value="">{t('register.selectState')}</option>
                {INDIAN_LOCATIONS.states.map((state) => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
              {errors.state && <span className="ks-input-error">{errors.state}</span>}
            </div>
            <div className="ks-select-group">
              <label htmlFor="reg-district" className="ks-input-label">
                {t('register.city')}
              </label>
              <select
                id="reg-district"
                className={`ks-select-field${errors.district ? ' ks-input-field--error' : ''}`}
                value={form.district}
                onChange={handleDistrictChange}
                disabled={!form.state}
                aria-invalid={Boolean(errors.district)}
                required
              >
                <option value="">{t('register.selectCity')}</option>
                {districtsByState(form.state).map((city) => (
                  <option key={city} value={city}>{city}</option>
                ))}
                {form.state && <option value={OTHER_CITY}>{t('register.otherCity')}</option>}
              </select>
              {form.district === OTHER_CITY && (
                <Input
                  id="reg-custom-city"
                  label={t('register.enterCity')}
                  placeholder={t('register.cityPlaceholder')}
                  value={form.customDistrict}
                  onChange={(event) => {
                    setForm((previous) => ({
                      ...previous,
                      customDistrict: event.target.value,
                      village: '',
                    }));
                    setErrors((previous) => ({ ...previous, district: '', village: '' }));
                  }}
                  error={errors.district}
                />
              )}
              {errors.district && form.district !== OTHER_CITY && (
                <span className="ks-input-error">{errors.district}</span>
              )}
            </div>
          </div>

          {selectedRole === 'farmer' && (
            <>
              <div className="ks-reg-grid">
                <div className="ks-select-group">
                  <Input
                    id="reg-village"
                    label={t('register.village')}
                    placeholder={t('register.villagePlaceholder')}
                    value={form.village}
                    onChange={handleChange('village')}
                    error={errors.village}
                    list="reg-village-suggestions"
                    disabled={!form.state || !selectedCity}
                    required
                    aria-describedby="reg-village-hint"
                  />
                  <datalist id="reg-village-suggestions">
                    {villageSuggestions.map((village) => (
                      <option key={village} value={village} />
                    ))}
                  </datalist>
                  <small id="reg-village-hint">{t('register.villageSuggestionHint')}</small>
                </div>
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
              activeRoleTitle
            )}
          </Button>
        </form>

        <div className="ks-login-footer">
          {t('auth.alreadyAccount')} <Link to="/login">{t('auth.signInNow')}</Link>
        </div>
      </div>
    </motion.div>
  );
}

export default Register;
