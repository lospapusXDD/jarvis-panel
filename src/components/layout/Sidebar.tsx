import { LogOut } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Avatar } from '../ui/Avatar'
import { CountBadge } from '../ui/Badge'
import { Logo } from '../ui/Logo'
import { navFor } from './nav'

export function Sidebar({
  badges,
  onNavigate,
}: {
  badges?: { alerts?: number; chats?: number }
  onNavigate?: () => void
}) {
  const { user, logout } = useAuth()
  if (!user) return null
  const items = navFor(user.role)

  return (
    <aside className="flex h-full w-[260px] flex-col border-r border-line bg-[#0c0e14]">
      <div className="px-5 py-5">
        <Logo />
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {items.map((item) => {
          const Icon = item.icon
          const badge = item.badgeKey ? badges?.[item.badgeKey] : 0
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                  isActive
                    ? 'bg-blue-500/10 font-medium text-ink shadow-[inset_2px_0_0_#3b82f6]'
                    : 'text-mute hover:bg-white/4 hover:text-ink'
                }`
              }
            >
              <Icon className="size-4 shrink-0 opacity-90" />
              <span className="flex-1 truncate">{item.label}</span>
              {badge ? <CountBadge value={badge} /> : null}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-line p-3">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <Avatar name={user.name} initials={user.avatarInitials} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-ink">{user.name}</div>
            <div className="text-[11px] capitalize text-mute">{user.role}</div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg p-2 text-mute transition hover:bg-white/5 hover:text-ink"
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
