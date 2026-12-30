import { motion } from 'framer-motion';
import { User, MapPin, Truck, Award, ArrowRight, Store } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { ProductContext } from '../../context/ProductContext';
import { useLanguage } from '../../context/LanguageContext';
import './FarmerInfoCard.css';

const FarmerInfoCard = ({ farmerName, location, farmerId, productCount }) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { products } = useContext(ProductContext);

  const farmerProducts = products.filter(p => p.farmerName === farmerName);
  const productCountDisplay = productCount || farmerProducts.length;

  const handleViewFarmerProducts = () => {
    navigate(`/marketplace?farmer=${encodeURIComponent(farmerName)}`);
  };

  const formatLocation = (loc) => {
    const parts = String(loc || '').split(', ');
    if (!parts[0]) return { village: t('pages.product.locationUnavailable'), district: '', state: '' };
    if (parts.length >= 3) {
      return { village: parts[0], district: parts[1], state: parts[2] };
    }
    return { village: loc, district: '', state: '' };
  };

  const loc = formatLocation(location);

  return (
    <motion.div
      className="farmer-info-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <div className="farmer-header">
        <div className="farmer-avatar">
          <User size={28} />
        </div>
        <div className="farmer-basic">
          <h3 className="farmer-name">{farmerName}</h3>
          <div className="farmer-location">
            <MapPin size={14} />
            <span>{loc.village}</span>
            {loc.district && <span>, {loc.district}</span>}
            {loc.state && <span>, {loc.state}</span>}
          </div>
        </div>
      </div>

      <div className="farmer-stats">
        <div className="stat">
          <Truck size={18} />
          <div>
            <span className="stat-value">{productCountDisplay}</span>
            <span className="stat-label">{t('pages.product.products')}</span>
          </div>
        </div>
        <div className="stat">
          <Award size={18} />
          <div>
            <span className="stat-value">{t('pages.product.verified')}</span>
            <span className="stat-label">{t('pages.product.farmer')}</span>
          </div>
        </div>
        <div className="stat">
          <Store size={18} />
          <div>
            <span className="stat-value">{t('pages.product.direct')}</span>
            <span className="stat-label">{t('pages.product.fromFarm')}</span>
          </div>
        </div>
      </div>

      <button
        className="view-farmer-btn"
        onClick={handleViewFarmerProducts}
      >
        <ArrowRight size={16} />
        {t('pages.product.viewFarmerProducts')}
      </button>
    </motion.div>
  );
};

export default FarmerInfoCard;