import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '../../hooks/useTranslation';
import { matchFarmerLocation, matchFarmerVillage } from '../../utils/locationMatcher';
import { FarmerMiniCard } from './FarmerMiniCard';
import { useLanguage } from '../../context/LanguageContext';

export function NearbyFarmers({
  products,
  userLocation,
  className = ''
}) {
  const [showAll, setShowAll] = useState(false);
  const { t } = useTranslation('marketplace');
  const { currentLanguage } = useLanguage();

  const nearbyFarmers = useMemo(() => {
    if (!userLocation || !products) {
      return [];
    }

    const farmerMap = new Map();
    products.forEach(product => {
      if (product.farmerName) {
        const key = product.farmerName;
        if (!farmerMap.has(key)) {
          farmerMap.set(key, {
            name: product.farmerName,
            location: product.location,
            village: product.farmerVillage,
            rating: product.farmerRating || 4.5,
            reviewCount: product.reviewCount || 0
          });
        }
        if (!farmerMap.get(key).products) {
          farmerMap.get(key).products = [];
        }
        farmerMap.get(key).products.push(product);
      }
    });

    let farmers = Array.from(farmerMap.values());

    farmers = farmers.filter(farmer => {
      return matchFarmerLocation(farmer.location, userLocation) ||
             matchFarmerVillage(farmer.village, userLocation);
    });

    farmers.sort((a, b) => (b.rating || 0) - (a.rating || 0));

    return showAll ? farmers : farmers.slice(0, 3);
  }, [products, userLocation, showAll]);

  if (!userLocation) {
    return null;
  }

  const visibleFarmers = nearbyFarmers.slice(0, showAll ? 100 : 3);

  if (visibleFarmers.filter(f => f.products?.length > 0).length === 0) {
    return (
      <section className="nearby-farmers-section">
        <h2>{t('nearbyFarmers')}</h2>
        <div className="empty-nearby-farmers">
          <p>{t('noNearbyFarmers')}</p>
          <p className="subtext">{t('noNearbyFarmersTry')}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="nearby-farmers-section">
      <div className="section-header">
        <h2>{t('nearbyFarmers')}</h2>
        <button
          className="view-all-btn"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? t('showLess') : t('viewAll')}
        </button>
      </div>

      <motion.div
        className="farmers-grid"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <AnimatePresence>
          {visibleFarmers.filter(f => f.products?.length > 0).map(farmer => {
            const productsForFarmer = farmer.products.filter(p => p);
            return (
              <motion.div
                key={`${farmer.name}-${farmer.location}`}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <FarmerMiniCard
                  farmer={farmer}
                  products={productsForFarmer}
                  onLocationMatch={() => {
                    const locationElement = document.querySelector('[data-location-selector]');
                    if (locationElement) {
                      locationElement.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}