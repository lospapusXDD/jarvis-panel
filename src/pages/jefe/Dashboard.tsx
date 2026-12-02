import { Clock, MapPin, MessageCircleMore, Monitor, Users } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Avatar } from '../../components/ui/Avatar'
import { MeetingBadge, StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardHeader } from '../../components/ui/Card'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { getDaySummary, getEmployees } from '../../services/employees'
import { getTodaysMeetings } from '../../services/meetings'
import type { DaySummary, Employee, Meeting } from '../../types'
import { formatTime, greeting } from '../../utils/time'

export function JefeDashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState<DaySummary | null>(null)
  const [employees, setEmployees] = useState<Employee[]>([])
  const [meetings, setMeetings] = useState<Meeting[]>([])

  useEffect(() => {
    let cancelled = false
    Promise.all([getDaySummary(), getEmployees(), getTodaysMeetings()]).then(([s, e, m]) => {
      if (cancelled) return
      setSummary(s)
      setEmployees(e)
      setMeetings(m)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading || !summary) return <PageSkeleton />

  const upcoming = meetings.filter((m) => m.status !== 'finalizada')

  return (
    <div className="space-y-6" data-testid="jefe-dashboard">
      <div>
        <p className="text-sm text-mute">
          {greeting()}, {user?.name.split(' ')[0]}
        </p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight">Así va el día en Orión Partners</h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Llegaron tarde"
          value={String(summary.lateEmployees.length)}
          hint={summary.lateEmployees.map((e) => e.name.split(' ')[0]).join(', ') || 'Nadie por ahora'}
          icon={<Clock className="size-4" />}
          tone="amber"
        />
        <Stat
          label="Chats pendientes"
          value={String(summary.unansweredChats)}
          hint="WhatsApp de clientes"
          icon={<MessageCircleMore className="size-4" />}
          tone="blue"
        />
        <Stat
          label="Reuniones hoy"
          value={String(summary.upcomingMeetings)}
          hint="En curso o por empezar"
          icon={<Users className="size-4" />}
          tone="blue"
        />
        <Stat
          label="En línea"
          value={`${summary.onlineCount}/${employees.length}`}
          hint={`${summary.outOfLocationCount} fuera · ${summary.notRespondingCount} en silencio`}
          icon={<MapPin className="size-4" />}
          tone="good"
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to="/jefe/pcs">
          <Button variant="secondary">
            <Monitor className="size-4" />
            Ver PCs de la empresa
          </Button>
        </Link>
        <Link to="/jefe/reglas">
          <Button variant="ghost">Editar memorias y reglas</Button>
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader
            title="Estado del equipo"
            subtitle="Quién está en línea, fuera de ubicación o sin responder"
            action={
              <Link to="/jefe/empleados" className="text-xs font-medium text-blue-400 hover:text-blue-300">
                Ver todos
              </Link>
            }
          />
          <ul className="divide-y divide-line">
            {employees.map((emp) => (
              <li key={emp.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-white/3">
                <Avatar name={emp.name} initials={emp.avatarInitials} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{emp.name}</div>
                  <div className="truncate text-xs text-mute">
                    {emp.roleTitle} · {emp.department}
                  </div>
                </div>
                {emp.lateMinutes ? (
                  <span className="hidden text-[11px] text-amber-400 sm:block">+{emp.lateMinutes} min</span>
                ) : null}
                <StatusBadge status={emp.status} />
              </li>
            ))}
          </ul>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Reuniones de hoy" subtitle="Hora de Bogotá" />
          {upcoming.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-mute">No quedan reuniones pendientes hoy.</p>
          ) : (
            <ul className="divide-y divide-line">
              {upcoming.map((m) => (
                <li key={m.id} className="px-5 py-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-medium">{m.title}</div>
                      <div className="mt-1 text-xs text-mute">
                        {formatTime(m.startsAt)} – {formatTime(m.endsAt)} · {m.location}
                      </div>
                    </div>
                    <MeetingBadge status={m.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  hint,
  icon,
  tone,
}: {
  label: string
  value: string
  hint: string
  icon: ReactNode
  tone: 'amber' | 'blue' | 'good'
}) {
  const color =
    tone === 'amber' ? 'text-amber-400 bg-amber-500/10' : tone === 'good' ? 'text-emerald-400 bg-emerald-500/10' : 'text-blue-400 bg-blue-500/10'
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-mute">{label}</span>
        <span className={`flex size-8 items-center justify-center rounded-xl ${color}`}>{icon}</span>
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-tight">{value}</div>
      <div className="mt-1 truncate text-xs text-mute">{hint}</div>
    </div>
  )
}
