import { formatCountdown } from '../../utils/time'
import { useNow } from '../../hooks/useNow'

export function Countdown({ target, className = '' }: { target: string; className?: string }) {
  const now = useNow(1000)
  const ended = new Date(target).getTime() <= now
  return (
    <span className={`font-mono tabular-nums ${ended ? 'text-mute' : className || 'text-amber'}`}>
      {ended ? 'en curso o acabó' : formatCountdown(target, now)}
    </span>
  )
}
