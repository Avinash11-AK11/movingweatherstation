import { Radio } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row">
        <span className="flex items-center gap-2 font-display font-medium text-slate-300">
          <Radio size={15} className="text-aurora-mint" /> AirTrail
        </span>
        <span>ESP32 · NEO-6M · DHT22 · Firebase · React</span>
      </div>
    </footer>
  )
}