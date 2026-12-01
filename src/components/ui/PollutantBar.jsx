import { motion } from 'motion/react'

export default function PollutantBar({ label, value, subAqi, who, cpcb, color }) {
  const max = Math.max(cpcb * 1.6, value ?? 0)
  const at = (n) => `${Math.min((n / max) * 100, 100)}%`

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-200">{label}</span>
          {subAqi != null && (
            <span
              className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-950"
              style={{ backgroundColor: color }}
            >
              AQI {subAqi}
            </span>
          )}
        </div>
        <span className="font-mono text-sm text-white">
          {value == null ? '—' : value.toFixed(1)}
          <span className="ml-1 text-slate-500">µg/m³</span>
        </span>
      </div>

      <div className="relative h-2.5 rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color, boxShadow: `0 0 12px ${color}88` }}
          initial={{ width: 0 }}
          animate={{ width: at(value ?? 0) }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
        />
        {[
          ['WHO', who],
          ['CPCB', cpcb],
        ].map(([name, limit]) => (
          <div key={name} className="absolute -bottom-1 -top-1 w-px bg-white/60" style={{ left: at(limit) }}>
            <span className="absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap text-[10px] text-slate-500">
              {name} {limit}
            </span>
          </div>
        ))}
      </div>
      <div className="h-5" />
    </div>
  )
}