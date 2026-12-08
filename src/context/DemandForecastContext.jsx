import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEMAND_FORECAST_DATA_KEYS } from '../services/demandForecastDataService';
import { DemandForecastContext } from './demandForecastState';
import {
  addCustomDemandRecord,
  deleteCustomDemandRecord,
  getDemandForecastCrops,
  getDemandForecastSettings,
  getAllDemandRecords,
  getDemandRecordsByCrop,
  initializeDemandForecastData,
  updateCustomDemandRecord,
  updateDemandForecastSettings,
  validateDemandRecord,
} from '../services/demandForecastDataService';

export function DemandForecastProvider({ children }) {
  const [initialState] = useState(() => {
    try {
      const initialized = initializeDemandForecastData();
      return {
        records: [...initialized.seedRecords, ...initialized.customRecords],
        settings: initialized.settings,
        error: '',
      };
    } catch (caughtError) {
      console.error('Demand forecast data initialization failed:', caughtError);
      return {
        records: [],
        settings: getDemandForecastSettings(),
        error: 'Sample demand forecast data could not be initialized.',
      };
    }
  });
  const [records, setRecords] = useState(initialState.records);
  const [settings, setSettings] = useState(initialState.settings);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialState.error);

  const refreshData = useCallback(() => {
    try {
      const initialized = initializeDemandForecastData();
      setRecords([...initialized.seedRecords, ...initialized.customRecords]);
      setSettings(initialized.settings);
      setError('');
    } catch (caughtError) {
      console.error('Demand forecast data initialization failed:', caughtError);
      setError('Sample demand forecast data could not be initialized.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const dataKeys = new Set(Object.values(DEMAND_FORECAST_DATA_KEYS));
    const handleStorageChange = (event) => {
      if (event.key === null || dataKeys.has(event.key)) refreshData();
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [refreshData]);

  const addRecord = useCallback((record) => {
    if (!validateDemandRecord(record)) {
      return { success: false, error: 'Invalid demand forecast record.' };
    }
    const result = addCustomDemandRecord(record);
    if (result.success) refreshData();
    return result;
  }, [refreshData]);

  const updateRecord = useCallback((recordId, updates) => {
    const result = updateCustomDemandRecord(recordId, updates);
    if (result.success) refreshData();
    return result;
  }, [refreshData]);

  const removeRecord = useCallback((recordId) => {
    const result = deleteCustomDemandRecord(recordId);
    if (result.success) refreshData();
    return result;
  }, [refreshData]);

  const saveSettings = useCallback((updates) => {
    const next = updateDemandForecastSettings(updates);
    setSettings(next);
    return next;
  }, []);

  const crops = useMemo(() => getDemandForecastCrops(), []);

  const value = useMemo(() => ({
    records,
    crops,
    settings,
    loading,
    error,
    refreshData,
    addRecord,
    updateRecord,
    removeRecord,
    saveSettings,
    getAllRecords: getAllDemandRecords,
    getRecordsByCrop: getDemandRecordsByCrop,
  }), [
    records,
    crops,
    settings,
    loading,
    error,
    refreshData,
    addRecord,
    updateRecord,
    removeRecord,
    saveSettings,
  ]);

  return (
    <DemandForecastContext.Provider value={value}>
      {children}
    </DemandForecastContext.Provider>
  );
}
