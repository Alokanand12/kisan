import { useMemo, useState } from 'react';
import {
  Database,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { formatForecastDate, formatForecastNumber } from '../../utils/ai/forecastHelpers.js';
import './DemandRecordsManager.css';

const CUSTOM_TAB = 'custom';
const SAMPLE_TAB = 'sample';

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function createEmptyForm(crops) {
  return {
    cropId: crops[0]?.id ?? '',
    marketLocation: '',
    date: getTodayDate(),
    historicalDemand: '',
    availableQuantity: '',
    marketPrice: '',
    season: '',
  };
}

function isValidCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function parseNonNegativeNumber(value) {
  if (String(value).trim() === '') return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function DemandRecordsManager({
  records,
  crops,
  onAddRecord,
  onUpdateRecord,
  onRemoveRecord,
}) {
  const [activeTab, setActiveTab] = useState(CUSTOM_TAB);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => createEmptyForm(crops));
  const [feedback, setFeedback] = useState(null);

  const customRecords = records.filter((record) => !record.isSeed);
  const sampleRecords = records.filter((record) => record.isSeed);
  const editingRecord = customRecords.find((record) => record.id === editingId);
  const cropOptions = useMemo(() => {
    if (editingRecord && !crops.some((crop) => crop.id === editingRecord.cropId)) {
      return [{
        id: editingRecord.cropId,
        name: editingRecord.cropName,
        unit: editingRecord.unit,
        category: editingRecord.category,
      }, ...crops];
    }
    return crops;
  }, [crops, editingRecord]);
  const visibleRecords = useMemo(() => {
    const source = activeTab === CUSTOM_TAB ? customRecords : sampleRecords;
    const query = search.trim().toLowerCase();
    return source
      .filter((record) => !query || [
        record.cropName,
        record.marketLocation,
        record.date,
        record.season,
      ].some((value) => String(value ?? '').toLowerCase().includes(query)))
      .sort((left, right) => String(right.date || right.week || '')
        .localeCompare(String(left.date || left.week || '')));
  }, [activeTab, customRecords, sampleRecords, search]);

  const openNewForm = () => {
    setEditingId(null);
    setForm(createEmptyForm(crops));
    setFeedback(null);
    setFormOpen(true);
  };

  const openEditForm = (record) => {
    setEditingId(record.id);
    setForm({
      cropId: record.cropId,
      marketLocation: record.marketLocation,
      date: isValidCalendarDate(record.date) ? record.date : '',
      historicalDemand: String(record.historicalDemand),
      availableQuantity: String(record.availableQuantity),
      marketPrice: String(record.marketPrice),
      season: record.season,
    });
    setFeedback(null);
    setFormOpen(true);
  };

  const closeForm = (preserveFeedback = false) => {
    setFormOpen(false);
    setEditingId(null);
    setForm(createEmptyForm(crops));
    if (!preserveFeedback) setFeedback(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const selectedCrop = cropOptions.find((crop) => crop.id === form.cropId);
    const demand = parseNonNegativeNumber(form.historicalDemand);
    const availableQuantity = parseNonNegativeNumber(form.availableQuantity);
    const marketPrice = parseNonNegativeNumber(form.marketPrice);

    if (!selectedCrop) {
      setFeedback({ type: 'error', text: 'Choose a crop from the list.' });
      return;
    }
    if (!form.marketLocation.trim() || form.marketLocation.trim().length > 120) {
      setFeedback({ type: 'error', text: 'Enter a market or location up to 120 characters.' });
      return;
    }
    if (!isValidCalendarDate(form.date) || form.date > getTodayDate()) {
      setFeedback({ type: 'error', text: 'Choose a valid observation date that is not in the future.' });
      return;
    }
    if (demand === null || availableQuantity === null || marketPrice === null) {
      setFeedback({ type: 'error', text: 'Demand, available quantity, and market price must be valid non-negative numbers.' });
      return;
    }
    if (!form.season.trim() || form.season.trim().length > 40) {
      setFeedback({ type: 'error', text: 'Enter a season up to 40 characters.' });
      return;
    }

    const record = {
      cropId: selectedCrop.id,
      cropName: selectedCrop.name,
      category: selectedCrop.category,
      unit: selectedCrop.unit,
      marketLocation: form.marketLocation.trim(),
      date: form.date,
      week: '',
      historicalDemand: demand,
      availableQuantity,
      marketPrice,
      season: form.season.trim(),
    };

    try {
      const result = editingId
        ? onUpdateRecord(editingId, record)
        : onAddRecord(record);
      if (!result.success) {
        setFeedback({ type: 'error', text: result.error || 'The record could not be saved.' });
        return;
      }
      setFeedback({
        type: 'success',
        text: editingId ? 'Demand record updated.' : 'Demand record added.',
      });
      closeForm(true);
    } catch (error) {
      console.error('Could not save demand record:', error);
      setFeedback({ type: 'error', text: 'Storage could not save this record. Your existing records were left unchanged.' });
    }
  };

  const handleDelete = (record) => {
    if (!window.confirm(`Delete your ${record.cropName} demand record from ${formatForecastDate(record.date)}?`)) {
      return;
    }
    try {
      const result = onRemoveRecord(record.id);
      if (!result.success) {
        setFeedback({ type: 'error', text: result.error || 'The record could not be deleted.' });
        return;
      }
      setFeedback({ type: 'success', text: 'Demand record deleted.' });
      if (editingId === record.id) closeForm(true);
    } catch (error) {
      console.error('Could not delete demand record:', error);
      setFeedback({ type: 'error', text: 'Storage could not delete this record. Your existing records were left unchanged.' });
    }
  };

  const renderRecord = (record) => (
    <article className="demand-records__card" key={record.id}>
      <div className="demand-records__card-heading">
        <div>
          <div className="demand-records__badges">
            <span className={record.isSeed
              ? 'demand-records__source demand-records__source--sample'
              : 'demand-records__source demand-records__source--custom'}
            >
              {record.isSeed ? 'Sample data · Read-only' : 'Your record'}
            </span>
            <span className="demand-records__season">{record.season}</span>
          </div>
          <h3>{record.cropName}</h3>
          <p>{record.marketLocation}</p>
        </div>
        <time dateTime={isValidCalendarDate(record.date) ? record.date : undefined}>
          {formatForecastDate(record.date || record.week)}
        </time>
      </div>
      <dl className="demand-records__metrics">
        <div>
          <dt>Observed demand</dt>
          <dd>{formatForecastNumber(record.historicalDemand, 1)} {record.unit}</dd>
        </div>
        <div>
          <dt>Available quantity</dt>
          <dd>{formatForecastNumber(record.availableQuantity, 1)} {record.unit}</dd>
        </div>
        <div>
          <dt>Sample market price</dt>
          <dd>₹{formatForecastNumber(record.marketPrice, 2)} / {record.marketPriceUnit || record.unit}</dd>
        </div>
      </dl>
      {!record.isSeed && (
        <div className="demand-records__actions">
          <button type="button" onClick={() => openEditForm(record)}>
            <Pencil size={15} aria-hidden="true" />
            Edit
          </button>
          <button
            type="button"
            className="demand-records__delete"
            onClick={() => handleDelete(record)}
          >
            <Trash2 size={15} aria-hidden="true" />
            Delete
          </button>
        </div>
      )}
    </article>
  );

  return (
    <section className="demand-records" aria-labelledby="demand-records-title">
      <div className="demand-records__header">
        <div>
          <span className="demand-records__eyebrow">
            <Database size={15} aria-hidden="true" />
            Local demand history
          </span>
          <h2 id="demand-records-title">Demand records</h2>
          <p>Add or maintain observations used by the forecast. Sample rows are read-only.</p>
        </div>
        <button type="button" className="demand-records__add" onClick={openNewForm}>
          <Plus size={17} aria-hidden="true" />
          Add record
        </button>
      </div>

      {feedback && (
        <p
          className={`demand-records__feedback demand-records__feedback--${feedback.type}`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          {feedback.text}
        </p>
      )}

      {formOpen && (
        <form className="demand-records__form" onSubmit={handleSubmit}>
          <div className="demand-records__form-heading">
            <div>
              <h3>{editingId ? 'Edit demand record' : 'Add demand record'}</h3>
              <p>Enter an observed value. Future dates and invalid quantities are not accepted.</p>
            </div>
            <button type="button" className="demand-records__close" onClick={closeForm} aria-label="Close form">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="demand-records__fields">
            <label>
              Crop
              <select
                required
                value={form.cropId}
                onChange={(event) => setForm((current) => ({ ...current, cropId: event.target.value }))}
              >
                <option value="">Select a crop</option>
                {cropOptions.map((crop) => (
                  <option value={crop.id} key={crop.id}>{crop.name} ({crop.unit})</option>
                ))}
              </select>
            </label>
            <label>
              Market / location
              <input
                required
                maxLength={120}
                value={form.marketLocation}
                onChange={(event) => setForm((current) => ({ ...current, marketLocation: event.target.value }))}
                placeholder="e.g. Azadpur Mandi, Delhi"
              />
            </label>
            <label>
              Observation date
              <input
                required
                type="date"
                max={getTodayDate()}
                value={form.date}
                onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
              />
            </label>
            <label>
              Observed demand
              <input
                required
                type="number"
                min="0"
                step="any"
                value={form.historicalDemand}
                onChange={(event) => setForm((current) => ({ ...current, historicalDemand: event.target.value }))}
                placeholder="Quantity"
              />
            </label>
            <label>
              Available quantity
              <input
                required
                type="number"
                min="0"
                step="any"
                value={form.availableQuantity}
                onChange={(event) => setForm((current) => ({ ...current, availableQuantity: event.target.value }))}
                placeholder="Quantity"
              />
            </label>
            <label>
              Market price (₹ per unit)
              <input
                required
                type="number"
                min="0"
                step="any"
                value={form.marketPrice}
                onChange={(event) => setForm((current) => ({ ...current, marketPrice: event.target.value }))}
                placeholder="Price"
              />
            </label>
            <label>
              Season
              <input
                required
                maxLength={40}
                value={form.season}
                onChange={(event) => setForm((current) => ({ ...current, season: event.target.value }))}
                placeholder="e.g. Rabi"
              />
            </label>
          </div>
          <div className="demand-records__form-actions">
            <button type="submit" className="demand-records__save">
              {editingId ? 'Save changes' : 'Add record'}
            </button>
            <button type="button" className="demand-records__cancel" onClick={closeForm}>Cancel</button>
          </div>
        </form>
      )}

      <div className="demand-records__toolbar">
        <div className="demand-records__tabs" role="tablist" aria-label="Demand record source">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === CUSTOM_TAB}
            className={activeTab === CUSTOM_TAB ? 'demand-records__tab demand-records__tab--active' : 'demand-records__tab'}
            onClick={() => setActiveTab(CUSTOM_TAB)}
          >
            My records <span>{customRecords.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === SAMPLE_TAB}
            className={activeTab === SAMPLE_TAB ? 'demand-records__tab demand-records__tab--active' : 'demand-records__tab'}
            onClick={() => setActiveTab(SAMPLE_TAB)}
          >
            Sample data <span>{sampleRecords.length}</span>
          </button>
        </div>
        <label className="demand-records__search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search crop or market"
            aria-label="Search demand records"
          />
        </label>
      </div>

      <div className="demand-records__list" role="tabpanel">
        {visibleRecords.length ? visibleRecords.map(renderRecord) : (
          <div className="demand-records__empty" role="status">
            <Database size={23} aria-hidden="true" />
            <strong>
              {search
                ? 'No records match this search.'
                : activeTab === CUSTOM_TAB
                  ? 'No custom demand records yet.'
                  : 'No sample records are available.'}
            </strong>
            <p>
              {search
                ? 'Try another crop, market, or location.'
                : activeTab === CUSTOM_TAB
                  ? 'Add an observed record to include it in local forecasts. Existing sample records remain unchanged.'
                  : 'Sample records are kept separate from records you add.'}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default DemandRecordsManager;
