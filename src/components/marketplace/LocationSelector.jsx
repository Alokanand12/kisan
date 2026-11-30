import { useState, useEffect } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import { INDIAN_LOCATIONS, districtsByState, getPincodesByDistrict } from '../../utils/locationMatcher';
import { MapPin, X } from 'lucide-react';

export function LocationSelector({
  userLocation,
  onLocationSelect,
  onClearLocation,
  className = ''
}) {
  const [showSelector, setShowSelector] = useState(false);
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [districts, setDistricts] = useState([]);

  const { t } = useTranslation('marketplace');

  const hasLocation = !!(userLocation && userLocation.state);

  const handleStateSelect = (state) => {
    setSelectedState(state);
    setSelectedDistrict('');
    setSelectedCity('');
    setDistricts(districtsByState(state) || []);
  };

  const handleDistrictSelect = (district) => {
    setSelectedDistrict(district);
    setSelectedCity('');
    const pincodes = getPincodesByDistrict(district);
    setPinCode(pincodes[0] || '');
  };

  const handleSaveLocation = () => {
    if (selectedState) {
      const location = {
        state: selectedState,
        district: selectedDistrict,
        city: selectedCity,
        pinCode: pinCode || undefined
      };
      onLocationSelect?.(location);
      setShowSelector(false);
      setSelectedState('');
      setSelectedDistrict('');
      setSelectedCity('');
      setPinCode('');
    }
  };

  const handleClearLocation = () => {
    onClearLocation?.();
    setShowSelector(false);
  };

  const closeSelector = () => {
    setShowSelector(false);
  };

  const formatLocationDisplay = () => {
    if (!userLocation) {
      return t('selectLocation');
    }

    const parts = [];
    if (userLocation.city) parts.push(userLocation.city);
    if (userLocation.district) parts.push(userLocation.district);
    if (userLocation.state) parts.push(userLocation.state);

    return parts.join(', ');
  };

  return (
    <div className={`location-selector ${className}`}>
      {hasLocation ? (
        <div className="current-location">
          <MapPin size={18} />
          <span className="location-text">{formatLocationDisplay()}</span>
          <button
            className="change-location-btn"
            onClick={() => setShowSelector(true)}
          >
            {t('changeLocation')}
          </button>
          <button onClick={handleClearLocation} className="clear-location-btn">
            {t('clearLocation')}
          </button>
        </div>
      ) : (
        <button
          className="set-location-btn"
          onClick={() => setShowSelector(true)}
        >
          <MapPin size={18} />
          <span>{t('selectLocation')}</span>
        </button>
      )}

      {showSelector && (
        <div className="location-modal" onClick={closeSelector}>
          <div className="location-selector-panel" onClick={e => e.stopPropagation()}>
            <button className="close-selector" onClick={closeSelector}>
              <X size={20} />
            </button>

            <h3>{t('selectLocation')}</h3>

            <div className="location-field">
              <label>{t('state')}</label>
              <select
                value={selectedState}
                onChange={e => handleStateSelect(e.target.value)}
              >
                <option value="">{t('selectState')}</option>
                {INDIAN_LOCATIONS.states.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>

            {districts.length > 0 && (
              <div className="location-field">
                <label>{t('district')}</label>
                <select
                  value={selectedDistrict}
                  onChange={e => handleDistrictSelect(e.target.value)}
                >
                  <option value="">{t('selectDistrict')}</option>
                  {districts.map(district => (
                    <option key={district} value={district}>{district}</option>
                  ))}
                </select>
              </div>
            )}

            {selectedDistrict && (
              <div className="location-field">
                <label>{t('cityOrVillage')}</label>
                <input
                  type="text"
                  value={selectedCity}
                  onChange={e => setSelectedCity(e.target.value)}
                  placeholder={t('selectCity')}
                />
              </div>
            )}

            <button className="save-location-btn" onClick={handleSaveLocation}>
              {t('saveLocation')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}