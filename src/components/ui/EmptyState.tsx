import type { ReactNode } from 'react'

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-3 flex size-11 items-center justify-center rounded-[8px] border border-line bg-surface-2 text-mute">
        {icon}
      </div>
      <p className="font-display text-sm font-medium text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-xs leading-5 text-mute">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
