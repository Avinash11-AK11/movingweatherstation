import { useEffect, useMemo, useRef, useState } from 'react'
import { Play, Pause, RotateCcw, MapPin, Thermometer, Droplets, Satellite, Clock, SlidersHorizontal } from 'lucide-react'
import GlassCard from '../components/ui/GlassCard'
import LiveMap from '../components/map/LiveMap'
import { useHistory } from '../hooks/useHistory'
import { getMq135Status } from '../utils/mq135'

// Generates smooth preview GPS coordinates when the device has no GPS fix yet
function withPreviewGps(readings) {
  const baseLat = 23.0258
  const baseLon = 72.5873
  return readings.map((r, i) => {
    if (r.latitude && r.longitude) return { ...r, isPreviewGps: false }
    const angle = i * 0.08
    return {
      ...r,
      latitude: baseLat + i * 0.00035 + Math.sin(angle) * 0.0004,
      longitude: baseLon + i * 0.00045 + Math.cos(angle) * 0.0003,
      isPreviewGps: true,
    }
  })
}

function formatUptime(ms) {
  if (ms == null) return '—'
  const totalSec = Math.floor(ms / 1000)
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec % 60
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
}

export default function Replay() {
  const { data: rawHistory, loading } = useHistory()
  const readings = useMemo(() => withPreviewGps(rawHistory), [rawHistory])

  const [startIdx, setStartIdx] = useState(0)
  const [endIdx, setEndIdx] = useState(0)
  const [cursor, setCursor] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const initializedRef = useRef(false)

  useEffect(() => {
    if (readings.length > 0 && !initializedRef.current) {
      initializedRef.current = true
      setStartIdx(0)
      setEndIdx(readings.length - 1)
      setCursor(0)
    }
  }, [readings.length])

  const filtered = useMemo(() => {
    if (readings.length === 0) return []
    const s = Math.max(0, Math.min(startIdx, readings.length - 1))
    const e = Math.max(s, Math.min(endIdx, readings.length - 1))
    return readings.slice(s, e + 1)
  }, [readings, startIdx, endIdx])

  useEffect(() => {
    if (!playing || filtered.length === 0) return
    const id = setInterval(() => {
      setCursor((c) => {
        if (c >= filtered.length - 1) {
          setPlaying(false)
          return c
        }
        return c + 1
      })
    }, 1000 / speed)
    return () => clearInterval(id)
  }, [playing, speed, filtered.length])

  if (loading) {
    return (
      <div className="grid place-items-center py-32 text-slate-400">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-aurora-mint" />
        <p className="mt-4 text-sm">Loading readings from Firebase…</p>
      </div>
    )
  }

  if (readings.length === 0) {
    return (
      <div className="py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-white">Journey Replay</h1>
        <p className="mt-3 text-slate-400">No readings found in Firebase Realtime Database yet.</p>
      </div>
    )
  }

  const safeCursor = Math.min(cursor, Math.max(0, filtered.length - 1))
  const current = filtered[safeCursor] ?? filtered[0]
  const trail = filtered.slice(0, safeCursor + 1)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 pb-2">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
            Journey <span className="text-gradient">Replay</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Filter start &amp; end points and replay {filtered.length} Firebase readings
          </p>
        </div>
        {current?.isPreviewGps && (
          <span className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs text-amber-300">
            Using preview GPS route (device GPS has no fix)
          </span>
        )}
      </div>

      {/* Start / End Route Filter */}
      <GlassCard className="p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <SlidersHorizontal size={14} className="text-aurora-mint" />
            Route Filter
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            Start point:
            <input
              type="range"
              min={0}
              max={Math.max(0, readings.length - 1)}
              value={startIdx}
              onChange={(e) => {
                const val = Number(e.target.value)
                setStartIdx(val)
                if (val > endIdx) setEndIdx(val)
                setCursor(0)
                setPlaying(false)
              }}
              className="accent-aurora-mint"
            />
            <span className="font-mono text-white">#{startIdx + 1}</span>
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-300">
            End point:
            <input
              type="range"
              min={startIdx}
              max={Math.max(0, readings.length - 1)}
              value={endIdx}
              onChange={(e) => {
                setEndIdx(Number(e.target.value))
                setCursor(0)
                setPlaying(false)
              }}
              className="accent-aurora-indigo"
            />
            <span className="font-mono text-white">#{endIdx + 1}</span>
          </label>
        </div>
      </GlassCard>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <GlassCard className="flex h-full flex-col overflow-hidden p-0">
            <div className="relative min-h-[420px] flex-1">
              <LiveMap
                trail={trail}
                latest={current}
                hasFix={Boolean(current?.latitude && current?.longitude)}
                aqi={{ color: '#34d399', label: 'Replay' }}
                className="absolute inset-0"
              />
            </div>
          </GlassCard>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <GlassCard className="p-5">
            <div className="text-xs uppercase tracking-wider text-slate-500">Playback Controls</div>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-aurora-mint px-3.5 py-2 text-xs font-semibold text-ink-950 transition hover:brightness-110"
              >
                {playing ? <Pause size={14} /> : <Play size={14} />}
                {playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false)
                  setCursor(0)
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10"
              >
                <RotateCcw size={14} /> Reset
              </button>
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="ml-auto rounded-lg border border-white/10 bg-ink-950 px-2.5 py-2 text-xs text-white"
              >
                <option value={1}>1x</option>
                <option value={2}>2x</option>
                <option value={5}>5x</option>
              </select>
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(0, filtered.length - 1)}
              value={safeCursor}
              onChange={(e) => {
                setPlaying(false)
                setCursor(Number(e.target.value))
              }}
              className="mt-4 w-full accent-aurora-mint"
            />
            <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-500">
              <span>Point {safeCursor + 1}</span>
              <span>Total {filtered.length}</span>
            </div>
          </GlassCard>

          <GlassCard className="grid grid-cols-2 gap-3 p-5">
            <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                <Thermometer size={12} className="text-orange-400" /> Temp
              </div>
              <div className="mt-1 font-mono text-xl text-white">
                {current?.temperature != null ? `${current.temperature.toFixed(1)} °C` : '—'}
              </div>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                <Droplets size={12} className="text-sky-400" /> Humidity
              </div>
              <div className="mt-1 font-mono text-xl text-white">
                {current?.humidity != null ? `${current.humidity.toFixed(1)} %` : '—'}
              </div>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                <Satellite size={12} className="text-indigo-400" /> MQ135 ADC
              </div>
              <div className="mt-1 font-mono text-xl text-white">{current?.mq135_adc ?? '—'}</div>
              <div className="mt-0.5 text-[11px] font-medium" style={{ color: getMq135Status(current?.mq135_adc).color }}>
                {getMq135Status(current?.mq135_adc).status}
              </div>
            </div>
            <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                <Clock size={12} className="text-emerald-400" /> Uptime
              </div>
              <div className="mt-1 font-mono text-xl text-white">
                {formatUptime(current?.device_uptime_ms)}
              </div>
            </div>
            <div className="col-span-2 rounded-xl border border-white/5 bg-white/[0.03] p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-500">
                <MapPin size={12} className="text-aurora-mint" /> Coordinates
              </div>
              <div className="mt-1 font-mono text-xs text-slate-300">
                {current?.latitude?.toFixed(5)}, {current?.longitude?.toFixed(5)}
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  )
}
