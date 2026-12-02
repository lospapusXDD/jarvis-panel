import { AnimatePresence, motion } from 'framer-motion'
import { Bell, MessageCircle, Sparkles, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MeetingBadge, StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardHeader } from '../../components/ui/Card'
import { CountUp } from '../../components/ui/CountUp'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { useMotionPrefs } from '../../lib/motion'
import { getAlertsForEmployee } from '../../services/alerts'
import { getChatsForEmployee } from '../../services/chats'
import { getEmployeeById } from '../../services/employees'
import { getMeetingsForEmployee } from '../../services/meetings'
import type { Alert, Employee, Meeting, WhatsAppChat } from '../../types'
import { formatRelative, formatTime, greeting } from '../../utils/time'

export function EmpleadoDashboard() {
  const { user } = useAuth()
  const { fadeUp, list, reduced } = useMotionPrefs()
  const [loading, setLoading] = useState(true)
  const [me, setMe] = useState<Employee | null>(null)
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [chats, setChats] = useState<WhatsAppChat[]>([])
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [toasts, setToasts] = useState<Alert[]>([])

  useEffect(() => {
    if (!user?.employeeId) return
    const id = user.employeeId
    Promise.all([getEmployeeById(id), getAlertsForEmployee(id), getChatsForEmployee(id), getMeetingsForEmployee(id)]).then(
      ([employee, a, c, m]) => {
        setMe(employee ?? null)
        setAlerts(a)
        setChats(c)
        setMeetings(m)
        setToasts(a.filter((x) => !x.read).slice(0, 2))
        setLoading(false)
      },
    )
  }, [user?.employeeId])

  useEffect(() => {
    if (!toasts.length) return
    const id = window.setTimeout(() => setToasts([]), 7000)
    return () => window.clearTimeout(id)
  }, [toasts])

  if (loading) return <PageSkeleton />

  const openAlerts = alerts.filter((a) => !a.read)
  const pendingChats = chats.filter((c) => c.unread > 0)
  const upcoming = meetings.filter((m) => m.status !== 'finalizada')

  return (
    <motion.div className="relative space-y-6" data-testid="empleado-dashboard" variants={list} initial={reduced ? false : 'hidden'} animate="show">
      <div className="pointer-events-none fixed right-4 bottom-6 z-40 flex w-[min(100%-2rem,360px)] flex-col gap-2 sm:right-6">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={reduced ? false : { opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className="pointer-events-auto flex gap-3 rounded-[8px] border border-amber/30 bg-surface/95 px-3 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-md"
            >
              <Bell className="mt-0.5 size-4 shrink-0 text-amber" />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">{t.title}</div>
                <p className="mt-1 text-xs leading-5 text-mute">{t.message}</p>
              </div>
              <button type="button" className="text-mute hover:text-ink" onClick={() => setToasts((xs) => xs.filter((x) => x.id !== t.id))} aria-label="Cerrar aviso">
                <X className="size-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <motion.div variants={fadeUp} className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-mute">
            {greeting()}, {user?.name.split(' ')[0]}
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight">Tu día en el núcleo</h2>
        </div>
        {me ? <StatusBadge status={me.status} /> : null}
      </motion.div>

      <motion.div variants={fadeUp} className="grid gap-4 sm:grid-cols-3">
        <Mini label="Alertas" value={openAlerts.length} hint="Sin revisar" />
        <Mini label="WhatsApp" value={pendingChats.length} hint={`${pendingChats.reduce((n, c) => n + c.unread, 0)} sin leer`} />
        <Mini label="Reuniones" value={upcoming.length} hint="En las que estás citado" />
      </motion.div>

      {me && !me.locationOk && (
        <motion.div variants={fadeUp} className="flex items-start gap-3 rounded-[8px] border border-amber/25 bg-amber/10 px-4 py-3 text-sm text-amber">
          Tienes reunión o jornada activa, pero no estás en la ubicación registrada. Revisa tus alertas para el detalle.
        </motion.div>
      )}

      <motion.div variants={fadeUp} className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            kicker="Avisos"
            title="Alertas"
            action={
              <Link to="/empleado/alertas" className="font-mono text-[11px] text-blue hover:text-[#7eb3ff]">
                Ver todas
              </Link>
            }
          />
          <ul className="divide-y divide-line">
            {openAlerts.slice(0, 3).map((a) => (
              <li key={a.id} className="flex gap-3 px-5 py-3.5">
                <Bell className="mt-0.5 size-4 shrink-0 text-amber" />
                <div>
                  <div className="text-sm font-medium">{a.title}</div>
                  <p className="mt-1 text-xs leading-5 text-mute">{a.message}</p>
                </div>
              </li>
            ))}
            {openAlerts.length === 0 && <li className="px-5 py-8 text-center text-sm text-mute">No tienes alertas pendientes.</li>}
          </ul>
        </Card>

        <Card>
          <CardHeader
            kicker="Clientes"
            title="WhatsApp pendiente"
            action={
              <Link to="/empleado/whatsapp" className="font-mono text-[11px] text-blue hover:text-[#7eb3ff]">
                Ver todos
              </Link>
            }
          />
          <ul className="divide-y divide-line">
            {pendingChats.slice(0, 3).map((c) => (
              <li key={c.id} className="flex items-start gap-3 px-5 py-3.5">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-blue" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">{c.contactName}</span>
                    <span className="font-mono text-[10px] text-mute">{formatRelative(c.updatedAt)}</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-mute">
                    {c.company} · {c.lastMessage}
                  </p>
                </div>
                <span className="rounded-[2px] bg-amber px-1.5 font-mono text-[10px] font-semibold leading-5 text-[#0f1117]">
                  {c.unread}
                </span>
              </li>
            ))}
            {pendingChats.length === 0 && <li className="px-5 py-8 text-center text-sm text-mute">No tienes chats pendientes.</li>}
          </ul>
        </Card>
      </motion.div>

      <motion.div variants={fadeUp}>
        <Card>
          <CardHeader kicker="Agenda" title="Tus reuniones de hoy" subtitle="Hora de Bogotá" />
          {meetings.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-mute">Hoy no estás citado en ninguna reunión.</p>
          ) : (
            <ul className="divide-y divide-line">
              {meetings.map((m) => (
                <li key={m.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
                  <div>
                    <div className="text-sm font-medium">{m.title}</div>
                    <div className="mt-1 font-mono text-[10px] text-mute">
                      {formatTime(m.startsAt)} – {formatTime(m.endsAt)} · {m.location}
                    </div>
                  </div>
                  <MeetingBadge status={m.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </motion.div>

      <motion.div variants={fadeUp}>
        <Link to="/empleado/jarvis">
          <Button>
            <Sparkles className="size-4" />
            Hablar con Jarvis
          </Button>
        </Link>
      </motion.div>
    </motion.div>
  )
}

function Mini({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <Card interactive className="p-5">
      <div className="label-kicker">{label}</div>
      <div className="mt-2 font-display text-3xl font-semibold tracking-tight">
        <CountUp value={value} />
      </div>
      <div className="mt-1 text-xs text-mute">{hint}</div>
    </Card>
  )
}
