import { useState } from 'react'
import { motion } from 'motion/react'
import { format } from 'date-fns'
import {
  Thermometer, Droplets, Navigation, ExternalLink,
  ArrowUp, ArrowDown, Minus, Table2, Route, Cpu, Clock, History,
} from 'lucide-react'
import GlassCard from '../components/ui/GlassCard'
import AnimatedNumber from '../components/ui/AnimatedNumber'
import Sparkline from '../components/charts/Sparkline'
import LiveMap from '../components/map/LiveMap'
import { useStationData } from '../hooks/StationContext'
import { useHistory } from '../hooks/useHistory'
import { getMq135Status } from '../utils/mq135'

const fadeUp = (i = 0) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay: i * 0.06 },
})

function CardHeader({ icon: Icon, title, subtitle, right }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/5 text-aurora-mint">
          <Icon size={16} />
        </span>
        <div>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {right}
    </div>
  )
}

function Trend({ delta, decimals }) {
  if (delta == null) return null
  if (Math.abs(delta) < 0.5 * 10 ** -decimals) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-white/5 px-1.5 py-0.5 text-[11px] text-slate-400">
        <Minus size={10} /> steady
      </span>
    )
  }
  const up = delta > 0
  return (
    <span className="inline-flex items-center gap-0.5 rounded-md bg-white/5 px-1.5 py-0.5 text-[11px] text-slate-300">
      {up ? <ArrowUp size={10} /> : <ArrowDown size={10} />}
      {Math.abs(delta).toFixed(decimals)}
    </span>
  )
}

function MetricCard({ icon: Icon, label, value, unit, decimals = 1, delta, data, dataKey, color }) {
  return (
    <GlassCard className="overflow-hidden pb-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Icon size={15} style={{ color }} />
          {label}
        </div>
        <Trend delta={delta} decimals={decimals} />
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="font-mono text-3xl font-medium text-white">
          <AnimatedNumber value={value} decimals={decimals} />
        </span>
        <span className="text-sm text-slate-500">{unit}</span>
      </div>
      <div className="-mx-5 mt-1">
        <Sparkline data={data} dataKey={dataKey} color={color} />
      </div>
    </GlassCard>
  )
}

function Stat({ label, value, warn }) {
  return (
    <div className="rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2.5">
      <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className={`mt-0.5 font-mono text-sm ${warn ? 'text-amber-400' : 'text-white'}`}>{value}</div>
    </div>
  )
}

function formatUptime(ms) {
  if (ms == null) return '—'
  const totalSec = Math.floor(ms / 1000)
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec % 60
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
}

export default function Live() {
  const { latest, trail, hasFix } = useStationData()
  const [showAllHistory, setShowAllHistory] = useState(false)
  const { data: allHistory } = useHistory()

  if (!latest) {
    return (
      <div className="grid place-items-center py-32 text-slate-400">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-aurora-mint" />
        <p className="mt-4 text-sm">Waiting for the first reading from Firebase…</p>
      </div>
    )
  }

  const history = trail.slice(-60)
  const ref = trail[Math.max(0, trail.length - 11)]
  const deltaOf = (key) =>
    ref && latest[key] != null && ref[key] != null ? latest[key] - ref[key] : null
  const rows = showAllHistory ? [...allHistory].reverse() : trail.slice(-8).reverse()
  const mapsUrl = hasFix ? `https://www.google.com/maps?q=${latest.latitude},${latest.longitude}` : null

  return (
    <div className="space-y-4">
      {/* Page header */}
      <motion.div {...fadeUp(0)} className="flex flex-wrap items-end justify-between gap-3 pb-2">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
            Live <span className="text-gradient">Station</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Real-time DHT22 &amp; GPS telemetry · updated {format(latest.timestamp, 'HH:mm:ss')}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span
            className={`rounded-lg border px-3 py-1.5 ${
              hasFix
                ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
                : 'border-amber-400/30 bg-amber-400/10 text-amber-300'
            }`}
          >
            {hasFix ? 'GPS fix acquired' : 'No GPS fix'}
          </span>
        </div>
      </motion.div>

      {/* Row 1: map + side panel */}
      <div className="grid gap-4 lg:grid-cols-12">
        <motion.div {...fadeUp(1)} className="lg:col-span-8">
          <GlassCard className="flex h-full flex-col overflow-hidden p-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
              <CardHeader icon={Route} title="Live route" subtitle={`${trail.length} readings in session`} />
            </div>
            <div className="relative min-h-[420px] flex-1">
              <LiveMap
                trail={trail}
                latest={latest}
                hasFix={hasFix}
                aqi={{ color: '#34d399', label: 'Live' }}
                className="absolute inset-0"
              />
            </div>
          </GlassCard>
        </motion.div>

        <div className="space-y-4 lg:col-span-4">
          <motion.div {...fadeUp(2)}>
            <GlassCard className="p-5">
              <CardHeader
                icon={Thermometer}
                title="DHT22 Environment"
                subtitle="Live temperature & humidity"
                right={
                  <span className="rounded-md bg-emerald-400/20 px-2 py-1 text-[11px] font-semibold text-emerald-300">
                    Active
                  </span>
                }
              />
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Temperature</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-white">
                    <AnimatedNumber value={latest.temperature} decimals={1} />
                    <span className="ml-1 text-xs text-slate-500">°C</span>
                  </div>
                </div>
                <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Humidity</div>
                  <div className="mt-1 font-mono text-2xl font-semibold text-white">
                    <AnimatedNumber value={latest.humidity} decimals={1} />
                    <span className="ml-1 text-xs text-slate-500">%</span>
                  </div>
                </div>
              </div>
            </GlassCard>
          </motion.div>

          <motion.div {...fadeUp(3)}>
            <GlassCard className="p-5">
              <CardHeader
                icon={Navigation}
                title="GPS &amp; Device Telemetry"
                subtitle="ESP32 + NEO-6M"
                right={
                  mapsUrl && (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-aurora-mint hover:underline"
                    >
                      Maps <ExternalLink size={11} />
                    </a>
                  )
                }
              />
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Stat label="Latitude" value={hasFix ? latest.latitude.toFixed(6) : 'No fix'} warn={!hasFix} />
                <Stat label="Longitude" value={hasFix ? latest.longitude.toFixed(6) : 'No fix'} warn={!hasFix} />
                <Stat label="GPS Fix" value={hasFix ? 'Valid' : 'No fix'} warn={!hasFix} />
                <Stat label="Uptime" value={formatUptime(latest.device_uptime_ms)} />
              </div>
            </GlassCard>
          </motion.div>
        </div>
      </div>

      {/* Row 2: metric sparklines */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <motion.div {...fadeUp(4)}>
          <MetricCard
            icon={Thermometer}
            label="Temperature"
            value={latest.temperature}
            unit="°C"
            delta={deltaOf('temperature')}
            data={history}
            dataKey="temperature"
            color="#fb923c"
          />
        </motion.div>
        <motion.div {...fadeUp(5)}>
          <MetricCard
            icon={Droplets}
            label="Humidity"
            value={latest.humidity}
            unit="%"
            delta={deltaOf('humidity')}
            data={history}
            dataKey="humidity"
            color="#38bdf8"
          />
        </motion.div>
        <motion.div {...fadeUp(6)}>
          <MetricCard
            icon={Cpu}
            label={`MQ135 (${getMq135Status(latest.mq135_adc).status})`}
            value={latest.mq135_adc ?? 0}
            unit="ADC"
            decimals={0}
            delta={deltaOf('mq135_adc')}
            data={history}
            dataKey="mq135_adc"
            color={getMq135Status(latest.mq135_adc).color}
          />
        </motion.div>
        <motion.div {...fadeUp(7)}>
          <GlassCard className="h-full">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Clock size={15} className="text-aurora-mint" />
              Device Uptime &amp; MQ135
            </div>
            <div className="mt-2 font-mono text-3xl font-medium text-white">
              {formatUptime(latest.device_uptime_ms)}
            </div>
            <div className="mt-2 text-xs text-slate-500">
              AO: {latest.mq135_ao_voltage != null ? `${latest.mq135_ao_voltage.toFixed(3)}V` : '—'} · Rs:{' '}
              {latest.mq135_rs_ohms != null ? `${Math.round(latest.mq135_rs_ohms)} Ω` : '—'}
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* Row 3: recent readings table */}
      <motion.div {...fadeUp(8)}>
        <GlassCard className="p-5">
          <CardHeader
            icon={Table2}
            title={showAllHistory ? `All history (${rows.length})` : 'Recent readings'}
            subtitle="Latest packets from Firebase Realtime Database"
            right={
              <button
                type="button"
                onClick={() => setShowAllHistory((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
              >
                <History size={13} className="text-aurora-mint" />
                {showAllHistory ? 'Show recent (8)' : `View all history (${allHistory.length})`}
              </button>
            }
          />
          <div className="mt-4 max-h-[420px] overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-ink-950/95 backdrop-blur">
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="py-2 pr-4">#</th>
                  <th className="py-2 pr-4">Time</th>
                  <th className="py-2 pr-4">Temp (°C)</th>
                  <th className="py-2 pr-4">Humidity (%)</th>
                  <th className="py-2 pr-4">MQ135 ADC</th>
                  <th className="py-2 pr-4">Air Status</th>
                  <th className="py-2 pr-4">AO (V)</th>
                  <th className="py-2 pr-4">GPS Fix</th>
                  <th className="py-2">Uptime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono text-slate-300">
                {rows.map((r, i) => {
                  const mq = getMq135Status(r.mq135_adc)
                  return (
                    <tr key={`${r.timestamp}-${i}`}>
                      <td className="py-2 pr-4 text-slate-500">{rows.length - i}</td>
                      <td className="py-2 pr-4 text-slate-400">{format(r.timestamp, 'HH:mm:ss')}</td>
                      <td className="py-2 pr-4">{r.temperature != null ? r.temperature.toFixed(1) : '—'}</td>
                      <td className="py-2 pr-4">{r.humidity != null ? r.humidity.toFixed(1) : '—'}</td>
                      <td className="py-2 pr-4">{r.mq135_adc ?? '—'}</td>
                      <td className="py-2 pr-4 font-sans font-medium" style={{ color: mq.color }}>{mq.status}</td>
                      <td className="py-2 pr-4">{r.mq135_ao_voltage != null ? r.mq135_ao_voltage.toFixed(3) : '—'}</td>
                      <td className="py-2 pr-4">{r.gps_valid ? 'Valid' : 'No fix'}</td>
                      <td className="py-2">{formatUptime(r.device_uptime_ms)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  )
}
