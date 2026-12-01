import clsx from 'clsx'

export default function GlassCard({ className, children, ...props }) {
  return (
    <div className={clsx('glass rounded-2xl p-5', className)} {...props}>
      {children}
    </div>
  )
}