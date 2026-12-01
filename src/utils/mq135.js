export const MQ135_CATEGORIES = [
  { status: 'Excellent / Fresh', color: '#10b981' },
  { status: 'Good', color: '#22c55e' },
  { status: 'Moderate', color: '#f59e0b' },
  { status: 'Poor', color: '#f97316' },
  { status: 'Very Poor / Hazardous', color: '#ef4444' },
]

export function getMq135Status(adcValue) {
  if (adcValue == null || Number.isNaN(Number(adcValue))) {
    return { status: 'No data', color: '#64748b' }
  }
  const v = Number(adcValue)
  if (v <= 600) return { status: 'Excellent / Fresh', color: '#10b981' }
  if (v <= 900) return { status: 'Good', color: '#22c55e' }
  if (v <= 1800) return { status: 'Moderate', color: '#f59e0b' }
  if (v <= 2400) return { status: 'Poor', color: '#f97316' }
  return { status: 'Very Poor / Hazardous', color: '#ef4444' }
}
