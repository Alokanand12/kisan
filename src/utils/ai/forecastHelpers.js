export const FORECAST_PERIODS = [
  { days: 7, label: 'Next 7 Days' },
  { days: 30, label: 'Next 30 Days' },
];

export function formatForecastNumber(value, maximumFractionDigits = 0) {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat(undefined, { maximumFractionDigits }).format(value);
}

export function formatForecastDate(value) {
  if (!value) return 'No observations';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatForecastAxisDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

export function formatForecastGrowth(value) {
  if (!Number.isFinite(value)) return '—';
  return `${value > 0 ? '+' : ''}${formatForecastNumber(value, 1)}%`;
}

export function buildForecastChartData(forecast) {
  if (!forecast?.historicalObservations?.length) return [];
  const history = forecast.historicalObservations.map((observation) => ({
    date: observation.date,
    historicalDemand: observation.demand,
    predictedDemand: null,
  }));
  history[history.length - 1].predictedDemand = history[history.length - 1].historicalDemand;

  return [
    ...history,
    ...forecast.forecastSeries.map((point) => ({
      date: point.date,
      historicalDemand: null,
      predictedDemand: point.demand,
    })),
  ];
}
