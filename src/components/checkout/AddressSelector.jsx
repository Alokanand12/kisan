import { motion } from 'framer-motion';
import { useContext } from 'react';
import { AddressContext } from '../../context/AddressContext';
import { Link } from 'react-router-dom';
import { MapPin, User, Building, Check, Plus } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const AddressSelector = ({ onAddressSelect, showAddAddress }) => {
  const { t } = useLanguage();
  const { addresses, getDefaultAddress, setDefaultAddress } = useContext(AddressContext);

  const defaultAddress = getDefaultAddress();

  const handleSelect = (address) => {
    onAddressSelect(address);
  };

  const handleDefaultToggle = (id) => {
    setDefaultAddress(id);
  };

  if (!addresses || addresses.length === 0) return null;

  return (
    <motion.div
      className="address-selector"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="address-header">
        <h3>{t('pages.checkout.deliveryAddress')}</h3>
        <small>{t('pages.checkout.savedAddresses')}</small>
      </div>

      {addresses.map((address) => {
        const isDefault = address.id === defaultAddress.id;
        const typeLabel = address.type || 'other';
        return (
          <motion.div
            key={address.id}
            className="address-card"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ delay: 0.05 }}
          >
            <div className="address-card-wrapper">
              <div className="address-header-wrapper">
                <span className="address-type">
                  {typeLabel === 'home' ? (
                    <User size={16} />
                  ) : typeLabel === 'work' ? (
                    <Building size={16} />
                  ) : (
                    <MapPin size={16} />
                  )}
                  {typeLabel === 'home' ? t('pages.checkout.home') : typeLabel === 'work' ? t('pages.checkout.work') : t('pages.checkout.other')}
                </span>
                <button
                  className="set-default-btn"
                  onClick={() => handleDefaultToggle(address.id)}
                  title={t('pages.checkout.setDefault')}
                >
                  {isDefault ? (
                    <>
                      <Check size={14} /> {t('pages.checkout.default')}
                    </>
                  ) : (
                    <Check size={14} />
                  )}
                </button>
              </div>
              <div className="address-details">
                <h4>{address.name}</h4>
                <p>
                  {address.street}<br />
                  {address.city}, {address.state} - {address.pincode}<br />
                  {t('pages.checkout.phone').replace('{phone}', address.phone)}
                </p>
              </div>
              <button
                className="select-address-btn"
                onClick={() => handleSelect(address)}
              >
                {t('pages.checkout.select')}
              </button>
            </div>
          </motion.div>
        );
      })}

      <div className="add-address-link">
        <Link to="/customer-dashboard/addresses" className="add-address-link-text">
          <Plus size={14} /> {t('pages.checkout.addNewAddress')}
        </Link>
      </div>
    </motion.div>
  );
};

export default AddressSelector;