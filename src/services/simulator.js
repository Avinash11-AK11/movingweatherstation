// Simulates the moving station on a route through Ahmedabad.
// Route points are approximate landmarks joined by straight lines.

export const ROUTE = [
  { name: 'IITRAM', lat: 23.0043, lng: 72.6123 },
  { name: 'Kankaria Lake', lat: 23.0063, lng: 72.6012 },
  { name: 'Lal Darwaja', lat: 23.0258, lng: 72.5873 },
  { name: 'Ellisbridge', lat: 23.0225, lng: 72.5714 },
  { name: 'Law Garden', lat: 23.0262, lng: 72.5575 },
  { name: 'Sabarmati Ashram', lat: 23.0607, lng: 72.58 },
]

// Busy areas that push particulate levels up.
const HOTSPOTS = [
  { lat: 23.0258, lng: 72.5873, radiusKm: 0.9, boost: 55 }, // Lal Darwaja
  { lat: 23.0262, lng: 72.5575, radiusKm: 0.8, boost: 35 }, // Law Garden
  { lat: 23.0225, lng: 72.5714, radiusKm: 0.6, boost: 20 }, // Ellisbridge
]

function mulberry32(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function distKm(aLat, aLng, bLat, bLng) {
  const R = 6371
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(bLat - aLat)
  const dLng = rad(bLng - aLng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

const CUM = [0]
for (let i = 1; i < ROUTE.length; i++) {
  CUM.push(CUM[i - 1] + distKm(ROUTE[i - 1].lat, ROUTE[i - 1].lng, ROUTE[i].lat, ROUTE[i].lng))
}
export const ROUTE_KM = CUM[CUM.length - 1]

function pointAt(km) {
  for (let i = 1; i < ROUTE.length; i++) {
    if (km <= CUM[i]) {
      const t = (km - CUM[i - 1]) / (CUM[i] - CUM[i - 1])
      return {
        lat: ROUTE[i - 1].lat + (ROUTE[i].lat - ROUTE[i - 1].lat) * t,
        lng: ROUTE[i - 1].lng + (ROUTE[i].lng - ROUTE[i - 1].lng) * t,
      }
    }
  }
  const last = ROUTE[ROUTE.length - 1]
  return { lat: last.lat, lng: last.lng }
}

function hotspotBoost(lat, lng) {
  let total = 0
  for (const h of HOTSPOTS) {
    const d = distKm(lat, lng, h.lat, h.lng)
    total += h.boost * Math.exp(-((d / h.radiusKm) ** 2))
  }
  return total
}

const round = (v, n = 1) => Number(v.toFixed(n))

export function generateTrip({
  points = 240,
  intervalSec = 15,
  seed = 7,
  startTime = Date.now() - points * intervalSec * 1000,
} = {}) {
  const rand = mulberry32(seed)
  const noise = (amp) => (rand() - 0.5) * 2 * amp
  const trip = []

  for (let i = 0; i < points; i++) {
    const progress = i / (points - 1)
    const { lat, lng } = pointAt(ROUTE_KM * progress)
    const boost = hotspotBoost(lat, lng)

    const pm25 = Math.max(5, 22 + 8 * Math.sin(i / 18) + boost + noise(3))
    const pm10 = pm25 * (1.45 + rand() * 0.2) + 8
    const traffic = Math.min(1, boost / 60)

    trip.push({
      timestamp: startTime + i * intervalSec * 1000,
      latitude: round(lat, 6),
      longitude: round(lng, 6),
      speed: round(Math.max(2, 34 - traffic * 24 + noise(4))),
      pm25: round(pm25),
      pm10: round(pm10),
      temperature: round(27 + 3 * progress + noise(0.3)),
      humidity: round(55 - 12 * progress + noise(1.5)),
      pressure: round(1006 + 0.8 * Math.sin(progress * 3) + noise(0.2), 2),
      altitude: round(50 + noise(4)),
      satellites: 5 + Math.floor(rand() * 5),
    })
  }
  return trip
}

// Emits one reading every `intervalMs`, looping the trip forever.
// Returns a function that stops it.
// Emits one reading every `intervalMs`, looping the trip forever.
// Starts with a backfill so the map already shows a trail. Returns a stop function.
export function startLiveSimulator(onReading, intervalMs = 2000) {
  const trip = generateTrip({ points: 300, seed: 11 })
  const BACKFILL = 40
  const start = Date.now()

  for (let k = 0; k < BACKFILL; k++) {
    onReading({ ...trip[k], timestamp: start - (BACKFILL - k) * intervalMs })
  }

  let i = BACKFILL
  const tick = () => {
    onReading({ ...trip[i % trip.length], timestamp: Date.now() })
    i++
  }
  tick()
  const id = setInterval(tick, intervalMs)
  return () => clearInterval(id)
}