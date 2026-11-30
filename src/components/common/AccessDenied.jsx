import { useLanguage } from '../../context/LanguageContext';
import { useNavigate } from 'react-router-dom';

/**
 * Access denied component for unauthorized routes.
 */
export function AccessDenied({ requiredRole, currentRole, redirectTo, redirectLabel }) {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleRedirect = () => {
    if (redirectTo) {
      navigate(redirectTo);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="access-denied" role="alert">
      <div className="access-denied__icon" aria-hidden="true">🔒</div>
      <h2 className="access-denied__title">{t('common.accessDenied')}</h2>
      <p className="access-denied__message">
        {requiredRole
          ? t('common.accessDeniedRole', { role: t(`roles.${requiredRole}`) })
          : t('common.accessDeniedGeneric')}
      </p>
      {currentRole && (
        <p className="access-denied__current-role">
          {t('common.currentRole', { role: t(`roles.${currentRole}`) })}
        </p>
      )}
      <button
        className="access-denied__action"
        onClick={handleRedirect}
        type="button"
      >
        {redirectLabel || t('common.goToDashboard')}
      </button>
    </div>
  );
}

export default AccessDenied;