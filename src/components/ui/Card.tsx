import { motion, type HTMLMotionProps } from 'framer-motion'
import type { ReactNode } from 'react'
import { useMotionPrefs } from '../../lib/motion'

export function Card({
  className = '',
  interactive = false,
  children,
  ...rest
}: HTMLMotionProps<'div'> & { children: ReactNode; interactive?: boolean }) {
  const { reduced } = useMotionPrefs()
  return (
    <motion.div
      whileHover={interactive && !reduced ? { y: -3 } : undefined}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className={`rounded-[12px] border border-line bg-surface ${
        interactive
          ? 'transition-shadow hover:border-blue/35 hover:shadow-[0_0_0_1px_rgba(61,139,255,0.18),0_16px_40px_rgba(0,0,0,0.35)]'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

export function CardHeader({
  title,
  subtitle,
  action,
  kicker,
}: {
  title: string
  subtitle?: string
  kicker?: string
  action?: ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
      <div>
        {kicker ? <div className="label-kicker mb-1">{kicker}</div> : null}
        <h2 className="font-display text-sm font-semibold tracking-tight text-ink">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-xs text-mute">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  )
}
