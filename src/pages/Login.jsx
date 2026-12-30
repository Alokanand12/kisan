import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Sprout } from 'lucide-react';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { ErrorMessage, FormError } from '../components/common/ErrorMessage';
import { validateEmail, validateMobile, validateRequired } from '../utils/validation';
import { useAuth } from '../context/AuthContext';
import { DEMO_CREDENTIALS } from '../utils/demoSeed';
import { useLanguage } from '../context/LanguageContext';
import './Login.css';

const DEMO_ROLE_KEYS = {
  Farmer: 'auth.roleFarmer',
  Customer: 'auth.roleCustomer',
  'Bulk Buyer': 'auth.roleBulk',
  FPO: 'auth.roleFpo',
  Admin: 'auth.roleAdmin',
};

function Login() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');

  const { loginUser } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const validate = () => {
    const nextErrors = {};
    if (!validateRequired(identifier)) {
      nextErrors.identifier = t('auth.identifierRequired');
    } else if (!validateEmail(identifier) && !validateMobile(identifier)) {
      nextErrors.identifier = t('auth.invalidEmailOrMobile');
    }
    if (!validateRequired(selectedRole)) {
      nextErrors.role = t('auth.roleRequired');
    }
    if (!validateRequired(password)) {
      nextErrors.password = t('auth.passwordRequired');
    } else if (password.length < 6) {
      nextErrors.password = t('auth.passwordMin');
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    setSuccessMsg('');

    if (!validate()) return;

    setLoading(true);
    setTimeout(() => {
      const result = loginUser(identifier, password, selectedRole);
      setLoading(false);

      if (!result.success) {
        setAuthError(
          result.errorCode === 'roleMismatch' ? t('auth.roleMismatch') : result.error
        );
        return;
      }

      setSuccessMsg(t('auth.loginSuccess'));
      setTimeout(() => {
        navigate(result.redirectPath);
      }, 600);
    }, 350);
  };

  return (
    <motion.div
      className="ks-auth-page"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="ks-login-card">
        <div className="ks-login-visual">
          <div className="ks-login-visual__brand">
            <span className="ks-login-visual__icon" aria-hidden="true">
              <Sprout size={20} />
            </span>
            <span>KisanSetu</span>
          </div>
          <h1 className="ks-login-visual__title">{t('auth.welcomeBack')} {t('auth.welcomeTo')}</h1>
          <p className="ks-login-visual__subtitle">
            {t('pages.login.subtitle')}
          </p>
        </div>

        <div className="ks-login-form-wrap">
          <div className="ks-login-form__header">
            <h2>{t('auth.signIn')}</h2>
            <p className="ks-section__subtitle">
              {t('pages.login.demoSubtitle')}
            </p>
          </div>

          <details className="ks-login-demo-admin" aria-label={t('auth.demoAccounts')}>
            <summary>{t('auth.demoAccounts')}</summary>
            <div className="ks-login-demo-admin__copy">
              {DEMO_CREDENTIALS.map((item) => <p key={item.role}><strong>{t(DEMO_ROLE_KEYS[item.role] || item.role)}</strong> · {item.email} · {t('auth.passwordLabel')}: {item.password}</p>)}
            </div>
          </details>
          <form className="ks-login-form" onSubmit={handleSubmit} noValidate>
            {authError && (
              <ErrorMessage message={authError} type="error" />
            )}
            {successMsg && (
              <ErrorMessage message={successMsg} type="success" />
            )}

            <div className="ks-login-role">
              <label htmlFor="login-role" className="ks-input-label">
                {t('auth.accountType')}
              </label>
              <select
                id="login-role"
                className={`ks-input-field${errors.role ? ' ks-input-field--error' : ''}`}
                value={selectedRole}
                onChange={(event) => {
                  setSelectedRole(event.target.value);
                  setErrors((previous) => ({ ...previous, role: '' }));
                  setAuthError('');
                }}
                aria-invalid={Boolean(errors.role)}
                required
              >
                <option value="">{t('auth.selectRole')}</option>
                <option value="farmer">{t('auth.roleFarmer')}</option>
                <option value="customer">{t('auth.roleCustomerLogin')}</option>
                <option value="bulk">{t('auth.roleBulk')}</option>
                <option value="admin">{t('auth.roleAdmin')}</option>
              </select>
              {errors.role && <span className="ks-input-error">{errors.role}</span>}
              <p className="ks-login-role__hint">{t('auth.loginRoleHint')}</p>
            </div>

            <Input
              id="login-identifier"
              label={t('auth.emailOrMobile')}
              type="text"
              placeholder={t('pages.login.identifierPlaceholder')}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              error={errors.identifier}
            />

            <div className="ks-password-wrap">
              <Input
                id="login-password"
                label={t('auth.password')}
                type={showPassword ? 'text' : 'password'}
                placeholder={t('pages.login.passwordPlaceholder')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
              />
              <button
                type="button"
                className="ks-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? t('pages.login.hidePassword') : t('pages.login.showPassword')}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="ks-login-options">
              <label className="ks-checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>{t('pages.login.remember')}</span>
              </label>

              <button
                type="button"
                className="ks-forgot-link"
                onClick={() => {
                  setShowForgot((prev) => !prev);
                  setForgotError('');
                  setForgotSuccess('');
                }}
              >
                {t('auth.forgotPassword')}
              </button>
            </div>

            {showForgot && (
              <div className="ks-login-forgot-box" style={{ padding: '12px', border: '1px solid var(--color-border)', borderRadius: '8px', marginBottom: '12px', display: 'grid', gap: '8px' }}>
                <Input
                  id="forgot-email"
                  label={t('auth.emailAddress')}
                  type="email"
                  placeholder="you@example.com"
                  value={forgotEmail}
                  onChange={(e) => {
                    setForgotEmail(e.target.value);
                    setForgotError('');
                    setForgotSuccess('');
                  }}
                  error={forgotError}
                />
                {forgotSuccess && <ErrorMessage message={forgotSuccess} type="success" />}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (!validateRequired(forgotEmail) || !validateEmail(forgotEmail)) {
                      setForgotError(t('auth.invalidEmail'));
                      return;
                    }
                    setForgotSuccess(t('auth.demoResetMessage').replace('{email}', forgotEmail.trim()));
                  }}
                >
                  {t('auth.sendDemoResetLink')}
                </Button>
              </div>
            )}

            <Button type="submit" variant="primary" loading={loading}>
              {t('auth.signIn')}
            </Button>
          </form>

          <div className="ks-login-footer">
            {t('auth.noAccount')} <Link to="/register">{t('auth.createAccountLink')}</Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default Login;
