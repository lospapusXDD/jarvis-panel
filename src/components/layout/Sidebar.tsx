import { motion } from 'framer-motion'
import { LogOut } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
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
  const { pathname } = useLocation()
  if (!user) return null
  const items = navFor(user.role)

  return (
    <aside className="flex h-full w-[260px] flex-col border-r border-line bg-[#0c0e14]/90 backdrop-blur-md">
      <div className="px-5 py-5">
        <Logo />
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {items.map((item) => {
          const Icon = item.icon
          const badge = item.badgeKey ? badges?.[item.badgeKey] : 0
          const active = pathname === item.to
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={`relative flex items-center gap-3 rounded-[6px] px-3 py-2.5 text-sm transition ${
                active ? 'font-medium text-ink' : 'text-mute hover:text-ink'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-[6px] bg-blue/10"
                  style={{ boxShadow: 'inset 2px 0 0 #ffb020' }}
                  transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                />
              )}
              <Icon className="relative z-10 size-4 shrink-0 opacity-90" />
              <span className="relative z-10 flex-1 truncate">{item.label}</span>
              <span className="relative z-10">{badge ? <CountBadge value={badge} /> : null}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-line p-3">
        <div className="flex items-center gap-3 rounded-[8px] px-2 py-2">
          <Avatar name={user.name} initials={user.avatarInitials} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-ink">{user.name}</div>
            <div className="label-kicker">{user.role}</div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-[6px] p-2 text-mute transition hover:bg-white/5 hover:text-ink"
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
