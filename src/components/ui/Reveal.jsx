import { motion } from 'motion/react'

export default function Reveal({ children, delay = 0, className, tilt = false }) {
  return (
    <motion.div
      className={className}
      style={tilt ? { transformPerspective: 1000 } : undefined}
      initial={tilt ? { opacity: 0, y: 50, rotateX: 28, scale: 0.94 } : { opacity: 0, y: 20 }}
      whileInView={tilt ? { opacity: 1, y: 0, rotateX: 0, scale: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: tilt ? 0.8 : 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}