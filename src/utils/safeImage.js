/**
 * Safe image handling utilities.
 */

// Default placeholder image
export const DEFAULT_PLACEHOLDER = '/assets/placeholder.png';

export const safeImage = (src, fallback = DEFAULT_PLACEHOLDER) => {
  if (!src) return fallback;
  return src;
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

export const safeCreateObjectURL = (file) => {
  return URL.createObjectURL(file);
};

export const safeRevokeObjectURL = (url) => {
  URL.revokeObjectURL(url);
};