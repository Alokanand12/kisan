import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { DEFAULT_LANGUAGE, getLanguageConfig, LANGUAGES } from '../locales/languageConfig';
import { getTranslationBundle } from '../utils/translationLoader';
import { formatCurrency, formatDate, formatNumber } from '../utils/localeFormatter';

const LanguageContext = createContext(null);

function resolveKey(bundle, key) {
  if (!key) return undefined;
  return key.split('.').reduce((value, segment) => (
    value && typeof value === 'object' ? value[segment] : undefined
  ), bundle);
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    const saved = getStorageItem('kisansetu_lang', DEFAULT_LANGUAGE);
    return LANGUAGES.some((item) => item.code === saved) ? saved : DEFAULT_LANGUAGE;
  });

  const languageConfig = getLanguageConfig(language);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = languageConfig.direction;
    document.body.dataset.language = language;
  }, [language, languageConfig.direction]);

  const setLanguage = (code) => {
    const nextCode = LANGUAGES.some((item) => item.code === code) ? code : DEFAULT_LANGUAGE;
    setLanguageState(nextCode);
    setStorageItem('kisansetu_lang', nextCode);
  };

  const value = useMemo(() => {
    const activeBundle = getTranslationBundle(language);
    const englishBundle = getTranslationBundle(DEFAULT_LANGUAGE);

    const t = (key, fallback) => {
      const activeValue = resolveKey(activeBundle, key);
      if (typeof activeValue === 'string') return activeValue;
      const englishValue = resolveKey(englishBundle, key);
      if (typeof englishValue === 'string') return englishValue;
      return fallback || key;
    };

    return {
      language,
      setLanguage,
      changeLanguage: setLanguage,
      t,
      defaultLanguage: DEFAULT_LANGUAGE,
      languages: LANGUAGES,
      languageConfig,
      direction: languageConfig.direction,
      isRTL: languageConfig.direction === 'rtl',
      formatNumber: (value, options) => formatNumber(value, language, options),
      formatCurrency: (value) => formatCurrency(value, language),
      formatDate: (value, options) => formatDate(value, language, options),
    };
  }, [language, languageConfig]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
