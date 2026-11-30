const localeMap = {
  en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN', te: 'te-IN', mr: 'mr-IN', ta: 'ta-IN', ur: 'ur-IN', gu: 'gu-IN', kn: 'kn-IN', or: 'or-IN', ml: 'ml-IN', pa: 'pa-IN', as: 'as-IN', mai: 'mai-IN', sa: 'sa-IN', ks: 'ks-IN', kok: 'kok-IN', ne: 'ne-IN', sd: 'sd-IN', doi: 'doi-IN', mni: 'mni-IN', brx: 'brx-IN',
};

export function getIntlLocale(language) {
  return localeMap[language] || 'en-IN';
}

export function formatNumber(value, language = 'en', options = {}) {
  return new Intl.NumberFormat(getIntlLocale(language), options).format(value);
}

export function formatCurrency(value, language = 'en') {
  return new Intl.NumberFormat(getIntlLocale(language), {
    style: 'currency', currency: 'INR', maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(value, language = 'en', options = { dateStyle: 'medium' }) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(getIntlLocale(language), options).format(date);
}
