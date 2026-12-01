import { Map, Thermometer, History, BarChart3, Satellite, Zap } from 'lucide-react'
import SectionHeading from './SectionHeading'
import Reveal from '../ui/Reveal'
import GlassCard from '../ui/GlassCard'

const FEATURES = [
  { icon: Map, title: 'Live tracking', text: 'Watch the station move on an OpenStreetMap view with a pulsing position marker.' },
  { icon: Thermometer, title: 'DHT22 weather', text: 'Real-time temperature and relative humidity streamed directly from the ESP32.' },
  { icon: History, title: 'Journey replay', text: 'Scrub through a finished trip and see how temperature and humidity changed.' },
  { icon: BarChart3, title: 'Analytics', text: 'Charts over time, trip summaries and min/max weather stats.' },
  { icon: Satellite, title: 'GPS telemetry', text: 'Satellite lock status, UTC timestamp, and coordinates when GPS fix is active.' },
  { icon: Zap, title: 'Firebase Realtime', text: 'Instant updates via Firebase Realtime Database with zero polling delay.' },
]

export default function Features() {
  return (
    <section className="py-20">
      <SectionHeading eyebrow="Dashboard" title="Built to make the data obvious" />
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
<Reveal key={f.title} delay={(i % 3) * 0.07} tilt>
                <GlassCard className="h-full p-6">
              <f.icon size={20} className="text-aurora-mint" />
              <h3 className="mt-4 font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.text}</p>
            </GlassCard>
          </Reveal>
        ))}
      </div>
    </section>
  )
}