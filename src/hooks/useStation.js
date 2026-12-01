import { useEffect, useMemo, useState } from 'react'
import { subscribeLatest, DATA_SOURCE } from '../services/dataSource'
import { calcAQI } from '../utils/aqi'

const MAX_TRAIL = 300
const OFFLINE_AFTER_MS = 15000

export function useStation() {
  const [latest, setLatest] = useState(null)
  const [trail, setTrail] = useState([])
  const [lastSeen, setLastSeen] = useState(null)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    const unsubscribe = subscribeLatest((reading) => {
      setLatest(reading)
      setLastSeen(Date.now())
      setTrail((prev) => {
        const last = prev[prev.length - 1]
        if (last && last.timestamp === reading.timestamp) return prev
        return [...prev, reading].slice(-MAX_TRAIL)
      })
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const aqi = useMemo(() => calcAQI(latest?.pm25, latest?.pm10), [latest])

  let status = 'connecting'
  if (lastSeen != null) {
    status = DATA_SOURCE === 'firebase' ? 'live' : now - lastSeen > OFFLINE_AFTER_MS ? 'offline' : 'live'
  }

  // A NEO-6M without a fix reports 0,0
  const hasFix = !!latest && !!latest.latitude && !!latest.longitude

  return {
    latest,
    trail,
    aqi,
    status,
    hasFix,
    isDemo: DATA_SOURCE !== 'firebase',
  }
}