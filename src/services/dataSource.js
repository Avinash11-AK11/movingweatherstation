import { startLiveSimulator } from './simulator.js'
import { sampleTrip } from '../data/sampleTrip.js'

export const DATA_SOURCE = import.meta.env.VITE_DATA_SOURCE ?? 'simulator'

// Firebase Realtime Database paths matching ESP32 structure:
//   /weather_station/latest            -> newest reading
//   /weather_station/readings/<pushId> -> historical readings
const LATEST_PATH = 'weather_station/latest'
const HISTORY_PATH = 'weather_station/readings'

// Cleans up whatever the device sends so the UI always gets the same shape.
export function normalizeReading(raw) {
  if (!raw) return null
  const num = (v) => (v == null || v === '' || Number.isNaN(Number(v)) ? null : Number(v))

  let ts = num(raw.timestamp)
  if (ts == null && raw.gps_datetime_utc) {
    const parsed = Date.parse(raw.gps_datetime_utc)
    if (!Number.isNaN(parsed) && parsed > 946684800000) ts = parsed
  }
  if (ts == null) ts = Date.now()
  if (ts < 1e12) ts *= 1000 // device sent seconds, convert to ms

  return {
    timestamp: ts,
    latitude: num(raw.latitude),
    longitude: num(raw.longitude),
    speed: num(raw.speed),
    pm25: num(raw.pm25),
    pm10: num(raw.pm10),
    temperature: num(raw.temperature),
    humidity: num(raw.humidity),
    pressure: num(raw.pressure),
    altitude: num(raw.altitude),
    satellites: num(raw.satellites),
    device_uptime_ms: num(raw.device_uptime_ms),
    gps_valid: Boolean(raw.gps_valid),
    gps_datetime_utc: raw.gps_datetime_utc ?? null,
    mq135_adc: num(raw.mq135_adc),
    mq135_ao_voltage: num(raw.mq135_ao_voltage),
    mq135_pin_voltage: num(raw.mq135_pin_voltage),
    mq135_rs_ohms: num(raw.mq135_rs_ohms),
  }
}

// Calls onReading for every new reading. Returns an unsubscribe function.
export function subscribeLatest(onReading) {
  if (DATA_SOURCE !== 'firebase') {
    return startLiveSimulator(onReading, 2000)
  }

  let cancelled = false
  let unsubscribe = () => {}

  Promise.all([import('./firebase.js'), import('firebase/database')]).then(
    ([{ getDb, initAnalytics }, { ref, onValue }]) => {
      if (cancelled) return
      initAnalytics().catch(() => {})
      unsubscribe = onValue(
        ref(getDb(), LATEST_PATH),
        (snap) => {
          const reading = normalizeReading(snap.val())
          if (reading) onReading(reading)
        },
        (err) => {
          console.error('RTDB subscribeLatest error:', err)
        }
      )
    }
  )

  return () => {
    cancelled = true
    unsubscribe()
  }
}

// Past readings for Replay and Analytics, oldest first (one-time fetch).
export async function getHistory(limit = 500) {
  if (DATA_SOURCE !== 'firebase') return sampleTrip.slice(-limit)

  const [{ getDb }, { ref, query, limitToLast, get }] = await Promise.all([
    import('./firebase.js'),
    import('firebase/database'),
  ])
  try {
    const snap = await get(query(ref(getDb(), HISTORY_PATH), limitToLast(limit)))
    const val = snap.val() ?? {}
    return Object.values(val)
      .map(normalizeReading)
      .filter(Boolean)
      .sort((a, b) => a.timestamp - b.timestamp)
  } catch (err) {
    console.error('RTDB getHistory error:', err)
    return []
  }
}

// Real-time subscription to historical readings for Replay and Analytics.
export function subscribeHistory(onData, limit = null) {
  if (DATA_SOURCE !== 'firebase') {
    onData(limit ? sampleTrip.slice(-limit) : sampleTrip)
    return () => {}
  }

  let cancelled = false
  let unsubscribe = () => {}

  Promise.all([import('./firebase.js'), import('firebase/database')]).then(
    ([{ getDb }, { ref, query, limitToLast, onValue }]) => {
      if (cancelled) return
      const target = limit ? query(ref(getDb(), HISTORY_PATH), limitToLast(limit)) : ref(getDb(), HISTORY_PATH)
      unsubscribe = onValue(
        target,
        (snap) => {
          const val = snap.val() ?? {}
          const list = Object.values(val)
            .map(normalizeReading)
            .filter(Boolean)
            .sort((a, b) => a.timestamp - b.timestamp)
          onData(list)
        },
        (err) => {
          console.error('RTDB subscribeHistory error:', err)
        }
      )
    }
  )

  return () => {
    cancelled = true
    unsubscribe()
  }
}
