import { Bell, MapPin, MessageCircle, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { MeetingBadge, StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardHeader } from '../../components/ui/Card'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { getAlertsForEmployee } from '../../services/alerts'
import { getChatsForEmployee } from '../../services/chats'
import { getEmployeeById } from '../../services/employees'
import { getMeetingsForEmployee } from '../../services/meetings'
import type { Alert, Employee, Meeting, WhatsAppChat } from '../../types'
import { formatRelative, formatTime, greeting } from '../../utils/time'

export function EmpleadoDashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [me, setMe] = useState<Employee | null>(null)
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [chats, setChats] = useState<WhatsAppChat[]>([])
  const [meetings, setMeetings] = useState<Meeting[]>([])

  useEffect(() => {
    if (!user?.employeeId) return
    const id = user.employeeId
    Promise.all([getEmployeeById(id), getAlertsForEmployee(id), getChatsForEmployee(id), getMeetingsForEmployee(id)]).then(
      ([employee, a, c, m]) => {
        setMe(employee ?? null)
        setAlerts(a)
        setChats(c)
        setMeetings(m)
        setLoading(false)
      },
    )
  }, [user?.employeeId])

  if (loading) return <PageSkeleton />

  const openAlerts = alerts.filter((a) => !a.read)
  const pendingChats = chats.filter((c) => c.unread > 0)
  const upcoming = meetings.filter((m) => m.status !== 'finalizada')

  return (
    <div className="space-y-6" data-testid="empleado-dashboard">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-mute">
            {greeting()}, {user?.name.split(' ')[0]}
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight">Tu resumen de hoy</h2>
        </div>
        {me ? <StatusBadge status={me.status} /> : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Mini label="Alertas sin revisar" value={String(openAlerts.length)} hint="Ubicación, reuniones y chats" />
        <Mini label="WhatsApp pendientes" value={String(pendingChats.length)} hint={`${pendingChats.reduce((n, c) => n + c.unread, 0)} mensajes sin leer`} />
        <Mini label="Reuniones de hoy" value={String(upcoming.length)} hint="En las que estás citado" />
      </div>

      {me && !me.locationOk && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          <MapPin className="mt-0.5 size-4 shrink-0" />
          <div>
            Tienes reunión o jornada activa, pero no estás en la ubicación registrada. Revisa tus alertas para el detalle.
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Alertas"
            action={
              <Link to="/empleado/alertas" className="text-xs font-medium text-blue-400 hover:text-blue-300">
                Ver todas
              </Link>
            }
          />
          <ul className="divide-y divide-line">
            {openAlerts.slice(0, 3).map((a) => (
              <li key={a.id} className="flex gap-3 px-5 py-3.5">
                <Bell className="mt-0.5 size-4 shrink-0 text-amber-400" />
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
            title="WhatsApp pendiente"
            action={
              <Link to="/empleado/whatsapp" className="text-xs font-medium text-blue-400 hover:text-blue-300">
                Ver todos
              </Link>
            }
          />
          <ul className="divide-y divide-line">
            {pendingChats.slice(0, 3).map((c) => (
              <li key={c.id} className="flex items-start gap-3 px-5 py-3.5">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-blue-400" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">{c.contactName}</span>
                    <span className="text-[11px] text-mute">{formatRelative(c.updatedAt)}</span>
                  </div>
                  <p className="mt-1 truncate text-xs text-mute">
                    {c.company} · {c.lastMessage}
                  </p>
                </div>
                <span className="rounded-full bg-amber-500 px-1.5 text-[10px] font-semibold leading-5 text-[#0f1117]">
                  {c.unread}
                </span>
              </li>
            ))}
            {pendingChats.length === 0 && <li className="px-5 py-8 text-center text-sm text-mute">No tienes chats pendientes.</li>}
          </ul>
        </Card>
      </div>

      <Card>
        <CardHeader title="Tus reuniones de hoy" subtitle="Hora de Bogotá" />
        {meetings.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-mute">Hoy no estás citado en ninguna reunión.</p>
        ) : (
          <ul className="divide-y divide-line">
            {meetings.map((m) => (
              <li key={m.id} className="flex items-start justify-between gap-3 px-5 py-3.5">
                <div>
                  <div className="text-sm font-medium">{m.title}</div>
                  <div className="mt-1 text-xs text-mute">
                    {formatTime(m.startsAt)} – {formatTime(m.endsAt)} · {m.location}
                  </div>
                </div>
                <MeetingBadge status={m.status} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Link to="/empleado/jarvis">
        <Button>
          <Sparkles className="size-4" />
          Hablar con Jarvis
        </Button>
      </Link>
    </div>
  )
}

function Mini({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="text-xs font-medium text-mute">{label}</div>
      <div className="mt-2 text-3xl font-semibold tracking-tight">{value}</div>
      <div className="mt-1 text-xs text-mute">{hint}</div>
    </div>
  )
}
