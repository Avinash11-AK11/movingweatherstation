import { useMemo } from 'react'
import { Download, Thermometer, Droplets, Activity, Clock } from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import GlassCard from '../components/ui/GlassCard'
import ChartCard from '../components/ui/ChartCard'
import { useHistory } from '../hooks/useHistory'
import { getMq135Status, MQ135_CATEGORIES } from '../utils/mq135'

function formatUptime(ms) {
  if (ms == null) return '—'
  const totalSec = Math.floor(ms / 1000)
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec % 60
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
}

function downloadCsv(rows) {
  if (!rows.length) return
  const headers = ['index', 'temperature_c', 'humidity_pct', 'mq135_adc', 'mq135_ao_voltage', 'gps_valid', 'device_uptime_ms']
  const lines = [
    headers.join(','),
    ...rows.map((r, i) =>
      [
        i + 1,
        r.temperature ?? '',
        r.humidity ?? '',
        r.mq135_adc ?? '',
        r.mq135_ao_voltage ?? '',
        r.gps_valid ? 'true' : 'false',
        r.device_uptime_ms ?? '',
      ].join(',')
    ),
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'weather-station-analytics.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export default function Analytics() {
  const { data: readings, loading } = useHistory()

  const stats = useMemo(() => {
    if (!readings.length) return null
    const temps = readings.map((r) => r.temperature).filter((v) => v != null)
    const hums = readings.map((r) => r.humidity).filter((v) => v != null)
    const adcs = readings.map((r) => r.mq135_adc).filter((v) => v != null)
    const breakdown = MQ135_CATEGORIES.map((cat) => {
      const count = adcs.filter((v) => getMq135Status(v).status === cat.status).length
      const pct = adcs.length ? Math.round((count / adcs.length) * 100) : 0
      return { ...cat, count, pct }
    })
    const avg = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null)
    const min = (arr) => (arr.length ? Math.min(...arr) : null)
    const max = (arr) => (arr.length ? Math.max(...arr) : null)
    const lastUptime = readings[readings.length - 1]?.device_uptime_ms

    return {
      count: readings.length,
      uptime: formatUptime(lastUptime),
      avgTemp: avg(temps),
      minTemp: min(temps),
      maxTemp: max(temps),
      avgHum: avg(hums),
      minHum: min(hums),
      maxHum: max(hums),
      avgAdc: avg(adcs),
      minAdc: min(adcs),
      maxAdc: max(adcs),
      breakdown,
      chartData: readings.map((r, i) => ({
        label: `#${i + 1}`,
        temperature: r.temperature,
        humidity: r.humidity,
        mq135_adc: r.mq135_adc,
      })),
    }
  }, [readings])

  if (loading) {
    return (
      <div className="grid place-items-center py-32 text-slate-400">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-aurora-mint" />
        <p className="mt-4 text-sm">Loading analytics from Firebase…</p>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-white">Trip Analytics</h1>
        <p className="mt-3 text-slate-400">No readings found in Firebase Realtime Database yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 pb-2">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white">
            Trip <span className="text-gradient">Analytics</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            DHT22 temperature &amp; humidity summary from {stats.count} Firebase readings
          </p>
        </div>
        <button
          type="button"
          onClick={() => downloadCsv(readings)}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10"
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <GlassCard className="p-5">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Activity size={14} className="text-aurora-mint" /> Total Readings
          </div>
          <div className="mt-2 font-mono text-3xl font-semibold text-white">{stats.count}</div>
          <div className="mt-1 text-xs text-slate-500">From weather_station/readings</div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock size={14} className="text-aurora-indigo" /> Device Uptime
          </div>
          <div className="mt-2 font-mono text-3xl font-semibold text-white">{stats.uptime}</div>
          <div className="mt-1 text-xs text-slate-500">Latest session duration</div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Thermometer size={14} className="text-orange-400" /> Avg Temperature
          </div>
          <div className="mt-2 font-mono text-3xl font-semibold text-white">
            {stats.avgTemp != null ? `${stats.avgTemp.toFixed(1)} °C` : '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Min {stats.minTemp?.toFixed(1) ?? '—'}° · Max {stats.maxTemp?.toFixed(1) ?? '—'}°
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Droplets size={14} className="text-sky-400" /> Avg Humidity
          </div>
          <div className="mt-2 font-mono text-3xl font-semibold text-white">
            {stats.avgHum != null ? `${stats.avgHum.toFixed(1)} %` : '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Min {stats.minHum?.toFixed(1) ?? '—'}% · Max {stats.maxHum?.toFixed(1) ?? '—'}%
          </div>
        </GlassCard>
        <GlassCard className="p-5">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Activity size={14} className="text-violet-400" /> Avg MQ135 ADC
          </div>
          <div className="mt-2 font-mono text-3xl font-semibold text-white">
            {stats.avgAdc != null ? Math.round(stats.avgAdc) : '—'}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Min {stats.minAdc ?? '—'} · Max {stats.maxAdc ?? '—'}
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Temperature over time" subtitle="DHT22 (°C)">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.chartData}>
                <defs>
                  <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#fb923c" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#fb923c" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  minTickGap={35}
                  height={34}
                  label={{ value: 'Reading # (5s interval · oldest → latest)', position: 'insideBottom', offset: -2, fill: '#64748b', fontSize: 11 }}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  domain={['auto', 'auto']}
                  tickFormatter={(v) => `${v}°`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b1120',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="temperature"
                  stroke="#fb923c"
                  strokeWidth={2}
                  fill="url(#tempGrad)"
                  name="Temp (°C)"
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  connectNulls
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Humidity over time" subtitle="DHT22 (%)">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.chartData}>
                <defs>
                  <linearGradient id="humGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  minTickGap={35}
                  height={34}
                  label={{ value: 'Reading # (5s interval · oldest → latest)', position: 'insideBottom', offset: -2, fill: '#64748b', fontSize: 11 }}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  domain={['auto', 'auto']}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b1120',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="humidity"
                  stroke="#38bdf8"
                  strokeWidth={2}
                  fill="url(#humGrad)"
                  name="Humidity (%)"
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  connectNulls
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="MQ135 ADC over time" subtitle="Air quality raw ADC value">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.chartData}>
                <defs>
                  <linearGradient id="adcGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  minTickGap={35}
                  height={34}
                  label={{ value: 'Reading # (5s interval · oldest → latest)', position: 'insideBottom', offset: -2, fill: '#64748b', fontSize: 11 }}
                />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b1120',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="mq135_adc"
                  stroke="#a78bfa"
                  strokeWidth={2}
                  fill="url(#adcGrad)"
                  name="MQ135 ADC"
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 0 }}
                  connectNulls
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="MQ135 Air Quality Breakdown" subtitle="Share of readings by ADC status">
          <div className="space-y-3 pt-2">
            {stats.breakdown.map((b) => (
              <div key={b.status} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-200">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                    {b.status}
                  </span>
                  <span className="font-mono text-slate-400">
                    {b.count} ({b.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/5">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${b.pct}%`, backgroundColor: b.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
    </div>
  )
}
