import { motion } from 'framer-motion';
import { useContext, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { AddressContext } from '../../context/AddressContext';
import { v4 as uuidv4 } from 'uuid';
import { X } from 'lucide-react';
import { validateRequired, validateMobile, validatePincode } from '../../utils/validation';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { ErrorMessage } from '../common/ErrorMessage';
import '../../pages/Checkout.css';

const AddAddressForm = ({ showForm, onClose, onAddressAdd }) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    type: 'home',
    street: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');
  const { addresses, addAddress, setDefaultAddress, deleteAddress } = useContext(AddressContext);

  const handleChange = (field) => (e) => {
    setErrors(prev => ({ ...prev, [field]: '' }));
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value,
    }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!validateRequired(formData.name)) nextErrors.name = t('auth.fullNameRequired');
    if (!validateRequired(formData.street)) nextErrors.street = t('pages.checkout.streetRequired');
    if (!validateRequired(formData.city)) nextErrors.city = t('pages.checkout.cityRequired');
    if (!validateRequired(formData.state)) nextErrors.state = t('auth.stateRequired');
    if (!validatePincode(formData.pincode)) nextErrors.pincode = t('pages.checkout.pincodeInvalid');
    if (!validateMobile(formData.phone)) nextErrors.phone = t('auth.invalidMobile');
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccessMsg('');
    if (!validate()) return;

    const newAddress = {
      id: uuidv4(),
      name: formData.name,
      type: formData.type,
      street: formData.street,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
      phone: formData.phone,
      isDefault: addresses.length === 0,
    };

    addAddress(newAddress);
    setDefaultAddress(newAddress.id);

    onClose();
    onAddressAdd(newAddress);

    // Reset form
    setFormData({
      name: '',
      type: 'home',
      street: '',
      city: '',
      state: '',
      pincode: '',
      phone: '',
    });
  };

  const handleTypeChange = (e) => {
    setFormData(prev => ({
      ...prev,
      type: e.target.value,
    }));
  };

  return (
    <motion.div
      className="add-address-modal"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
    >
      <div className="add-address-overlay" onClick={onClose} />

      <div className="add-address-card" onClick={(e) => e.stopPropagation()}>
        <motion.div
          className="add-address-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h3>{isEditing ? t('pages.checkout.editAddress') : t('pages.checkout.addNewAddress')}</h3>
          <button
            className="close-form-btn"
            onClick={onClose}
            aria-label={t('pages.checkout.closeForm')}
          >
            <X size={20} />
          </button>
        </motion.div>

        <form onSubmit={handleSubmit} className="address-form" noValidate>
          {successMsg && (
            <ErrorMessage message={successMsg} type="success" />
          )}

          <div className="form-row">
            <div className="form-group">
              <Input
                id="addr-name"
                label={t('pages.checkout.fullName')}
                placeholder={t('pages.checkout.placeholderName')}
                value={formData.name}
                onChange={handleChange('name')}
                error={errors.name}
                required
              />
            </div>

            <div className="form-group">
              <label>{t('pages.checkout.addressType')}</label>
              <select name="type" value={formData.type} onChange={handleTypeChange}>
                <option value="home">{t('pages.checkout.home')}</option>
                <option value="work">{t('pages.checkout.work')}</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <Input
                id="addr-street"
                label={t('pages.checkout.streetAddress')}
                placeholder={t('pages.checkout.placeholderStreet')}
                value={formData.street}
                onChange={handleChange('street')}
                error={errors.street}
                required
              />
            </div>

            <div className="form-group">
              <Input
                id="addr-city"
                label={t('pages.checkout.city')}
                placeholder={t('pages.checkout.placeholderCity')}
                value={formData.city}
                onChange={handleChange('city')}
                error={errors.city}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <Input
                id="addr-state"
                label={t('pages.checkout.state')}
                placeholder={t('pages.checkout.placeholderState')}
                value={formData.state}
                onChange={handleChange('state')}
                error={errors.state}
                required
              />
            </div>

            <div className="form-group">
              <Input
                id="addr-pincode"
                label={t('pages.checkout.pincode')}
                placeholder={t('pages.checkout.placeholderPincode')}
                value={formData.pincode}
                onChange={handleChange('pincode')}
                error={errors.pincode}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <Input
                id="addr-phone"
                label={t('pages.checkout.phoneNumber')}
                type="tel"
                placeholder={t('pages.checkout.placeholderPhone')}
                value={formData.phone}
                onChange={handleChange('phone')}
                error={errors.phone}
                required
              />
            </div>
          </div>

          <div className="form-actions">
            <Button type="submit" variant="primary">
              {isEditing ? t('pages.checkout.updateAddress') : t('pages.checkout.addAddress')}
            </Button>
            <Button type="button" variant="outline" onClick={onClose} disabled={isEditing}>
              {t('pages.checkout.cancel')}
            </Button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default AddAddressForm;