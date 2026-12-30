import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import './QuantitySelector.css';

const QuantitySelector = ({
  initialQuantity = 1,
  quantity: controlledQuantity,
  minQuantity = 1,
  maxQuantity = 99,
  unit = 'kg',
  pricePerUnit = 0,
  onChange,
  onQuantityChange
}) => {
  const { t } = useLanguage();
  const [internalQuantity, setInternalQuantity] = useState(initialQuantity);
  const isControlled = controlledQuantity !== undefined;
  const quantity = isControlled ? controlledQuantity : internalQuantity;
  const minimum = Math.max(1, Number(minQuantity) || 1);
  const maximum = Math.max(minimum, Number(maxQuantity) || minimum);

  const commitQuantity = (value) => {
    const nextQuantity = Math.max(minimum, Math.min(Number(value) || minimum, maximum));
    if (!isControlled) setInternalQuantity(nextQuantity);
    onChange?.(nextQuantity);
    onQuantityChange?.(nextQuantity);
  };

  const handleIncrement = () => {
    if (quantity < maximum) commitQuantity(quantity + 1);
  };

  const handleDecrement = () => {
    if (quantity > minimum) commitQuantity(quantity - 1);
  };

  const handleInputChange = (e) => {
    commitQuantity(e.target.value);
  };

  const handleBlur = () => {
    commitQuantity(quantity);
  };

  const totalPrice = quantity * pricePerUnit;

  return (
    <div className="quantity-selector">
      <label className="quantity-label">{t('pages.product.quantity')}</label>

      <div className="quantity-controls">
        <button
          className="quantity-btn decrement"
          onClick={handleDecrement}
          disabled={quantity <= minimum}
          aria-label={t('pages.product.decreaseQuantity')}
        >
          <Minus size={16} />
        </button>

        <input
          type="number"
          className="quantity-input"
          value={quantity}
          onChange={handleInputChange}
          onBlur={handleBlur}
          min={minimum}
          max={maximum}
          aria-label={t('pages.product.quantity')}
        />

        <button
          className="quantity-btn increment"
          onClick={handleIncrement}
          disabled={quantity >= maximum}
          aria-label={t('pages.product.increaseQuantity')}
        >
          <Plus size={16} />
        </button>

        <span className="quantity-unit">{unit}</span>
      </div>

      {maxQuantity < 100 && (
        <p className="stock-info">
          <span className={quantity >= maximum ? 'low-stock' : ''}>
            {quantity >= maxQuantity
              ? t('pages.product.onlyInStock').replace('{count}', String(maxQuantity)).replace('{unit}', unit)
              : t('pages.product.availableInStock').replace('{count}', String(maxQuantity)).replace('{unit}', unit)}
          </span>
        </p>
      )}

      {pricePerUnit > 0 && (
        <div className="total-price">
          {t('pages.product.total')}: <strong>₹{totalPrice.toFixed(2)}</strong>
        </div>
      )}
    </div>
  );
};

export default QuantitySelector;