import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'amber'

const styles: Record<Variant, string> = {
  primary:
    'bg-blue text-[#0f1117] hover:bg-[#6aa4ff] font-semibold shadow-[0_0_0_1px_rgba(61,139,255,0.35),0_8px_24px_rgba(61,139,255,0.18)]',
  secondary:
    'bg-surface-2 text-ink border border-line hover:border-blue/40 hover:bg-surface-3',
  ghost: 'bg-transparent text-mute hover:text-ink hover:bg-white/5',
  danger: 'bg-bad/10 text-bad hover:bg-bad/20',
  amber: 'bg-amber text-[#0f1117] hover:bg-[#ffc14d] font-semibold',
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; children: ReactNode }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-[4px] px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
