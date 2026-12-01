import clsx from 'clsx'
import { useStationData } from '../../hooks/StationContext'

const STATES = {
  live: { label: 'Live', dot: 'bg-emerald-400' },
  connecting: { label: 'Connecting', dot: 'bg-amber-400' },
  offline: { label: 'Offline', dot: 'bg-rose-400' },
}

export default function StatusPill() {
  const { status, isDemo } = useStationData()
  const s = STATES[status]

  return (
    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300">
      <span className="relative flex h-2 w-2">
        {status === 'live' && (
          <span className={clsx('absolute inline-flex h-full w-full animate-ping rounded-full opacity-60', s.dot)} />
        )}
        <span className={clsx('relative inline-flex h-2 w-2 rounded-full', s.dot)} />
      </span>
      {s.label}
      {isDemo && <span className="text-slate-500">· Demo</span>}
    </div>
  )
}