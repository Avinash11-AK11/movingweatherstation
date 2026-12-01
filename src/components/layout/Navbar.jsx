import { NavLink } from 'react-router-dom'
import { motion } from 'motion/react'
import { Radio } from 'lucide-react'
import clsx from 'clsx'
import StatusPill from '../ui/StatusPill'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/live', label: 'Live' },
  { to: '/replay', label: 'Replay' },
  { to: '/analytics', label: 'Analytics' },
]

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <nav className="glass flex w-full max-w-5xl items-center justify-between rounded-2xl px-4 py-2.5">
        <NavLink
          to="/"
          className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-white"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-aurora-mint to-aurora-indigo text-ink-950">
            <Radio size={16} strokeWidth={2.5} />
          </span>
          AirTrail
        </NavLink>

        <ul className="flex items-center gap-1">
          {LINKS.map((l) => (
            <li key={l.to}>
              <NavLink
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  clsx(
                    'relative rounded-lg px-3.5 py-1.5 text-sm transition-colors',
                    isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-lg bg-white/10"
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                      />
                    )}
                    <span className="relative">{l.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="hidden sm:block">
          <StatusPill />
        </div>
      </nav>
    </header>
  )
}