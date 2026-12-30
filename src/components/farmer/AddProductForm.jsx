import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { validateRequired, validatePrice, validateImageFile } from '../../utils/validation';
import { safeCreateObjectURL, safeRevokeObjectURL } from '../../utils/safeImage';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { ErrorMessage } from '../common/ErrorMessage';

const INITIAL_STATE = {
  name: '',
  category: 'Vegetables',
  pricePerKg: '',
  quantity: '',
  unit: 'kg',
  state: '',
  district: '',
  village: '',
  description: '',
  harvestDate: '',
  farmingMethod: '',
  fertilizerUsed: '',
  certification: '',
  batchNumber: '',
  packingDate: '',
  image: '',
};

function getProductFormState(editingProduct) {
  if (!editingProduct) return { ...INITIAL_STATE };

  const [village = '', district = '', state = ''] = (editingProduct.location || '')
    .split(',')
    .map((part) => part.trim());

  return {
    name: editingProduct.name || '',
    category: editingProduct.category || 'Vegetables',
    pricePerKg: editingProduct.pricePerUnit ?? editingProduct.pricePerKg ?? '',
    quantity: editingProduct.quantity ?? '',
    unit: editingProduct.unit || 'kg',
    state: editingProduct.state || state,
    district: editingProduct.district || district,
    village: editingProduct.village || village,
    description: editingProduct.description || '',
    harvestDate: editingProduct.harvestDate || '',
    farmingMethod: editingProduct.farmingMethod || '',
    fertilizerUsed: editingProduct.fertilizerUsed || '',
    certification: editingProduct.certification || '',
    batchNumber: editingProduct.batchNumber || '',
    packingDate: editingProduct.packingDate || '',
    image: editingProduct.image || '',
  };
}

function AddProductForm({ editingProduct, farmerName, onSave, onCancel }) {
  const [form, setForm] = useState(() => getProductFormState(editingProduct));
  const [previewUrl, setPreviewUrl] = useState(() => editingProduct?.image || '');
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    return () => {
      safeRevokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleChange = (field) => (e) => {
    setErrors(prev => ({ ...prev, [field]: '' }));
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setErrors({ image: validation.error });
      return;
    }

    // Temporary preview using safe object URL
    const objectUrl = safeCreateObjectURL(file);
    setPreviewUrl(objectUrl);

    // Persistable data URL for localStorage survival across page reloads
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result }));
      }
    };
    reader.onerror = () => {
      setErrors((previous) => ({ ...previous, image: 'Image could not be read. Please choose another file.' }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const nextErrors = {};
    if (!validateRequired(form.name)) nextErrors.name = 'Product name is required.';
    if (!validateRequired(form.pricePerKg) || !validatePrice(Number(form.pricePerKg))) {
      nextErrors.pricePerKg = 'Enter a valid price.';
    }
    if (!validateRequired(form.quantity) || !Number.isFinite(Number(form.quantity)) || Number(form.quantity) < 0) {
      nextErrors.quantity = 'Enter a valid quantity (zero or more).';
    }
    if (!validateRequired(form.state)) nextErrors.state = 'State is required.';
    if (!validateRequired(form.district)) nextErrors.district = 'District is required.';
    if (!validateRequired(form.village)) nextErrors.village = 'Village is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccessMsg('');
    if (!validate()) return;

    const locationParts = [form.village, form.district, form.state]
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      category: form.category,
      pricePerUnit: Number(form.pricePerKg),
      pricePerKg: Number(form.pricePerKg),
      quantity: Number(form.quantity),
      unit: form.unit,
      state: form.state.trim(),
      district: form.district.trim(),
      village: form.village.trim(),
      location: locationParts.join(', '),
      description: form.description.trim(),
      harvestDate: form.harvestDate,
      farmingMethod: form.farmingMethod.trim(),
      fertilizerUsed: form.fertilizerUsed.trim(),
      certification: form.certification.trim(),
      batchNumber: form.batchNumber.trim(),
      packingDate: form.packingDate,
      organic: form.farmingMethod.toLowerCase() === 'organic',
      farmerName: farmerName || '',
      image: form.image || '',
    };

    onSave(payload);
    setSuccessMsg(
      editingProduct
        ? 'Product updated successfully!'
        : 'Product added to your listings!'
    );

    if (!editingProduct) {
      setForm(INITIAL_STATE);
      setPreviewUrl('');
    }
  };

  return (
    <div className="ks-fd-panel">
      <div className="ks-fd-panel__header">
        <div>
          <h3 id="farmer-product-form-title">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
          <p className="ks-fd-muted">
            List your farm produce with transparent pricing and harvest details.
          </p>
        </div>
        {editingProduct && (
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>

      <form className="ks-fd-form" onSubmit={handleSubmit} noValidate>
        {successMsg && (
          <ErrorMessage message={successMsg} type="success" />
        )}

        <div className="ks-fd-form-grid">
          <Input
            id="prod-name"
            label="Product name"
            placeholder="e.g. Fresh Tomatoes"
            value={form.name}
            onChange={handleChange('name')}
            error={errors.name}
          />

          <div className="ks-select-group">
            <label htmlFor="prod-category" className="ks-input-label">
              Category
            </label>
            <select
              id="prod-category"
              className="ks-select-field"
              value={form.category}
              onChange={handleChange('category')}
            >
              <option value="Vegetables">Vegetables</option>
              <option value="Fruits">Fruits</option>
              <option value="Grains">Grains</option>
              <option value="Pulses">Pulses</option>
              <option value="Spices">Spices</option>
              <option value="Dairy Products">Dairy Products</option>
            </select>
          </div>
        </div>

        <div className="ks-fd-form-grid ks-fd-form-grid--3">
          <Input
            id="prod-price"
            label="Price per Unit (₹)"
            type="number"
            placeholder="e.g. 35"
            value={form.pricePerKg}
            onChange={handleChange('pricePerKg')}
            error={errors.pricePerKg}
          />
          <Input
            id="prod-qty"
            label="Available Quantity"
            type="number"
            placeholder="e.g. 200"
            value={form.quantity}
            onChange={handleChange('quantity')}
            error={errors.quantity}
          />
          <div className="ks-select-group">
            <label htmlFor="prod-unit" className="ks-input-label">
              Unit
            </label>
            <select
              id="prod-unit"
              className="ks-select-field"
              value={form.unit}
              onChange={handleChange('unit')}
            >
              <option value="kg">kg</option>
              <option value="quintal">quintal</option>
              <option value="litre">litre</option>
              <option value="dozen">dozen</option>
              <option value="bunch">bunch</option>
              <option value="piece">piece</option>
            </select>
          </div>
        </div>

        <div className="ks-fd-form-grid ks-fd-form-grid--3">
          <Input
            id="prod-state"
            label="State"
            placeholder="e.g. Maharashtra"
            value={form.state}
            onChange={handleChange('state')}
            error={errors.state}
          />
          <Input
            id="prod-district"
            label="District"
            placeholder="e.g. Nashik"
            value={form.district}
            onChange={handleChange('district')}
            error={errors.district}
          />
          <Input
            id="prod-village"
            label="Village"
            placeholder="e.g. Pimpalgaon"
            value={form.village}
            onChange={handleChange('village')}
            error={errors.village}
          />
        </div>

        <div className="ks-fd-form-grid">
          <Input
            id="prod-harvest"
            label="Harvest Date"
            type="date"
            value={form.harvestDate}
            onChange={handleChange('harvestDate')}
          />

          <div className="ks-select-group">
            <label htmlFor="prod-image-upload" className="ks-input-label">
              Product Image
            </label>
            {errors.image && <ErrorMessage message={errors.image} type="error" />}
            <label htmlFor="prod-image-upload" className="ks-fd-upload-box">
              <Upload size={16} aria-hidden="true" />
              <span>Upload product photo</span>
              <input
                id="prod-image-upload"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                hidden
              />
            </label>
          </div>
        </div>

        {previewUrl && (
          <div className="ks-fd-preview">
            <img src={previewUrl} alt="Product preview" />
          </div>
        )}

        <div className="ks-fd-form-grid ks-fd-form-grid--3">
          <div className="ks-select-group">
            <label htmlFor="prod-farming-method" className="ks-input-label">
              Farming Method (optional)
            </label>
            <select
              id="prod-farming-method"
              className="ks-select-field"
              value={form.farmingMethod}
              onChange={handleChange('farmingMethod')}
            >
              <option value="">Select method</option>
              <option value="Organic">Organic</option>
              <option value="Natural">Natural</option>
              <option value="Conventional">Conventional</option>
            </select>
          </div>
          <Input
            id="prod-fertilizer"
            label="Fertilizer / Pesticide Used (optional)"
            placeholder="e.g. Vermicompost, Neem oil"
            value={form.fertilizerUsed}
            onChange={handleChange('fertilizerUsed')}
          />
          <Input
            id="prod-certification"
            label="Certification (optional)"
            placeholder="e.g. India Organic / NPOP"
            value={form.certification}
            onChange={handleChange('certification')}
          />
        </div>

        <div className="ks-fd-form-grid">
          <Input
            id="prod-batch"
            label="Batch / Lot Number (optional)"
            placeholder="e.g. LOT-2026-041"
            value={form.batchNumber}
            onChange={handleChange('batchNumber')}
          />
          <Input
            id="prod-packing-date"
            label="Packing Date (optional)"
            type="date"
            value={form.packingDate}
            onChange={handleChange('packingDate')}
          />
        </div>

        <div className="ks-select-group">
          <label htmlFor="prod-desc" className="ks-input-label">
            Description
          </label>
          <textarea
            id="prod-desc"
            rows={3}
            className="ks-fd-textarea"
            placeholder="Describe quality, organic practices, or packaging..."
            value={form.description}
            onChange={handleChange('description')}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {editingProduct ? 'Save changes' : 'Add product'}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default AddProductForm;
