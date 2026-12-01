import { motion } from 'motion/react'
import { AQI_CATEGORIES } from '../../utils/aqi'

const ARC = 'M 20 120 A 90 90 0 0 1 200 120'

export default function AqiGauge({ aqi }) {
  const value = aqi.aqi ?? 0
  const pct = Math.min(value, 500) / 500

  return (
    <div>
      <div className="relative mx-auto w-full max-w-[300px]">
        <svg viewBox="0 16 220 116" className="w-full">
          <path d={ARC} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="14" strokeLinecap="round" />
          <motion.path
            d={ARC}
            fill="none"
            stroke={aqi.color}
            strokeWidth="14"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: pct }}
            transition={{ type: 'spring', stiffness: 60, damping: 18 }}
            style={{ filter: `drop-shadow(0 0 10px ${aqi.color})` }}
          />
        </svg>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <span className="font-mono text-5xl font-semibold text-white">{aqi.aqi ?? '—'}</span>
          <span className="text-sm font-medium" style={{ color: aqi.color }}>
            {aqi.label}
          </span>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex h-2 overflow-hidden rounded-full">
          {AQI_CATEGORIES.map((c, i) => {
            const prev = i === 0 ? 0 : AQI_CATEGORIES[i - 1].max
            return (
              <div
                key={c.label}
                style={{ width: `${((c.max - prev) / 500) * 100}%`, backgroundColor: c.color, opacity: 0.85 }}
              />
            )
          })}
        </div>
        <div className="relative h-3">
          <motion.div
            className="absolute top-1 h-2 w-2 -translate-x-1/2 rotate-45 bg-white"
            animate={{ left: `${pct * 100}%` }}
            transition={{ type: 'spring', stiffness: 60, damping: 18 }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[10px] uppercase tracking-wider text-slate-500">
          <span>Good</span>
          <span>Severe</span>
        </div>
      </div>
    </div>
  )
}