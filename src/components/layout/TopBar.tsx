import { Bell, Menu } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { formatDateLong } from '../../utils/time'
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
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-[#0f1117]/90 px-4 backdrop-blur-md lg:px-6">
      <button
        type="button"
        onClick={onMenu}
        className="rounded-xl p-2 text-mute hover:bg-white/5 hover:text-ink lg:hidden"
        aria-label="Abrir menú"
      >
        <Menu className="size-5" />
      </button>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-base font-semibold tracking-tight text-ink lg:text-lg">{title}</h1>
        <p className="hidden truncate text-[11px] text-mute sm:block">{formatDateLong()} · hora de Bogotá</p>
      </div>
      <div className="relative hidden shrink-0 text-mute sm:block" title="Notificaciones">
        <Bell className="size-5" />
        {alertCount > 0 && (
          <span className="absolute -top-1 -right-1 size-2 rounded-full bg-amber-400" />
        )}
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        <div className="whitespace-nowrap text-xs font-medium text-ink">{user?.name}</div>
        <div className="text-[11px] capitalize text-mute">{user?.role}</div>
      </div>
    </header>
  )
}
