import { motion } from 'motion/react'

export default function CategoryBreakdown({ share }) {
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-white/5">
        {share.map((c) => (
          <motion.div
            key={c.label}
            initial={{ width: 0 }}
            animate={{ width: `${c.pct}%` }}
            transition={{ duration: 0.8 }}
            style={{ backgroundColor: c.color }}
          />
        ))}
      </div>

      <ul className="mt-5 space-y-3">
        {share.map((c) => (
          <li key={c.label} className="flex items-center gap-3 text-sm">
            <i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
            <span className="flex-1 text-slate-300">{c.label}</span>
            <span className="font-mono text-slate-500">{c.count}</span>
            <span className="w-12 text-right font-mono text-white">{c.pct.toFixed(0)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}