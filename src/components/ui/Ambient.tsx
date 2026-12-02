import type { ReactNode } from 'react'

export function Ambient({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`ambient-root ${className}`}>
      <div className="ambient-grid" aria-hidden />
      <div className="ambient-noise" aria-hidden />
      <div className="ambient-vignette" aria-hidden />
      <div className="ambient-content h-full">{children}</div>
    </div>
  )
}
