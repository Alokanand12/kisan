import { createContext, useContext } from 'react';

export const DemandForecastContext = createContext(null);

export function useDemandForecast() {
  const context = useContext(DemandForecastContext);
  if (!context) {
    throw new Error('useDemandForecast must be used within a DemandForecastProvider');
  }
  return context;
}
