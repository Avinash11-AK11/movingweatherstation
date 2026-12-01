import { useEffect } from 'react'
import { motion, useSpring, useTransform } from 'motion/react'

export default function AnimatedNumber({ value, decimals = 1 }) {
  const spring = useSpring(value ?? 0, { stiffness: 90, damping: 20 })
  const text = useTransform(spring, (v) => v.toFixed(decimals))

  useEffect(() => {
    if (value != null) spring.set(value)
  }, [value, spring])

  if (value == null) return <span>—</span>
  return <motion.span>{text}</motion.span>
}