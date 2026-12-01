import { calcAQI, AQI_CATEGORIES } from './aqi'

export function enrich(history) {
  return history.map((r) => ({ ...r, aqi: calcAQI(r.pm25, r.pm10).aqi }))
}

export function distanceKm(a, b) {
  const R = 6371
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(b.latitude - a.latitude)
  const dLng = rad(b.longitude - a.longitude)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

const avg = (rows, key) => {
  const v = rows.map((r) => r[key]).filter((x) => x != null)
  return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null
}

export function summarize(rows) {
  if (!rows.length) return null

  let distance = 0
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1]
    const b = rows[i]
    if (a.latitude && a.longitude && b.latitude && b.longitude) {
      const d = distanceKm(a, b)
      if (d < 2) distance += d // ignore GPS jumps
    }
  }

  const durationMs = rows[rows.length - 1].timestamp - rows[0].timestamp
  const aqis = rows.map((r) => r.aqi).filter((v) => v != null)

  return {
    count: rows.length,
    distance,
    durationMs,
    avgAqi: avg(rows, 'aqi'),
    peakAqi: aqis.length ? Math.max(...aqis) : null,
    avgSpeed: durationMs > 0 ? distance / (durationMs / 3.6e6) : null,
  }
}

export function categoryShare(rows) {
  const counts = AQI_CATEGORIES.map((c) => ({ ...c, count: 0 }))
  for (const r of rows) {
    if (r.aqi == null) continue
    const bucket = counts.find((c) => r.aqi <= c.max) ?? counts[counts.length - 1]
    bucket.count++
  }
  const total = counts.reduce((s, c) => s + c.count, 0) || 1
  return counts.map((c) => ({ ...c, pct: (c.count / total) * 100 }))
}

// Highest-AQI readings, skipping points taken within 90 seconds of one already picked.
export function worstSpots(rows, n = 5) {
  const sorted = [...rows].filter((r) => r.aqi != null).sort((a, b) => b.aqi - a.aqi)
  const picked = []
  for (const r of sorted) {
    if (picked.every((p) => Math.abs(p.timestamp - r.timestamp) > 90000)) picked.push(r)
    if (picked.length === n) break
  }
  return picked
}

export function formatDuration(ms) {
  const totalMin = Math.round(ms / 60000)
  if (totalMin < 60) return `${totalMin} min`
  return `${Math.floor(totalMin / 60)} h ${totalMin % 60} min`
}