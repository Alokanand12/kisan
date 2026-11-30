import { useLanguage } from '../../context/LanguageContext';

/**
 * Reusable error message component for forms and general error display.
 */
export function ErrorMessage({ message, type = 'error', dismissible = false, onDismiss }) {
  const { t } = useLanguage();

  const displayMessage = message || t('common.unexpectedError');

  return (
    <div
      className={`error-message error-message--${type}`}
      role="alert"
      aria-live="polite"
    >
      <span className="error-message__text">{displayMessage}</span>
      {dismissible && (
        <button
          className="error-message__dismiss"
          onClick={onDismiss}
          aria-label={t('common.dismiss')}
        >
          ×
        </button>
      )}
    </div>
  );
}

export function FormError({ errors, idPrefix }) {
  const { t } = useLanguage();

  if (!errors || Object.keys(errors).length === 0) return null;

  return (
    <div className="form-errors" role="alert" aria-live="polite">
      {Object.entries(errors).map(([field, message]) => (
        <p key={field} id={`${idPrefix}-${field}-error`} className="form-error">
          {message}
        </p>
      ))}
    </div>
  );
}