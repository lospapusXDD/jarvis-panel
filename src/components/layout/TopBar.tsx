import { Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { formatDateLong } from '../../utils/time'
import { PulseDot } from '../ui/Badge'
import { LiveClock } from '../ui/LiveClock'
import { titles } from './nav'

export function TopBar({
  onMenu,
  alertCount = 0,
}: {
  onMenu: () => void
  alertCount?: number
}) {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const title = titles[pathname] ?? 'Jarvis'

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-[#0f1117]/80 px-4 backdrop-blur-md lg:px-6">
      <button
        type="button"
        onClick={onMenu}
        className="rounded-[6px] p-2 text-mute hover:bg-white/5 hover:text-ink lg:hidden"
        aria-label="Abrir menú"
      >
        <Menu className="size-5" />
      </button>
      <div className="min-w-0 flex-1">
        <h1 className="truncate font-display text-base font-semibold tracking-tight text-ink lg:text-lg">{title}</h1>
        <p className="hidden truncate text-[11px] text-mute sm:block">{formatDateLong()}</p>
      </div>
      <div className="hidden items-center gap-2 rounded-[4px] border border-line px-2.5 py-1 sm:flex">
        <PulseDot tone={alertCount > 0 ? 'amber' : 'good'} />
        <span className="label-kicker !text-[9px]">{alertCount > 0 ? 'Alertas' : 'En vivo'}</span>
        <LiveClock className="text-xs text-ink" />
        <span className="label-kicker !text-[9px]">Bogotá</span>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        <div className="whitespace-nowrap text-xs font-medium text-ink">{user?.name}</div>
        <div className="label-kicker">{user?.role}</div>
      </div>
    </header>
  )
}
