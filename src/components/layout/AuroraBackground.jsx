import { motion, useScroll, useTransform } from 'motion/react'

export default function AuroraBackground() {
  const { scrollY } = useScroll()
  const slow = useTransform(scrollY, [0, 4000], [0, -240])
  const mid = useTransform(scrollY, [0, 4000], [0, -520])
  const fast = useTransform(scrollY, [0, 4000], [0, -900])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink-950">
      <motion.div style={{ y: slow }} className="absolute -left-40 -top-40">
        <div className="h-[520px] w-[520px] animate-drift rounded-full bg-aurora-indigo/25 blur-[120px]" />
      </motion.div>
      <motion.div style={{ y: mid }} className="absolute -right-32 top-1/4">
        <div className="h-[460px] w-[460px] animate-drift-slow rounded-full bg-aurora-mint/20 blur-[120px]" />
      </motion.div>
      <motion.div style={{ y: fast }} className="absolute bottom-[-200px] left-1/3">
        <div className="h-[480px] w-[480px] animate-drift rounded-full bg-aurora-rose/10 blur-[130px]" />
      </motion.div>
      <motion.div style={{ y: slow }} className="grid-fade absolute inset-0" />
    </div>
  )
}