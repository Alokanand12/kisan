import { useEffect, useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { ErrorMessage } from '../common/ErrorMessage';
import { validateEmail, validateMobile, validateRequired } from '../../utils/validation';
import { getStorageItem, setStorageItem } from '../../utils/storage';
import { FARMER_VERIFICATION_STORAGE_KEY } from '../../constants/platformFees';

function getVerificationKey(user) {
  return String(user?.id || user?.email || user?.fullName || 'demo-farmer').toLowerCase();
}

function FarmerProfile({ user, onSaveProfile }) {
  const { user: authUser } = useAuth();
  const activeUser = authUser || user;
  const verificationKey = getVerificationKey(activeUser);

  const [form, setForm] = useState({
    fullName: activeUser?.fullName || activeUser?.name || '',
    email: activeUser?.email || '',
    mobile: activeUser?.mobile || '',
    farmName: activeUser?.farmName || '',
    state: activeUser?.state || '',
    district: activeUser?.district || '',
    village: activeUser?.village || '',
    farmingCategory: activeUser?.farmingCategory || 'Vegetables',
  });
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  const [verification, setVerification] = useState(() => {
    const all = getStorageItem(FARMER_VERIFICATION_STORAGE_KEY, {});
    return all?.[verificationKey] || {
      mobileVerified: false,
      bankLinked: false,
      farmDetailsAdded: Boolean(form.farmName && form.village),
    };
  });

  const isFullyVerified = Boolean(
    verification.mobileVerified && verification.bankLinked && verification.farmDetailsAdded,
  );

  useEffect(() => {
    const all = getStorageItem(FARMER_VERIFICATION_STORAGE_KEY, {});
    const next = {
      ...(all && typeof all === 'object' ? all : {}),
      [verificationKey]: {
        ...verification,
        verified: isFullyVerified,
        farmerName: form.fullName,
      },
    };
    setStorageItem(FARMER_VERIFICATION_STORAGE_KEY, next);
  }, [verification, verificationKey, isFullyVerified, form.fullName]);

  const toggleStep = (stepKey) => {
    setVerification((prev) => ({ ...prev, [stepKey]: !prev[stepKey] }));
  };

  const handleChange = (field) => (e) => {
    setSaved(false);
    setErrors((prev) => ({ ...prev, [field]: '' }));
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!validateRequired(form.fullName)) nextErrors.fullName = 'Full name is required.';
    if (!validateEmail(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (!validateMobile(form.mobile)) nextErrors.mobile = 'Enter a valid 10-digit mobile number.';
    if (!validateRequired(form.farmName)) nextErrors.farmName = 'Farm name is required.';
    if (!validateRequired(form.state)) nextErrors.state = 'State is required.';
    if (!validateRequired(form.district)) nextErrors.district = 'District is required.';
    if (!validateRequired(form.village)) nextErrors.village = 'Village is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const ok = Boolean(onSaveProfile(form));
    setSaved(ok);
    if (ok) {
      setVerification((prev) => ({ ...prev, farmDetailsAdded: true }));
    }
  };

  const verificationSteps = [
    { key: 'mobileVerified', label: 'Mobile verified', desc: 'Demo OTP confirmation (no real SMS sent).' },
    { key: 'bankLinked', label: 'Bank linked', desc: 'Demo payout link toggle (no account number collected).' },
    { key: 'farmDetailsAdded', label: 'Farm / FPO details added', desc: 'Auto-checked when you save your farm profile.' },
  ];

  return (
    <div className="ks-fd-stack">
      <section className="ks-fd-panel" aria-label="Farmer verification status">
        <div className="ks-fd-panel__header">
          <div>
            <h3>
              <ShieldCheck size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              Farmer Verification (Demo)
            </h3>
            <p className="ks-fd-muted">Complete all 3 steps to earn the Verified Farmer badge. No Aadhaar or sensitive ID is collected.</p>
          </div>
          {isFullyVerified ? (
            <span className="ks-fd-badge ks-fd-badge--success" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <CheckCircle2 size={14} aria-hidden="true" /> Verified Farmer
            </span>
          ) : (
            <span className="ks-fd-badge ks-fd-badge--low">Verification in progress</span>
          )}
        </div>
        <div style={{ display: 'grid', gap: '10px' }}>
          {verificationSteps.map((step) => {
            const checked = Boolean(verification[step.key]);
            return (
              <label
                key={step.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: '1px solid var(--color-border)',
                  background: checked ? 'var(--color-light-green, #e8f2e9)' : 'var(--color-bg, #f4f3e8)',
                  cursor: 'pointer',
                }}
              >
                <span>
                  <strong style={{ display: 'block', fontSize: '0.9rem' }}>{step.label}</strong>
                  <small className="ks-fd-muted">{step.desc}</small>
                </span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleStep(step.key)}
                  aria-label={step.label}
                />
              </label>
            );
          })}
        </div>
      </section>

      <div className="ks-fd-panel">
        <div className="ks-fd-panel__header">
          <div>
            <h3>Farmer Profile</h3>
            <p className="ks-fd-muted">Update your farm and contact details (saved in localStorage).</p>
          </div>
        </div>

        <form className="ks-fd-form" onSubmit={handleSubmit}>
          {saved && (
            <ErrorMessage message="Profile updated and saved to localStorage!" type="success" />
          )}

          <div className="ks-fd-form-grid">
            <Input
              id="prof-name"
              label="Full name"
              value={form.fullName}
              onChange={handleChange('fullName')}
              error={errors.fullName}
            />
            <Input
              id="prof-farm"
              label="Farm name"
              value={form.farmName}
              onChange={handleChange('farmName')}
              error={errors.farmName}
            />
          </div>

          <div className="ks-fd-form-grid">
            <Input
              id="prof-email"
              label="Email"
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
            />
            <Input
              id="prof-mobile"
              label="Mobile number"
              type="tel"
              value={form.mobile}
              onChange={handleChange('mobile')}
              error={errors.mobile}
            />
          </div>

          <div className="ks-fd-form-grid ks-fd-form-grid--3">
            <Input
              id="prof-state"
              label="State"
              value={form.state}
              onChange={handleChange('state')}
              error={errors.state}
            />
            <Input
              id="prof-district"
              label="District"
              value={form.district}
              onChange={handleChange('district')}
              error={errors.district}
            />
            <Input
              id="prof-village"
              label="Village"
              value={form.village}
              onChange={handleChange('village')}
              error={errors.village}
            />
          </div>

          <div className="ks-select-group">
            <label htmlFor="prof-cat" className="ks-input-label">
              Primary farming category
            </label>
            <select
              id="prof-cat"
              className="ks-select-field"
              value={form.farmingCategory}
              onChange={handleChange('farmingCategory')}
            >
              <option value="Vegetables">Vegetables</option>
              <option value="Fruits">Fruits</option>
              <option value="Grains">Grains</option>
              <option value="Pulses">Pulses</option>
              <option value="Spices">Spices</option>
              <option value="Dairy Products">Dairy Products</option>
            </select>
          </div>

          <div>
            <Button type="submit" variant="primary">
              Save profile
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default FarmerProfile;
