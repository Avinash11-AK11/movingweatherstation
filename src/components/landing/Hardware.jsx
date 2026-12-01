import { Cpu, Satellite, Thermometer, Wind, BatteryCharging } from 'lucide-react'
import SectionHeading from './SectionHeading'
import Reveal from '../ui/Reveal'
import GlassCard from '../ui/GlassCard'

const PARTS = [
  {
    icon: Cpu,
    name: 'ESP32',
    role: 'Microcontroller',
    text: 'Dual-core brain with built-in WiFi. Reads every sensor and uploads the data.',
    measures: ['WiFi', 'Processing'],
    color: '#5eead4',
  },
  {
    icon: Satellite,
    name: 'NEO-6M',
    role: 'GPS module',
    text: 'Tags every reading with an exact position so the route can be drawn on a map.',
    measures: ['Latitude', 'Longitude', 'Speed', 'Altitude'],
    color: '#818cf8',
  },
  {
    icon: Thermometer,
    name: 'DHT22',
    role: 'Environment sensor',
    text: 'Digital temperature and humidity sensor for accurate ambient weather readings.',
    measures: ['Temperature', 'Humidity'],
    color: '#fb923c',
  },
]

export default function Hardware() {
  return (
    <section className="py-20">
      <SectionHeading eyebrow="Hardware" title="Three modules, one portable station">
        Everything runs from a single battery, so the station can travel with a vehicle,
        a bicycle or a person.
      </SectionHeading>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PARTS.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.07} tilt>
            <GlassCard className="h-full p-5 transition hover:border-white/20">
              <span
                className="grid h-11 w-11 place-items-center rounded-xl"
                style={{ backgroundColor: `${p.color}22`, color: p.color }}
              >
                <p.icon size={20} />
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold text-white">{p.name}</h3>
              <p className="text-xs uppercase tracking-wider text-slate-500">{p.role}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">{p.text}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.measures.map((m) => (
                  <span
                    key={m}
                    className="rounded-md bg-white/5 px-2 py-1 text-[11px] text-slate-300"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </GlassCard>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.1} className="mt-4">
        <GlassCard className="flex items-center gap-3 px-5 py-3.5 text-sm text-slate-400">
          <BatteryCharging size={17} className="text-emerald-400" />
          Battery powered and wired on a breadboard, which keeps the prototype quick to rebuild and extend.
        </GlassCard>
      </Reveal>
    </section>
  )
}