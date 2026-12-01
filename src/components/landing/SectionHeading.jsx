import Reveal from '../ui/Reveal'

export default function SectionHeading({ eyebrow, title, children }) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-aurora-mint">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        {title}
      </h2>
      {children && <p className="mt-4 leading-relaxed text-slate-400">{children}</p>}
    </Reveal>
  )
}