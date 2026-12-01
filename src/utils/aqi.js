// AQI calculation using the Indian CPCB scale (0-500).
// Note: CPCB defines AQI on 24-hour averages. With live sensor readings this is an
// "instant AQI" estimate, which is the usual approach for real-time demos.

// [conc low, conc high, index low, index high]
const PM25_BREAKPOINTS = [
  [0, 30, 0, 50],
  [31, 60, 51, 100],
  [61, 90, 101, 200],
  [91, 120, 201, 300],
  [121, 250, 301, 400],
  [251, 500, 401, 500],
]

const PM10_BREAKPOINTS = [
  [0, 50, 0, 50],
  [51, 100, 51, 100],
  [101, 250, 101, 200],
  [251, 350, 201, 300],
  [351, 430, 301, 400],
  [431, 600, 401, 500],
]

export const AQI_CATEGORIES = [
  { max: 50, label: 'Good', color: '#22c55e', advice: 'Air is clean. Enjoy outdoor activities.' },
  { max: 100, label: 'Satisfactory', color: '#84cc16', advice: 'Minor discomfort possible for very sensitive people.' },
  { max: 200, label: 'Moderate', color: '#eab308', advice: 'People with lung or heart conditions should limit long outdoor exertion.' },
  { max: 300, label: 'Poor', color: '#f97316', advice: 'Prolonged exposure may cause breathing discomfort for most people.' },
  { max: 400, label: 'Very Poor', color: '#ef4444', advice: 'Respiratory illness likely on prolonged exposure. Avoid outdoor activity.' },
  { max: 500, label: 'Severe', color: '#9f1239', advice: 'Serious health impact. Stay indoors and use a mask outdoors.' },
]

function subIndex(value, breakpoints) {
  if (value == null || Number.isNaN(value) || value < 0) return null
  const last = breakpoints[breakpoints.length - 1]
  if (value >= last[1]) return last[3]
  for (const [cLo, cHi, iLo, iHi] of breakpoints) {
    if (value <= cHi) {
      const c = Math.max(value, cLo)
      return Math.round(((iHi - iLo) / (cHi - cLo)) * (c - cLo) + iLo)
    }
  }
  return null
}

export function getCategory(aqi) {
  if (aqi == null) return { label: 'No data', color: '#64748b', advice: 'Waiting for sensor data.' }
  return AQI_CATEGORIES.find((c) => aqi <= c.max) ?? AQI_CATEGORIES[AQI_CATEGORIES.length - 1]
}

// Returns the overall AQI (the worse of PM2.5 and PM10) plus details.
export function calcAQI(pm25, pm10) {
  const aqiPm25 = subIndex(pm25, PM25_BREAKPOINTS)
  const aqiPm10 = subIndex(pm10, PM10_BREAKPOINTS)

  const candidates = [
    { pollutant: 'PM2.5', value: aqiPm25 },
    { pollutant: 'PM10', value: aqiPm10 },
  ].filter((c) => c.value != null)

  if (candidates.length === 0) {
    return { aqi: null, dominant: null, aqiPm25, aqiPm10, ...getCategory(null) }
  }

  const worst = candidates.reduce((a, b) => (b.value > a.value ? b : a))
  return {
    aqi: worst.value,
    dominant: worst.pollutant,
    aqiPm25,
    aqiPm10,
    ...getCategory(worst.value),
  }
}