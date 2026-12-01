import clsx from 'clsx'
import GlassCard from './GlassCard'

export default function ChartCard({ title, subtitle, right, children, className }) {
  return (
    <GlassCard className={clsx('p-5', className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        {right}
      </div>
      {children}
    </GlassCard>
  )
}