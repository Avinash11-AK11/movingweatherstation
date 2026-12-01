import { Cpu, CloudUpload, Calculator, LayoutDashboard } from 'lucide-react'
import SectionHeading from './SectionHeading'
import Reveal from '../ui/Reveal'
import GlassCard from '../ui/GlassCard'

const STEPS = [
  {
    icon: Cpu,
    title: 'Sense',
    text: 'The ESP32 reads the DHT22, MQ135 air-quality sensor, and GPS module every 5 seconds.',
  },
  {
    icon: CloudUpload,
    title: 'Send',
    text: 'Each reading goes over WiFi as a small JSON packet to Firebase Realtime Database.',
  },
  {
    icon: Calculator,
    title: 'Store',
    text: 'Updates weather_station/latest for live view and appends to weather_station/readings.',
  },
  {
    icon: LayoutDashboard,
    title: 'Visualize',
    text: 'The dashboard updates instantly: live map, temperature, humidity, and telemetry charts.',
  },
]

const SAMPLE = `{
  "device_uptime_ms": 30000,
  "gps_datetime_utc": "2000-00-00T00:00:00Z",
  "gps_valid": false,
  "humidity": 38,
  "mq135_adc": 872,
  "mq135_ao_voltage": 1.731,
  "mq135_pin_voltage": 0.866,
  "satellites": 0,
  "temperature": 28
}`

export default function Pipeline() {
  return (
    <section id="how" className="scroll-mt-28 py-20">
      <SectionHeading eyebrow="How it works" title="From sensor to screen in seconds">
        No servers to manage. The device writes to Firebase and the website listens, so new
        readings appear the moment they are sent.
      </SectionHeading>

      <div className="mt-12 grid gap-6 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.07}>
              <GlassCard className="flex items-start gap-4 p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-aurora-mint/20 to-aurora-indigo/20 text-aurora-mint">
                  <s.icon size={19} />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-600">0{i + 1}</span>
                    <h3 className="font-semibold text-white">{s.title}</h3>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-400">{s.text}</p>
                </div>
              </GlassCard>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1} className="lg:col-span-2">
          <GlassCard className="h-full p-0">
            <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
              <span className="ml-2 font-mono text-xs text-slate-500">weather_station/latest</span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-aurora-mint">
              {SAMPLE}
            </pre>
          </GlassCard>
        </Reveal>
      </div>
    </section>
  )
}