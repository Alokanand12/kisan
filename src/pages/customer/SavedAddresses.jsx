import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useContext } from 'react';
import {
  MapPin,
  Home,
  Building,
  Edit,
  Trash2,
  Check,
  Plus,
  X,
  Star,
} from 'lucide-react';
import { AddressContext } from '../../context/AddressContext';
import { useAuth } from '../../context/AuthContext';
import { validateMobile } from '../../utils/validation';
import { useNavigate } from 'react-router-dom';

const addressTypes = [
  { value: 'home', label: 'Home', icon: Home },
  { value: 'work', label: 'Work', icon: Building },
  { value: 'other', label: 'Other', icon: MapPin },
];

export default function SavedAddresses() {
  const { addresses, addAddress, updateAddress, deleteAddress, setDefaultAddress, getDefaultAddress } = useContext(AddressContext);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [formData, setFormData] = useState({
    type: 'home',
    name: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    isDefault: false,
  });

  const defaultAddress = getDefaultAddress();

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!formData.name.trim() || !formData.street.trim() || !formData.city.trim() || !formData.state.trim()) {
      setFormError('Complete the required name and address fields.');
      return;
    }
    if (!/^[1-9]\d{5}$/.test(formData.pincode.trim())) {
      setFormError('Enter a valid 6-digit PIN code.');
      return;
    }
    if (!validateMobile(formData.phone)) {
      setFormError('Enter a valid mobile number.');
      return;
    }
    if (editingAddress) {
      updateAddress(editingAddress.id, formData);
      if (formData.isDefault) {
        setDefaultAddress(editingAddress.id);
      }
    } else {
      const newAddress = addAddress(formData);
      if (formData.isDefault || addresses.length === 0) {
        setDefaultAddress(newAddress.id);
      }
    }
    setFeedback(editingAddress ? 'Address updated.' : 'Address added.');
    closeModal();
  };

  const handleEdit = (address) => {
    setEditingAddress(address);
    setFormData({
      type: address.type,
      name: address.name,
      street: address.street,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      phone: address.phone,
      isDefault: address.isDefault,
    });
    setFormError('');
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this address?')) {
      deleteAddress(id);
      setFeedback('Address deleted.');
    }
  };

  const handleSetDefault = (id) => {
    setDefaultAddress(id);
    setFeedback('Default delivery address updated.');
  };

  const handleSelectForCheckout = (id) => {
    setDefaultAddress(id);
    navigate('/checkout');
  };

  const openModal = (address = null) => {
    if (!address) {
      setEditingAddress(null);
      setFormData({
        type: 'home',
        name: user?.fullName || user?.name || '',
        street: '',
        city: '',
        state: '',
        pincode: '',
        phone: user?.mobile || user?.phone || '',
        isDefault: addresses.length === 0,
      });
    }
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingAddress(null);
  };

  const getTypeIcon = (type) => {
    const found = addressTypes.find(t => t.value === type);
    return found ? found.icon : MapPin;
  };

  const getTypeLabel = (type) => {
    const found = addressTypes.find(t => t.value === type);
    return found ? found.label : 'Other';
  };

  return (
    <div className="customer-addresses">
      <div className="section-header">
        <div>
          <h2 className="section-title">Saved Addresses</h2>
          <p className="section-subtitle">Manage your delivery addresses</p>
        </div>
      </div>
      {feedback && <p className="ks-cd-inline-message" role="status">{feedback}</p>}

      <motion.div
        className="addresses-grid"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {addresses.map((address, index) => {
          const Icon = getTypeIcon(address.type);
          const isDefault = defaultAddress?.id === address.id;
          return (
            <motion.article
              key={address.id}
              className={`address-card ${isDefault ? 'default' : ''}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              {isDefault && (
                <span className="default-badge">
                  <Star size={12} fill="currentColor" /> Default
                </span>
              )}
              <div className="address-header">
                <div className="address-type">
                  <Icon size={18} />
                  <span>{getTypeLabel(address.type)}</span>
                </div>
                <div className="address-actions">
                  <button className="btn-icon" onClick={() => handleEdit(address)} aria-label="Edit address">
                    <Edit size={16} />
                  </button>
                  <button className="btn-icon" onClick={() => handleDelete(address.id)} aria-label="Delete address">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <h4 className="address-name">{address.name}</h4>
              <p className="address-details">
                {address.street}<br />
                {address.city}, {address.state} - {address.pincode}<br />
                Phone: {address.phone}
              </p>
              {!isDefault && (
                <button
                  className="btn-icon"
                  onClick={() => handleSetDefault(address.id)}
                  style={{ width: '100%', justifyContent: 'center', marginTop: '12px' }}
                >
                  <Check size={16} />
                  <span>Set as Default</span>
                </button>
              )}
              <button
                type="button"
                className="ks-cd-button ks-cd-button--outline ks-cd-address-select"
                onClick={() => handleSelectForCheckout(address.id)}
              >
                Use for checkout
              </button>
            </motion.article>
          );
        })}

        {/* Add New Address Card */}
        <motion.article
          className="address-card add-address-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: addresses.length * 0.05 }}
          onClick={() => openModal()}
        >
          <div className="add-address-btn">
            <Plus size={24} />
            <span>Add New Address</span>
          </div>
        </motion.article>
      </motion.div>

      {/* Add/Edit Address Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
          >
            <motion.div
              className="modal"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3 className="modal-title">
                  {editingAddress ? 'Edit Address' : 'Add New Address'}
                </h3>
                <button className="modal-close" onClick={closeModal} aria-label="Close">
                  <X size={20} />
                </button>
              </div>
              <form id="address-form" onSubmit={handleSubmit} className="modal-body">
                <div className="profile-form">
                  <div className="form-group">
                    <label className="form-label">Address Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="form-input"
                    >
                      {addressTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Full name <span style={{ color: 'var(--color-error)' }}>*</span></label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      autoComplete="name"
                      placeholder="Name on the delivery"
                      className="form-input"
                      required
                    />
                  </div>
                  <div className="form-group full-width">
                    <label className="form-label">House / Street <span style={{ color: 'var(--color-error)' }}>*</span></label>
                    <textarea
                      value={formData.street}
                      onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                      placeholder="House/Flat No., Building, Street, Area"
                      className="form-input"
                      rows={3}
                      required
                      autoComplete="street-address"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City <span style={{ color: 'var(--color-error)' }}>*</span></label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      placeholder="City"
                      className="form-input"
                      required
                      autoComplete="address-level2"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State <span style={{ color: 'var(--color-error)' }}>*</span></label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      placeholder="State"
                      className="form-input"
                      required
                      autoComplete="address-level1"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">PIN Code <span style={{ color: 'var(--color-error)' }}>*</span></label>
                    <input
                      type="text"
                      value={formData.pincode}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                      placeholder="6-digit PIN"
                      className="form-input"
                      required
                      maxLength={6}
                      minLength={6}
                      inputMode="numeric"
                      pattern="[1-9][0-9]{5}"
                      autoComplete="postal-code"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mobile number <span style={{ color: 'var(--color-error)' }}>*</span></label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+91 XXXXX XXXXX"
                      className="form-input"
                      required
                      autoComplete="tel"
                    />
                  </div>
                  {formError && <p className="ks-cd-form-error" role="alert">{formError}</p>}
                  <div className="form-group full-width">
                    <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={formData.isDefault}
                        onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                        className="form-checkbox"
                      />
                      <span>Set as default delivery address</span>
                    </label>
                  </div>
                </div>
              </form>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" form="address-form" className="btn-primary">
                  {editingAddress ? 'Save Changes' : 'Add Address'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}