import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform,
} from 'motion/react'
import clsx from 'clsx'
import { getCategory } from '../../utils/aqi'

// Illustrative route. It is not a real GPS trace.
const ROUTE = 'M 40 320 C 120 120, 210 380, 300 230 S 470 60, 520 190 S 620 330, 670 120'

// [progress, AQI] keyframes for the story
const PROFILE = [
  [0, 32],
  [0.25, 74],
  [0.5, 142],
  [0.72, 228],
  [1, 88],
]

const STEPS = [
  {
    title: 'Setting off',
    text: 'Open roads on the edge of the city. Particulate levels are low and the trail is drawn in green.',
  },
  {
    title: 'Into the city',
    text: 'Traffic builds up. PM2.5 climbs and the trail shifts from green toward yellow.',
  },
  {
    title: 'Busy junction',
    text: 'Dense traffic and idling vehicles push readings into the Poor range.',
  },
  {
    title: 'Clearing the area',
    text: 'Back toward open air, the readings settle and the colors cool down again.',
  },
]

const BLOCKS = [
  { l: '6%', t: '62%', w: '16%', h: '24%' },
  { l: '26%', t: '10%', w: '14%', h: '20%' },
  { l: '44%', t: '64%', w: '18%', h: '22%' },
  { l: '58%', t: '12%', w: '12%', h: '26%' },
  { l: '74%', t: '58%', w: '16%', h: '26%' },
  { l: '12%', t: '14%', w: '10%', h: '16%' },
  { l: '84%', t: '14%', w: '9%', h: '20%' },
]

function aqiAt(p) {
  for (let i = 1; i < PROFILE.length; i++) {
    const [p1, a1] = PROFILE[i]
    if (p <= p1) {
      const [p0, a0] = PROFILE[i - 1]
      return a0 + ((a1 - a0) * (p - p0)) / (p1 - p0)
    }
  }
  return PROFILE[PROFILE.length - 1][1]
}

const GRID = {
  backgroundImage:
    'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
  backgroundSize: '44px 44px',
}

export default function Journey() {
  const sectionRef = useRef(null)
  const pathRef = useRef(null)
  const markerRef = useRef(null)
  const [segments, setSegments] = useState([])
  const [view, setView] = useState({ aqi: PROFILE[0][1], step: 0 })

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  })

  const rotateX = useTransform(scrollYProgress, [0, 1], [64, 40])
  const rotateZ = useTransform(scrollYProgress, [0, 1], [-32, -8])
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.92, 1.02, 1])

  const update = (v) => {
    const path = pathRef.current
    if (!path) return
    const pt = path.getPointAtLength(path.getTotalLength() * v)
    markerRef.current?.setAttribute('transform', `translate(${pt.x} ${pt.y})`)
    const aqi = Math.round(aqiAt(v))
    const step = Math.min(STEPS.length - 1, Math.floor(v * STEPS.length))
    setView((prev) => (prev.aqi === aqi && prev.step === step ? prev : { aqi, step }))
  }

  useMotionValueEvent(scrollYProgress, 'change', update)

  // Build small colored segments along the route, colored by AQI at each point.
  useEffect(() => {
    const path = pathRef.current
    const len = path.getTotalLength()
    const N = 90
    const pts = Array.from({ length: N + 1 }, (_, i) => path.getPointAtLength((len * i) / N))
    setSegments(
      pts.slice(1).map((pt, i) => ({
        x1: pts[i].x,
        y1: pts[i].y,
        x2: pt.x,
        y2: pt.y,
        color: getCategory(aqiAt((i + 1) / N)).color,
      })),
    )
    update(scrollYProgress.get())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const cat = getCategory(view.aqi)
  const layer = 'pointer-events-none absolute inset-0 h-full w-full overflow-visible'

  const lines = segments.map((s, i) => (
    <line
      key={i}
      x1={s.x1}
      y1={s.y1}
      x2={s.x2}
      y2={s.y2}
      stroke={s.color}
      strokeWidth="6"
      strokeLinecap="round"
    />
  ))

  return (
    <section ref={sectionRef} className="relative h-[380vh]">
      <div className="sticky top-24 flex h-[calc(100vh-7rem)] items-center">
        <div className="grid w-full items-center gap-8 lg:grid-cols-2">
          {/* Story column */}
          <div className="order-2 lg:order-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-aurora-mint">
              Follow one trip
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Watch the air change <span className="text-gradient">along the route</span>
            </h2>

            <div className="mt-8 flex items-end gap-4">
              <span className="font-mono text-6xl font-semibold leading-none text-white">
                {view.aqi}
              </span>
              <div className="mb-1">
                <div className="text-xs uppercase tracking-widest text-slate-500">AQI</div>
                <div
                  className="text-lg font-semibold transition-colors duration-300"
                  style={{ color: cat.color }}
                >
                  {cat.label}
                </div>
              </div>
            </div>

            <div className="mt-6 min-h-[96px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={view.step}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                >
                  <h3 className="font-semibold text-white">{STEPS[view.step].title}</h3>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-400">
                    {STEPS[view.step].text}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-6 flex max-w-md gap-2">
              {STEPS.map((s, i) => (
                <div
                  key={s.title}
                  className={clsx(
                    'h-1 flex-1 rounded-full transition-colors duration-300',
                    i <= view.step ? 'bg-aurora-mint' : 'bg-white/10',
                  )}
                />
              ))}
            </div>
            <p className="mt-5 text-xs text-slate-600">
              Illustrative route. Scroll to move the station.
            </p>
          </div>

          {/* 3D map plane */}
          <div className="order-1 mx-auto w-full max-w-[560px] lg:order-2" style={{ perspective: 1400 }}>
            <motion.div
              className="relative aspect-[7/4] w-full"
              style={{ rotateX, rotateZ, scale, transformStyle: 'preserve-3d' }}
            >
              {/* ground shadow */}
              <div
                className="absolute inset-4 rounded-3xl bg-black/60 blur-2xl"
                style={{ transform: 'translateZ(-60px)' }}
              />

              {/* base plane */}
              <div className="glass absolute inset-0 overflow-hidden rounded-3xl">
                <div className="absolute inset-0" style={GRID} />
                {BLOCKS.map((b, i) => (
                  <div
                    key={i}
                    className="absolute rounded-lg border border-white/5 bg-white/[0.03]"
                    style={{ left: b.l, top: b.t, width: b.w, height: b.h }}
                  />
                ))}
              </div>

              {/* route layer */}
              <svg viewBox="0 0 700 400" className={layer} style={{ transform: 'translateZ(24px)' }}>
                <defs>
                  <mask id="route-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width="700" height="400">
                    <motion.path
                      d={ROUTE}
                      fill="none"
                      stroke="white"
                      strokeWidth="20"
                      style={{ pathLength: scrollYProgress }}
                    />
                  </mask>
                </defs>

                <path
                  ref={pathRef}
                  d={ROUTE}
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray="2 10"
                />

                <g mask="url(#route-reveal)" opacity="0.5" style={{ filter: 'blur(8px)' }}>
                  {lines}
                </g>
                <g mask="url(#route-reveal)">{lines}</g>

                <circle cx="40" cy="320" r="6" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
                <circle cx="670" cy="120" r="6" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
              </svg>

              {/* station marker, floating above the route */}
              <svg viewBox="0 0 700 400" className={layer} style={{ transform: 'translateZ(56px)' }}>
                <g ref={markerRef} transform="translate(40 320)">
                  <circle r="24" fill={cat.color} opacity="0.2" style={{ transition: 'fill 0.3s' }} />
                  <circle
                    r="9"
                    fill={cat.color}
                    stroke="#fff"
                    strokeWidth="3"
                    style={{ transition: 'fill 0.3s' }}
                  />
                </g>
              </svg>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}