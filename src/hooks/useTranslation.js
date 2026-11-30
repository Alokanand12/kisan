import { useLanguage } from '../context/LanguageContext';

export function useTranslation(namespace) {
  const { t } = useLanguage();

  const translate = (key, options) => {
    const fullKey = namespace ? `${namespace}.${key}` : key;
    return t(fullKey, options);
  };

  return { t: translate, namespace };
}

export default useTranslation;