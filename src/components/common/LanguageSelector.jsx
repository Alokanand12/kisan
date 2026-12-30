import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Search, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import './LanguageSelector.css';

function LanguageSelector({ compact = false, inMobileMenu = false }) {
  const { language, setLanguage, languages, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef(null);
  const searchRef = useRef(null);

  const current = languages.find((item) => item.code === language) || languages[0];
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return languages;
    return languages.filter((item) =>
      `${item.name} ${item.nativeName} ${item.code}`.toLowerCase().includes(normalized)
    );
  }, [languages, query]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    window.requestAnimationFrame(() => searchRef.current?.focus());
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const selectLanguage = (code) => {
    setLanguage(code);
    setOpen(false);
    setQuery('');
  };

  if (compact || inMobileMenu) {
    return (
      <div className={`ks-language-selector ks-language-toggle ${inMobileMenu ? 'ks-language-selector--mobile' : ''}`} ref={rootRef}>
        <button type="button" className={language === 'en' ? 'is-active' : ''} onClick={() => selectLanguage('en')} aria-pressed={language === 'en'}>EN</button>
        <button type="button" className={language === 'hi' ? 'is-active' : ''} onClick={() => selectLanguage('hi')} aria-pressed={language === 'hi'}>हिंदी</button>
      </div>
    );
  }

  return (
    <div
      className={`ks-language-selector ${inMobileMenu ? 'ks-language-selector--mobile' : ''}`}
      ref={rootRef}
    >
      <button
        type="button"
        className="ks-language-selector__trigger"
        aria-label={t('common.selectLanguage')}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Globe size={16} aria-hidden="true" />
        <span className={compact ? 'ks-language-selector__code' : ''}>
          {compact ? current.code.toUpperCase() : current.nativeName}
        </span>
        <ChevronDown size={14} aria-hidden="true" />
      </button>

      {open && (
        <div className="ks-language-selector__menu" role="dialog" aria-label={t('common.selectLanguage')}>
          <div className="ks-language-selector__header">
            <strong>{t('common.language')}</strong>
            <button type="button" onClick={() => setOpen(false)} aria-label={t('common.close')}>
              <X size={17} />
            </button>
          </div>
          <div className="ks-language-selector__search">
            <Search size={16} aria-hidden="true" />
            <input
              ref={searchRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('common.searchLanguages')}
              aria-label={t('common.searchLanguages')}
            />
          </div>
          <div className="ks-language-selector__list" role="listbox" aria-label={t('common.language')}>
            {filtered.map((item) => (
              <button
                type="button"
                role="option"
                aria-selected={language === item.code}
                className={`ks-language-selector__option ${language === item.code ? 'ks-language-selector__option--active' : ''}`}
                key={item.code}
                onClick={() => selectLanguage(item.code)}
              >
                <span className="ks-language-selector__names">
                  <strong>{item.nativeName}</strong>
                  <small>{item.name}</small>
                </span>
                <span className="ks-language-selector__status">
                  {item.status === 'complete' ? t('common.fullyTranslated') : t('common.fallbackEnglish')}
                </span>
                {language === item.code && <Check size={17} aria-hidden="true" />}
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="ks-language-selector__empty">{t('common.empty')}</p>
            )}
          </div>
          <button type="button" className="ks-language-selector__english" onClick={() => selectLanguage('en')}>
            {t('common.returnToEnglish')}
          </button>
        </div>
      )}
    </div>
  );
}

export default LanguageSelector;
