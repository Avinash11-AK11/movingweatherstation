import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { ArrowRight, Droplets, MapPin } from 'lucide-react'
import clsx from 'clsx'
import GlassCard from '../ui/GlassCard'
import AnimatedNumber from '../ui/AnimatedNumber'
import Sparkline from '../charts/Sparkline'
import { useStationData } from '../../hooks/StationContext'
import { getMq135Status } from '../../utils/mq135'

function MiniStat({ label, value, unit, decimals = 1 }) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5">
      <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-0.5 font-mono text-lg text-white">
        <AnimatedNumber value={value} decimals={decimals} />
        <span className="ml-1 text-xs text-slate-500">{unit}</span>
      </div>
    </div>
  )
}

function PreviewCard() {
  const { latest, trail, status } = useStationData()
  const mq = getMq135Status(latest?.mq135_adc)
  const accentColor = mq.color === '#64748b' ? '#34d399' : mq.color

  return (
    <GlassCard
      className="relative overflow-hidden p-6"
      style={{ boxShadow: `0 0 110px -40px ${accentColor}` }}
    >
      <div
        className="absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-25 blur-3xl"
        style={{ backgroundColor: accentColor }}
      />

      <div className="relative flex items-center justify-between">
        <span className="flex items-center gap-2 text-xs text-slate-400">
          <span className="relative flex h-2 w-2">
            {status === 'live' && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            )}
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          Live from the station
        </span>
        <span className="flex items-center gap-1.5 text-xs font-medium" style={{ color: mq.color }}>
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: mq.color }} />
          {mq.status}
        </span>
      </div>

      <div className="relative mt-6 flex items-end gap-4">
        <span className="font-mono text-7xl font-semibold leading-none text-white">
          {latest?.temperature != null ? latest.temperature.toFixed(1) : '—'}
        </span>
        <div className="mb-1">
          <div className="text-xs uppercase tracking-widest text-slate-500">Temperature</div>
          <div className="text-xl font-semibold text-emerald-400">°C</div>
        </div>
      </div>

      <div className="relative -mx-6 mt-4">
        <Sparkline data={trail.slice(-40)} dataKey="temperature" color={accentColor} height={70} />
      </div>

      <div className="relative mt-2 grid grid-cols-3 gap-2">
        <MiniStat label="Temp" value={latest?.temperature} unit="°C" />
        <MiniStat label="Humidity" value={latest?.humidity} unit="%" />
        <MiniStat label="MQ135" value={latest?.mq135_adc} unit="ADC" decimals={0} />
      </div>
    </GlassCard>
  )
}

function FloatingChip({ className, z, children }) {
  return (
    <div
      className={clsx(
        'glass absolute hidden items-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-200 sm:flex',
        className,
      )}
      style={{ transform: `translateZ(${z}px)` }}
    >
      {children}
    </div>
  )
}

// Tilts toward the mouse and leans back as the hero scrolls out of view.
function Tilt3D({ scrollProgress, children }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 140, damping: 18 })
  const sy = useSpring(my, { stiffness: 140, damping: 18 })

  const rotateY = useTransform(sx, [-0.5, 0.5], [-12, 12])
  const rotXMouse = useTransform(sy, [-0.5, 0.5], [10, -10])
  const rotXScroll = useTransform(scrollProgress, [0, 1], [0, 32])
  const rotateX = useTransform([rotXMouse, rotXScroll], ([a, b]) => a + b)
  const y = useTransform(scrollProgress, [0, 1], [0, 80])
  const scale = useTransform(scrollProgress, [0, 1], [1, 0.88])

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const onLeave = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <div onMouseMove={onMove} onMouseLeave={onLeave} style={{ perspective: 1200 }}>
      <motion.div
        className="relative"
        style={{ rotateX, rotateY, y, scale, transformStyle: 'preserve-3d' }}
      >
        {children}
      </motion.div>
    </div>
  )
}

export default function Hero() {
  const ref = useRef(null)
  const { latest } = useStationData()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const textY = useTransform(scrollYProgress, [0, 1], [0, -70])
  const textOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.15])

  return (
    <section ref={ref} className="grid items-center gap-12 py-8 lg:grid-cols-2 lg:py-16">
      <motion.div style={{ y: textY, opacity: textOpacity }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-aurora-mint" />
            Mobile weather &amp; telemetry station
          </span>

          <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl">
            Weather telemetry, <span className="text-gradient">mapped as it moves.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-400">
            A battery-powered ESP32 station with a DHT22 sensor and GPS that measures
            temperature and humidity while it travels, and streams every reading to Firebase
            Realtime Database in real time.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/live"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-aurora-mint to-aurora-indigo px-5 py-3 text-sm font-semibold text-ink-950 transition hover:brightness-110"
            >
              Open live dashboard <ArrowRight size={16} />
            </Link>
            <a
              href="#how"
              className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10"
            >
              How it works
            </a>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.15 }}
      >
        <Tilt3D scrollProgress={scrollYProgress}>
          <PreviewCard />
          <FloatingChip className="-left-5 top-12" z={70}>
            <MapPin size={13} className="text-aurora-indigo" />
            ESP32 + DHT22 + MQ135
          </FloatingChip>
          <FloatingChip className="-right-4 bottom-24" z={110}>
            <Droplets size={13} className="text-aurora-mint" />
            Humidity {latest?.humidity != null ? `${latest.humidity.toFixed(1)}%` : '—'}
          </FloatingChip>
        </Tilt3D>
      </motion.div>
    </section>
  )
}