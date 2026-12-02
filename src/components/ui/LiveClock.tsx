import { formatClock } from '../../utils/time'
import { useNow } from '../../hooks/useNow'

export function LiveClock({ className = '' }: { className?: string }) {
  const now = useNow(1000)
  return (
    <time className={`font-mono tabular-nums ${className}`} dateTime={new Date(now).toISOString()}>
      {formatClock(new Date(now))}
    </time>
  )
}
