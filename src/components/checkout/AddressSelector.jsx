import { motion } from 'framer-motion';
import { useContext } from 'react';
import { AddressContext } from '../../context/AddressContext';
import { Link } from 'react-router-dom';
import { MapPin, User, Building, Check, Plus } from 'lucide-react';

const AddressSelector = ({ onAddressSelect, showAddAddress }) => {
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
        <h3>Delivery Address</h3>
        <small>Select from saved addresses</small>
      </div>

      {addresses.map((address) => {
        const isDefault = address.id === defaultAddress.id;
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
                  {address.type === 'home' ? (
                    <User size={16} />
                  ) : address.type === 'work' ? (
                    <Building size={16} />
                  ) : (
                    <MapPin size={16} />
                  )}
                  {address.type.charAt(0).toUpperCase() + address.type.slice(1)}
                </span>
                <button
                  className="set-default-btn"
                  onClick={() => handleDefaultToggle(address.id)}
                  title="Set as default"
                >
                  {isDefault ? (
                    <>
                      <Check size={14} /> Default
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
                  Phone: {address.phone}
                </p>
              </div>
              <button
                className="select-address-btn"
                onClick={() => handleSelect(address)}
              >
                Select
              </button>
            </div>
          </motion.div>
        );
      })}

      <div className="add-address-link">
        <Link to="/customer-dashboard/addresses" className="add-address-link-text">
          <Plus size={14} /> Add New Address
        </Link>
      </div>
    </motion.div>
  );
};

export default AddressSelector;