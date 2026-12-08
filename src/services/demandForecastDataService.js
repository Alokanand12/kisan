import { getStorageItem, setStorageItem } from '../utils/storage.js';
import {
  DEMAND_FORECAST_STORAGE_VERSION,
  DEMAND_FORECAST_CROPS,
  DEMAND_FORECAST_DEFAULT_SETTINGS,
  DEMAND_FORECAST_SEED_RECORDS,
} from '../data/demandForecastHistory.js';

export const DEMAND_FORECAST_DATA_KEYS = {
  seedRecords: 'kisansetu_demand_forecast_seed_records',
  customRecords: 'kisansetu_demand_forecast_custom_records',
  settings: 'kisansetu_demand_forecast_settings',
  version: 'kisansetu_demand_forecast_storage_version',
};

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function toNonNegativeNumber(value) {
  if ((typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function isValidObservationDate(value) {
  if (!isNonEmptyString(value)) return false;
  const normalized = value.trim();
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalized);
  if (dateMatch) {
    const [, yearText, monthText, dayText] = dateMatch;
    const year = Number(yearText);
    const month = Number(monthText) - 1;
    const day = Number(dayText);
    const date = new Date(Date.UTC(year, month, day));
    return date.getUTCFullYear() === year
      && date.getUTCMonth() === month
      && date.getUTCDate() === day;
  }

  const weekMatch = /^(\d{4})-W(\d{2})$/i.exec(normalized);
  if (!weekMatch) return false;
  const year = Number(weekMatch[1]);
  const week = Number(weekMatch[2]);
  if (week < 1 || week > 53) return false;
  const januaryFourth = Date.UTC(year, 0, 4);
  const januaryFourthDay = new Date(januaryFourth).getUTCDay();
  const weekOneMonday = januaryFourth - ((januaryFourthDay + 6) % 7) * 24 * 60 * 60 * 1000;
  const weekThursday = new Date(weekOneMonday + (week - 1) * 7 * 24 * 60 * 60 * 1000 + 3 * 24 * 60 * 60 * 1000);
  return weekThursday.getUTCFullYear() === year;
}

function normalizeSettings(value) {
  const source = isPlainObject(value) ? value : {};
  const settings = { ...DEMAND_FORECAST_DEFAULT_SETTINGS };

  ['defaultTimeRange', 'defaultSeason', 'defaultCategory'].forEach((key) => {
    if (isNonEmptyString(source[key]) && source[key].trim().length <= 40) {
      settings[key] = source[key].trim();
    } else if (Object.hasOwn(source, key)) {
      console.warn(`Ignoring invalid demand forecast setting "${key}".`);
    }
  });

  ['showConfidenceIntervals', 'showSeasonalFactors'].forEach((key) => {
    if (typeof source[key] === 'boolean') settings[key] = source[key];
    else if (Object.hasOwn(source, key)) {
      console.warn(`Ignoring invalid demand forecast setting "${key}".`);
    }
  });

  return settings;
}

export function validateDemandRecord(record) {
  if (!isPlainObject(record)) return false;

  const dateOrWeek = record.date || record.week;

  return isNonEmptyString(record.cropId)
    && isNonEmptyString(record.cropName)
    && isNonEmptyString(record.marketLocation)
    && isValidObservationDate(dateOrWeek)
    && isNonEmptyString(record.season)
    && toNonNegativeNumber(record.historicalDemand) !== null
    && toNonNegativeNumber(record.availableQuantity) !== null
    && toNonNegativeNumber(record.marketPrice) !== null;
}

export function normalizeDemandRecord(record) {
  if (!validateDemandRecord(record)) return null;
  const date = String(record.date || record.week).trim();
  return {
    ...record,
    id: String(record.id || `demand-${record.cropId}-${record.date || record.week}`),
    cropId: String(record.cropId).trim(),
    cropName: String(record.cropName).trim(),
    category: isNonEmptyString(record.category) ? record.category.trim() : 'Other',
    unit: isNonEmptyString(record.unit) ? record.unit.trim() : 'kg',
    marketLocation: String(record.marketLocation).trim(),
    historicalDemand: toNonNegativeNumber(record.historicalDemand),
    availableQuantity: toNonNegativeNumber(record.availableQuantity),
    marketPrice: toNonNegativeNumber(record.marketPrice),
    date,
    week: String(record.week || '').trim(),
    season: String(record.season).trim(),
    isSeed: record.isSeed === true,
  };
}

function readRecordArray(key) {
  const value = getStorageItem(key, []);
  if (!Array.isArray(value)) {
    console.warn(`Ignoring invalid demand forecast data in localStorage key "${key}".`);
    return [];
  }
  const records = value.map(normalizeDemandRecord).filter(Boolean);
  if (records.length !== value.length) {
    console.warn(`Ignored invalid demand forecast records in localStorage key "${key}".`);
  }
  return records;
}

export function initializeDemandForecastData() {
  if (typeof window === 'undefined') {
    return {
      seedRecords: DEMAND_FORECAST_SEED_RECORDS.map(normalizeDemandRecord).filter(Boolean),
      customRecords: [],
      settings: { ...DEMAND_FORECAST_DEFAULT_SETTINGS },
      version: DEMAND_FORECAST_STORAGE_VERSION,
    };
  }

  const storedVersion = getDemandForecastStorageVersion();
  const isFutureVersion = storedVersion !== null
    && storedVersion > DEMAND_FORECAST_STORAGE_VERSION;
  const existingSeedRecords = readRecordArray(DEMAND_FORECAST_DATA_KEYS.seedRecords);
  const seedById = new Map(existingSeedRecords.map((record) => [record.id, record]));
  let changed = seedById.size !== existingSeedRecords.length;

  DEMAND_FORECAST_SEED_RECORDS.forEach((seedRecord) => {
    if (!seedById.has(seedRecord.id)) {
      const normalized = normalizeDemandRecord(seedRecord);
      if (normalized) seedById.set(normalized.id, normalized);
      changed = true;
    }
  });

  const seedRecords = [...seedById.values()];
  if (changed && !isFutureVersion) {
    setStorageItem(DEMAND_FORECAST_DATA_KEYS.seedRecords, seedRecords);
  }

  const customRecords = readRecordArray(DEMAND_FORECAST_DATA_KEYS.customRecords);
  const existingSettings = getStorageItem(DEMAND_FORECAST_DATA_KEYS.settings, null);
  const settings = normalizeSettings(existingSettings);

  if (!isFutureVersion) {
    if (!isPlainObject(existingSettings)
      || JSON.stringify(existingSettings) !== JSON.stringify(settings)) {
      setStorageItem(DEMAND_FORECAST_DATA_KEYS.settings, settings);
    }
    if (storedVersion !== DEMAND_FORECAST_STORAGE_VERSION) {
      setStorageItem(DEMAND_FORECAST_DATA_KEYS.version, DEMAND_FORECAST_STORAGE_VERSION);
    }
  }

  return {
    seedRecords,
    customRecords,
    settings,
    version: isFutureVersion ? storedVersion : DEMAND_FORECAST_STORAGE_VERSION,
  };
}

export function getDemandForecastCrops() {
  return DEMAND_FORECAST_CROPS.map((crop) => ({ ...crop }));
}

export function getDemandForecastSettings() {
  return normalizeSettings(getStorageItem(DEMAND_FORECAST_DATA_KEYS.settings, null));
}

export function updateDemandForecastSettings(updates) {
  if (!isPlainObject(updates)) {
    console.warn('Ignoring invalid demand forecast settings update.');
    return getDemandForecastSettings();
  }
  const next = normalizeSettings({ ...getDemandForecastSettings(), ...updates });
  setStorageItem(DEMAND_FORECAST_DATA_KEYS.settings, next);
  return next;
}

export function getDemandForecastSeedRecords() {
  return readRecordArray(DEMAND_FORECAST_DATA_KEYS.seedRecords);
}

export function getCustomDemandRecords() {
  return readRecordArray(DEMAND_FORECAST_DATA_KEYS.customRecords);
}

export function getAllDemandRecords() {
  const seedRecords = getDemandForecastSeedRecords();
  const customRecords = getCustomDemandRecords();
  return [...seedRecords, ...customRecords]
    .sort((left, right) => String(left.date || '').localeCompare(String(right.date || '')));
}

export function getDemandRecordsByCrop(cropId) {
  const normalizedCropId = String(cropId || '').trim();
  return getAllDemandRecords().filter((record) => record.cropId === normalizedCropId);
}

export function addCustomDemandRecord(record) {
  if (!isPlainObject(record)) {
    return { success: false, error: 'Invalid demand forecast record.' };
  }
  const normalized = normalizeDemandRecord({
    ...record,
    isSeed: false,
  });
  if (!normalized) return { success: false, error: 'Invalid demand forecast record.' };

  const customRecords = getCustomDemandRecords();
  const seedRecords = getDemandForecastSeedRecords();
  const requestedId = String(record.id || '').trim();
  const id = requestedId || `custom-${normalized.cropId}-${normalized.date || normalized.week}-${Date.now()}`;
  if (seedRecords.some((existing) => existing.id === id)
    || customRecords.some((existing) => existing.id === id)) {
    return { success: false, error: 'A record with this ID already exists.' };
  }

  const next = [...customRecords, { ...normalized, id }];
  if (!setStorageItem(DEMAND_FORECAST_DATA_KEYS.customRecords, next)) {
    return { success: false, error: 'Demand forecast data could not be saved.' };
  }
  return { success: true, record: { ...normalized, id } };
}

export function updateCustomDemandRecord(recordId, updates) {
  if (!isPlainObject(updates)) {
    return { success: false, error: 'Invalid demand forecast record.' };
  }
  const customRecords = getCustomDemandRecords();
  if (!customRecords.some((record) => record.id === recordId)) {
    return { success: false, error: 'Custom demand record could not be found.' };
  }

  const existing = customRecords.find((record) => record.id === recordId);
  const normalized = normalizeDemandRecord({
    ...existing,
    ...updates,
    id: recordId,
    isSeed: false,
  });
  if (!normalized) return { success: false, error: 'Invalid demand forecast record.' };

  const next = customRecords.map((record) => record.id === recordId ? normalized : record);
  if (!setStorageItem(DEMAND_FORECAST_DATA_KEYS.customRecords, next)) {
    return { success: false, error: 'Demand forecast data could not be saved.' };
  }
  return { success: true, record: normalized };
}

export function deleteCustomDemandRecord(recordId) {
  const customRecords = getCustomDemandRecords();
  if (!customRecords.some((record) => record.id === recordId)) {
    return { success: false, error: 'Custom demand record could not be found.' };
  }
  const next = customRecords.filter((record) => record.id !== recordId);
  if (!setStorageItem(DEMAND_FORECAST_DATA_KEYS.customRecords, next)) {
    return { success: false, error: 'Demand forecast data could not be saved.' };
  }
  return { success: true };
}

export function getDemandForecastStorageVersion() {
  const version = getStorageItem(DEMAND_FORECAST_DATA_KEYS.version, null);
  if ((typeof version !== 'number' && typeof version !== 'string') || String(version).trim() === '') {
    return null;
  }
  const parsedVersion = Number(version);
  return Number.isInteger(parsedVersion) && parsedVersion >= 0 ? parsedVersion : null;
}
