import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useMotionPrefs } from '../../lib/motion'
import { getAlertsForEmployee } from '../../services/alerts'
import { getChatsForEmployee } from '../../services/chats'
import { JarvisPanel } from '../jarvis/JarvisPanel'
import { Ambient } from '../ui/Ambient'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

export function AppShell() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const { fade, transition, reduced } = useMotionPrefs()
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
  const isJarvisPage = pathname.endsWith('/jarvis')

  return (
    <Ambient className="h-svh bg-bg text-ink">
      <div className="flex h-svh overflow-hidden">
        <div className="hidden h-full lg:flex">
          <Sidebar badges={badges} />
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              className="fixed inset-0 z-50 flex lg:hidden"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <button
                type="button"
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                aria-label="Cerrar menú"
                onClick={() => setOpen(false)}
              />
              <motion.div
                className="relative z-10 h-full shadow-2xl"
                initial={reduced ? false : { x: -260 }}
                animate={{ x: 0 }}
                exit={{ x: -260 }}
                transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              >
                <Sidebar badges={badges} onNavigate={() => setOpen(false)} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar onMenu={() => setOpen(true)} alertCount={badges.alerts} />
          <div className="flex min-h-0 flex-1">
            <main className="min-w-0 flex-1 overflow-y-auto p-4 lg:p-6">
              <div className={`mx-auto w-full ${isJarvisPage ? 'h-full max-w-none' : 'max-w-6xl'}`}>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={pathname}
                    className={isJarvisPage ? 'h-full' : undefined}
                    variants={fade}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    transition={transition}
                  >
                    <Outlet />
                  </motion.div>
                </AnimatePresence>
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
    </Ambient>
  )
}
