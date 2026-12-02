import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'amber'

const styles: Record<Variant, string> = {
  primary:
    'bg-blue-600 text-white hover:bg-blue-500 shadow-[0_0_0_1px_rgba(59,130,246,0.3),0_8px_20px_rgba(37,99,235,0.18)]',
  secondary:
    'bg-surface-2 text-ink border border-line hover:bg-surface-3 hover:border-[#3a4154]',
  ghost: 'bg-transparent text-mute hover:text-ink hover:bg-white/5',
  danger: 'bg-red-500/10 text-red-400 hover:bg-red-500/20',
  amber: 'bg-amber-500 text-[#0f1117] hover:bg-amber-400 font-semibold',
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; children: ReactNode }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
