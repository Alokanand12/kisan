export function getFarmerRecommendations(forecast) {
  if (forecast?.freshness?.status === 'stale') {
    return [{
      title: 'Forecast withheld: demand data is stale',
      text: `The latest valid observation is ${forecast.observationAgeDays} days old. Add current local observations before using a forecast for harvest or sales planning.`,
      tone: 'caution',
    }];
  }

  if (forecast?.freshness?.status === 'aging') {
    return [{
      title: 'Treat this projection as directional only',
      text: `The latest valid observation is ${forecast.observationAgeDays} days old. The forecast dates are current, but the estimate extrapolates across that data gap and is not a reliable current-market prediction.`,
      tone: 'caution',
    }];
  }

  if (!forecast || forecast.status === 'insufficient_data') {
    return [{
      title: 'Build a stronger demand history',
      text: 'Add or verify weekly records for this crop and market. At least two valid observations are needed for a rule-based forecast.',
      tone: 'neutral',
    }];
  }

  const suggestions = [];
  if (forecast.demandTrend === 'increasing' && forecast.classification === 'High') {
    suggestions.push({
      title: 'Prepare for stronger demand',
      text: `Review harvest timing and expected availability for ${forecast.cropName}. Coordinate supply with the selected market before the forecast window.`,
      tone: 'positive',
    });
  } else if (forecast.demandTrend === 'decreasing') {
    suggestions.push({
      title: 'Manage supply carefully',
      text: `Demand is easing in the observed periods. Recheck local orders before increasing harvest or sending additional stock to ${forecast.marketLocation || 'the selected markets'}.`,
      tone: 'caution',
    });
  } else {
    suggestions.push({
      title: 'Keep supply aligned with recent demand',
      text: `The recent pattern is ${forecast.demandTrend}. Use the forecast as a planning reference and confirm expected supply with buyers.`,
      tone: 'neutral',
    });
  }

  if (forecast.confidence.score < 55) {
    suggestions.push({
      title: 'Treat this estimate as directional',
      text: 'Confidence is limited by the quantity, recency, or completeness of the available records. Add more recent weekly observations to improve the signal.',
      tone: 'caution',
    });
  }

  return suggestions;
}
