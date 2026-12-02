import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getAlertsForEmployee } from '../../services/alerts'
import { getChatsForEmployee } from '../../services/chats'
import { JarvisPanel } from '../jarvis/JarvisPanel'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

export function AppShell() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [badges, setBadges] = useState({ alerts: 0, chats: 0 })

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!user?.employeeId) return
    let cancelled = false
    Promise.all([getAlertsForEmployee(user.employeeId), getChatsForEmployee(user.employeeId)]).then(
      ([alerts, chats]) => {
        if (cancelled) return
        setBadges({
          alerts: alerts.filter((a) => !a.read).length,
          chats: chats.filter((c) => c.unread > 0).length,
        })
      },
    )
    return () => {
      cancelled = true
    }
  }, [user?.employeeId, pathname])

  const showSideJarvis = user?.role === 'jefe' && pathname === '/jefe/inicio'

  return (
    <div className="flex h-svh overflow-hidden bg-bg text-ink">
      <div className="hidden h-full lg:flex">
        <Sidebar badges={badges} />
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            aria-label="Cerrar menú"
            onClick={() => setOpen(false)}
          />
          <div className="relative z-10 h-full shadow-2xl">
            <Sidebar badges={badges} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onMenu={() => setOpen(true)} alertCount={badges.alerts} />
        <div className="flex min-h-0 flex-1">
          <main className="min-w-0 flex-1 overflow-y-auto p-4 lg:p-6">
            <div className="mx-auto w-full max-w-6xl">
              <Outlet />
            </div>
          </main>
          {showSideJarvis && (
            <div className="hidden h-full w-[380px] shrink-0 border-l border-line xl:flex">
              <JarvisPanel compact />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
