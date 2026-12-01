import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Hero from '../components/landing/Hero'
import Pipeline from '../components/landing/Pipeline'
import Hardware from '../components/landing/Hardware'
import Features from '../components/landing/Features'
import Reveal from '../components/ui/Reveal'
import GlassCard from '../components/ui/GlassCard'
import Journey from '../components/landing/Journey'
const STATS = [
  { value: '3', label: 'Sensors (DHT22 + MQ135 + GPS)' },
  { value: '9', label: 'Data fields per reading' },
  { value: '5s', label: 'Update interval' },
  { value: 'Live', label: 'Streaming via Firebase' },
]

export default function Landing() {
  return (
    <div>
      <Hero />

      <Reveal>
        <GlassCard className="grid grid-cols-2 gap-px overflow-hidden p-0 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="bg-ink-950/40 px-6 py-5 text-center">
              <div className="font-mono text-3xl font-semibold text-white">{s.value}</div>
              <div className="mt-1 text-xs uppercase tracking-wider text-slate-500">{s.label}</div>
            </div>
          ))}
        </GlassCard>
      </Reveal>
      <Journey />

      <Pipeline />
      <Hardware />
      <Features />

      <Reveal className="py-12">
        <GlassCard className="relative overflow-hidden px-8 py-14 text-center">
          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-aurora-indigo/20 blur-3xl" />
          <div className="absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-aurora-mint/20 blur-3xl" />
          <h2 className="relative font-display text-3xl font-semibold text-white sm:text-4xl">
            See the weather <span className="text-gradient">as it changes</span>
          </h2>
          <p className="relative mx-auto mt-3 max-w-lg text-slate-400">
            Open the live dashboard and follow the station along its route.
          </p>
          <Link
            to="/live"
            className="relative mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-aurora-mint to-aurora-indigo px-6 py-3 text-sm font-semibold text-ink-950 transition hover:brightness-110"
          >
            Open live dashboard <ArrowRight size={16} />
          </Link>
        </GlassCard>
      </Reveal>
    </div>
  )
}