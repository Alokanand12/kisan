import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { ErrorMessage } from '../common/ErrorMessage';
import { validateEmail, validateMobile, validateRequired } from '../../utils/validation';

function FarmerProfile({ user, onSaveProfile }) {
  const { user: authUser } = useAuth();

  const [form, setForm] = useState({
    fullName: authUser?.fullName || user?.fullName || user?.name || '',
    email: authUser?.email || user?.email || '',
    mobile: authUser?.mobile || user?.mobile || '',
    farmName: authUser?.farmName || user?.farmName || '',
    state: authUser?.state || user?.state || '',
    district: authUser?.district || user?.district || '',
    village: authUser?.village || user?.village || '',
    farmingCategory: authUser?.farmingCategory || user?.farmingCategory || 'Vegetables',
  });
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  const handleChange = (field) => (e) => {
    setSaved(false);
    setErrors(prev => ({ ...prev, [field]: '' }));
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!validateRequired(form.fullName)) {
      nextErrors.fullName = 'Full name is required.';
    }

    if (!validateEmail(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!validateMobile(form.mobile)) {
      nextErrors.mobile = 'Enter a valid 10-digit mobile number.';
    }

    if (!validateRequired(form.farmName)) {
      nextErrors.farmName = 'Farm name is required.';
    }

    if (!validateRequired(form.state)) {
      nextErrors.state = 'State is required.';
    }

    if (!validateRequired(form.district)) {
      nextErrors.district = 'District is required.';
    }

    if (!validateRequired(form.village)) {
      nextErrors.village = 'Village is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaved(Boolean(onSaveProfile(form)));
  };

  return (
    <div className="ks-fd-panel">
      <div className="ks-fd-panel__header">
        <div>
          <h3>Farmer Profile</h3>
          <p className="ks-fd-muted">
            Update your farm and contact details (saved in localStorage).
          </p>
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
          <label htmlFor="prof-category" className="ks-input-label">
            Farming category
          </label>
          <select
            id="prof-category"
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
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  );
}

export default FarmerProfile;
