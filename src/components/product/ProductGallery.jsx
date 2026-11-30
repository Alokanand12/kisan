import { motion } from 'framer-motion';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize, X } from 'lucide-react';
import { applyProductImageFallback } from '../../utils/productImageFallback';
import './ProductGallery.css';

const ProductGallery = ({ images, mainImage, onImageChange, category, name }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleThumbnailClick = (index) => {
    setSelectedIndex(index);
    onImageChange(images[index]);
  };

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const currentImage = images[selectedIndex] || mainImage;

  return (
    <div className="product-gallery">
      <motion.div
        className="main-image-wrapper"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <img
          src={currentImage}
          alt={name || 'Product'}
          className="main-image"
          onClick={() => setIsFullscreen(true)}
          onError={(event) => applyProductImageFallback(event, category, name)}
        />
        {images.length > 1 && (
          <>
            <button
              className="nav-btn prev"
              onClick={handlePrev}
              aria-label="Previous image"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              className="nav-btn next"
              onClick={handleNext}
              aria-label="Next image"
            >
              <ChevronRight size={24} />
            </button>
            <button
              className="fullscreen-btn"
              onClick={() => setIsFullscreen(true)}
              aria-label="View fullscreen"
            >
              <Maximize size={18} />
            </button>
          </>
        )}
      </motion.div>

      {images.length > 1 && (
        <motion.div
          className="thumbnails"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}
        >
          {images.map((image, index) => (
            <motion.button
              key={index}
              className={`thumbnail ${index === selectedIndex ? 'active' : ''}`}
              onClick={() => handleThumbnailClick(index)}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <img
                src={image}
                alt={`View ${index + 1}`}
                loading="lazy"
                onError={(event) => applyProductImageFallback(event, category, name)}
              />
            </motion.button>
          ))}
        </motion.div>
      )}

      {isFullscreen && (
        <motion.div
          className="fullscreen-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsFullscreen(false)}
        >
          <button
            className="fullscreen-close"
            onClick={(e) => {
              e.stopPropagation();
              setIsFullscreen(false);
            }}
            aria-label="Close fullscreen"
          >
            <X size={28} />
          </button>
          <button
            className="fullscreen-nav prev"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            aria-label="Previous image"
          >
            <ChevronLeft size={32} />
          </button>
          <button
            className="fullscreen-nav next"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            aria-label="Next image"
          >
            <ChevronRight size={32} />
          </button>
          <motion.img
            src={currentImage}
            alt={`${name || 'Product'} fullscreen`}
            className="fullscreen-image"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            onError={(event) => applyProductImageFallback(event, category, name)}
          />
        </motion.div>
      )}
    </div>
  );
};

export default ProductGallery;