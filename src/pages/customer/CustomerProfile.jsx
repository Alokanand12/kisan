import { motion } from 'framer-motion';
import { useState, useContext } from 'react';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Camera,
  Save,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { ErrorMessage } from '../../components/common/ErrorMessage';
import { validateEmail, validateMobile, validateRequired } from '../../utils/validation';

export default function CustomerProfile() {
  const { user, updateProfile, changePassword } = useContext(AuthContext);
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({
    name: user?.fullName || user?.name || '',
    email: user?.email || '',
    phone: user?.mobile || user?.phone || '',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [profileErrors, setProfileErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleProfileChange = (field) => (e) => {
    setProfileErrors(prev => ({ ...prev, [field]: '' }));
    setProfileForm(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handlePasswordChange = (field) => (e) => {
    setPasswordErrors(prev => ({ ...prev, [field]: '' }));
    setPasswordForm(prev => ({ ...prev, [field]: e.target.value }));
  };

  const validateProfile = () => {
    const nextErrors = {};

    if (!validateRequired(profileForm.name)) {
      nextErrors.name = t('register.fullNameRequired');
    }

    if (!validateEmail(profileForm.email)) {
      nextErrors.email = t('register.invalidEmail');
    }

    if (profileForm.phone && !validateMobile(profileForm.phone)) {
      nextErrors.phone = t('register.invalidMobile');
    }

    setProfileErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validatePassword = () => {
    const nextErrors = {};

    if (!validateRequired(passwordForm.currentPassword)) {
      nextErrors.currentPassword = 'Current password is required';
    }

    if (!validateRequired(passwordForm.newPassword)) {
      nextErrors.newPassword = 'New password is required';
    } else if (passwordForm.newPassword.length < 8) {
      nextErrors.newPassword = 'Password must be at least 8 characters';
    }

    if (!validateRequired(passwordForm.confirmPassword)) {
      nextErrors.confirmPassword = 'Please confirm your new password';
    } else if (passwordForm.confirmPassword !== passwordForm.newPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setPasswordErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSuccess(false);
    if (!validateProfile()) return;

    setIsSaving(true);
    try {
      await updateProfile({
        ...profileForm,
        fullName: profileForm.name,
        mobile: profileForm.phone,
      });
      setProfileSuccess(true);
    } catch (error) {
      setProfileErrors({ submit: error.message || 'Failed to update profile' });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordSuccess(false);
    if (!validatePassword()) return;

    setIsSaving(true);
    try {
      await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordSuccess(true);
    } catch (error) {
      setPasswordErrors({ submit: error.message || 'Failed to change password' });
    } finally {
      setIsSaving(false);
    }
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="customer-profile">
      <div className="section-header">
        <div>
          <h2 className="section-title">My Profile</h2>
          <p className="section-subtitle">Manage your personal information and security</p>
        </div>
      </div>

      <motion.div
        className="profile-layout"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Profile Sidebar */}
        <aside className="profile-sidebar">
          <div className="profile-avatar-section">
            <div className="avatar-large" style={{ fontSize: '64px' }}>
              {user?.avatar || getInitials(user?.name || 'User')}
            </div>
            <button className="btn-secondary btn-avatar-edit">
              <Camera size={16} /> Change Photo
            </button>
            <p className="avatar-hint">JPG, PNG up to 5MB</p>
          </div>
          <div className="profile-user-info">
            <h3>{user?.name || 'User'}</h3>
            <p className="user-email">{user?.email || 'email@example.com'}</p>
            <p className="user-member-since">
              Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : '2024'}
            </p>
          </div>
          <nav className="profile-nav">
            <button
              className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <User size={18} />
              <span>Profile Information</span>
            </button>
            <button
              className={`nav-item ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              <Lock size={18} />
              <span>Password & Security</span>
            </button>
          </nav>
        </aside>

        {/* Profile Content */}
        <main className="profile-content">
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSubmit} className="profile-form" noValidate>
              <div className="form-section">
                <h3>Personal Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <Input
                      id="profile-name"
                      label={t('register.fullName')}
                      type="text"
                      name="name"
                      value={profileForm.name}
                      onChange={handleProfileChange('name')}
                      error={profileErrors.name}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <Input
                      id="profile-email"
                      label={t('register.email')}
                      type="email"
                      name="email"
                      value={profileForm.email}
                      onChange={handleProfileChange('email')}
                      error={profileErrors.email}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <Input
                    id="profile-phone"
                    label="Phone Number"
                    type="tel"
                    name="phone"
                    value={profileForm.phone}
                    onChange={handleProfileChange('phone')}
                    error={profileErrors.phone}
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>
              </div>

              {profileErrors.submit && (
                <ErrorMessage message={profileErrors.submit} type="error" />
              )}
              {profileSuccess && (
                <ErrorMessage message="Profile updated successfully!" type="success" />
              )}

              <div className="form-actions">
                <Button type="submit" variant="primary" loading={isSaving}>
                  <Save size={16} />
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button type="button" variant="secondary" onClick={() => setProfileForm({ name: user?.fullName || user?.name || '', email: user?.email || '', phone: user?.mobile || user?.phone || '' })}>
                  Reset
                </Button>
              </div>
            </form>
          )}

          {activeTab === 'security' && (
            <form onSubmit={handlePasswordSubmit} className="profile-form" noValidate>
              <div className="form-section">
                <h3>Change Password</h3>
                <p className="form-section-hint">Your password must be at least 8 characters long.</p>

                <div className="form-group">
                  <label className="form-label">Current Password <span style={{ color: 'var(--color-error)' }}>*</span></label>
                  <div className="password-input-wrapper">
                    <Input
                      id="current-password"
                      type={showCurrentPassword ? 'text' : 'password'}
                      name="currentPassword"
                      value={passwordForm.currentPassword}
                      onChange={handlePasswordChange('currentPassword')}
                      error={passwordErrors.currentPassword}
                      required
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                    >
                      {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">New Password <span style={{ color: 'var(--color-error)' }}>*</span></label>
                  <div className="password-input-wrapper">
                    <Input
                      id="new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      name="newPassword"
                      value={passwordForm.newPassword}
                      onChange={handlePasswordChange('newPassword')}
                      error={passwordErrors.newPassword}
                      required
                      autoComplete="new-password"
                      minLength={8}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                    >
                      {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <div className="password-strength">
                    <div className="strength-bar">
                      <motion.div
                        className="strength-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${getPasswordStrength(passwordForm.newPassword) * 25}%` }}
                      />
                    </div>
                    <span className="strength-text">{getPasswordStrengthText(passwordForm.newPassword)}</span>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm New Password <span style={{ color: 'var(--color-error)' }}>*</span></label>
                  <div className="password-input-wrapper">
                    <Input
                      id="confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={passwordForm.confirmPassword}
                      onChange={handlePasswordChange('confirmPassword')}
                      error={passwordErrors.confirmPassword}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              {passwordErrors.submit && (
                <ErrorMessage message={passwordErrors.submit} type="error" />
              )}
              {passwordSuccess && (
                <ErrorMessage message="Password changed successfully!" type="success" />
              )}

              <div className="form-actions">
                <Button type="submit" variant="primary" loading={isSaving}>
                  <Save size={16} />
                  {isSaving ? 'Updating...' : 'Change Password'}
                </Button>
                <Button type="button" variant="secondary" onClick={() => setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })}>
                  Clear
                </Button>
              </div>
            </form>
          )}
        </main>
      </motion.div>
    </div>
  );
}

function getPasswordStrength(password) {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;
  return strength;
}

function getPasswordStrengthText(password) {
  if (!password) return '';
  const strength = getPasswordStrength(password);
  const texts = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];
  return texts[strength] || '';
}