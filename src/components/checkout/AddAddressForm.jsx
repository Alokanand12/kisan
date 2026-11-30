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
    if (!validateRequired(formData.name)) nextErrors.name = t('register.fullNameRequired');
    if (!validateRequired(formData.street)) nextErrors.street = 'Street address is required.';
    if (!validateRequired(formData.city)) nextErrors.city = 'City is required.';
    if (!validateRequired(formData.state)) nextErrors.state = t('register.stateRequired');
    if (!validatePincode(formData.pincode)) nextErrors.pincode = 'Enter a valid 6-digit pincode.';
    if (!validateMobile(formData.phone)) nextErrors.phone = t('register.invalidMobile');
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
          <h3>{isEditing ? 'Edit Address' : 'Add New Address'}</h3>
          <button
            className="close-form-btn"
            onClick={onClose}
            aria-label="Close form"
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
                label="Full Name"
                placeholder="e.g., John Doe"
                value={formData.name}
                onChange={handleChange('name')}
                error={errors.name}
                required
              />
            </div>

            <div className="form-group">
              <label>Address Type</label>
              <select name="type" value={formData.type} onChange={handleTypeChange}>
                <option value="home">Home</option>
                <option value="work">Work</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <Input
                id="addr-street"
                label="Street Address"
                placeholder="e.g., 123 Main Street"
                value={formData.street}
                onChange={handleChange('street')}
                error={errors.street}
                required
              />
            </div>

            <div className="form-group">
              <Input
                id="addr-city"
                label="City"
                placeholder="e.g., Bangalore"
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
                label="State"
                placeholder="e.g., Karnataka"
                value={formData.state}
                onChange={handleChange('state')}
                error={errors.state}
                required
              />
            </div>

            <div className="form-group">
              <Input
                id="addr-pincode"
                label="Pincode"
                placeholder="e.g., 560001"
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
                label="Phone Number"
                type="tel"
                placeholder="e.g., 9876543210"
                value={formData.phone}
                onChange={handleChange('phone')}
                error={errors.phone}
                required
              />
            </div>
          </div>

          <div className="form-actions">
            <Button type="submit" variant="primary">
              {isEditing ? 'Update Address' : 'Add Address'}
            </Button>
            <Button type="button" variant="outline" onClick={onClose} disabled={isEditing}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default AddAddressForm;