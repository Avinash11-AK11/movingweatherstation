import { format } from 'date-fns'

export default function ChartTooltip({ active, payload, label, units = {} }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-white/10 bg-ink-900/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      <div className="mb-1.5 text-slate-400">{format(label, 'HH:mm:ss')}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2 py-0.5">
          <i className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-slate-300">{p.name}</span>
          <span className="ml-auto pl-4 font-mono text-white">
            {Number(p.value).toFixed(1)}
            {units[p.dataKey] ?? ''}
          </span>
        </div>
      ))}
    </div>
  )
}