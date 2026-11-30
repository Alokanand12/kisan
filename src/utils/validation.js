/**
 * General validation utilities for forms and data inputs.
 */

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateMobile = (mobile) => {
  // Simple validation for 10-digit mobile numbers
  const mobileRegex = /^[0-9]{10}$/;
  return mobileRegex.test(mobile);
};

export const validatePrice = (price) => {
  return typeof price === 'number' && price > 0;
};

export const validateRequired = (value) => {
  return value !== null && value !== undefined && value !== '';
};

export const validatePincode = (pincode) => {
  // Validate 6-digit Indian pincode
  const pincodeRegex = /^[0-9]{6}$/;
  return pincodeRegex.test(pincode);
};

export const validateImageFile = (file, maxSizeMB = 5) => {
  if (!file) return { valid: false, error: 'No file selected' };

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Invalid file type. Only JPEG, PNG, WebP, and AVIF are allowed.' };
  }

  if (file.size > maxSizeMB * 1024 * 1024) {
    return { valid: false, error: `File size exceeds ${maxSizeMB}MB limit` };
  }

  return { valid: true };
};

export const validateNumber = (value, { min, max, allowEmpty = false } = {}) => {
  if (value === '' || value === null || value === undefined) {
    return allowEmpty ? { valid: true } : { valid: false, error: 'Value is required' };
  }

  const num = Number(value);
  if (isNaN(num)) {
    return { valid: false, error: 'Must be a valid number' };
  }

  if (min !== undefined && num < min) {
    return { valid: false, error: `Must be at least ${min}` };
  }

  if (max !== undefined && num > max) {
    return { valid: false, error: `Must be at most ${max}` };
  }

  return { valid: true, value: num };
};

export const validateUrl = (url, { required = false, allowedProtocols = ['http:', 'https:'] } = {}) => {
  if (!url || url.trim() === '') {
    return required ? { valid: false, error: 'URL is required' } : { valid: true };
  }

  try {
    const parsed = new URL(url.trim());
    if (!allowedProtocols.includes(parsed.protocol)) {
      return { valid: false, error: `URL must use ${allowedProtocols.join(' or ')} protocol` };
    }
    return { valid: true, value: parsed.href };
  } catch {
    return { valid: false, error: 'Invalid URL format' };
  }
};
