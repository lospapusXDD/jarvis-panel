import { motion } from 'framer-motion'
import { Monitor } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DayTimeline } from '../../components/ops/DayTimeline'
import { StatusRadar } from '../../components/ops/StatusRadar'
import { Avatar } from '../../components/ui/Avatar'
import { MeetingBadge, StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card, CardHeader } from '../../components/ui/Card'
import { CountUp } from '../../components/ui/CountUp'
import { Countdown } from '../../components/ui/Countdown'
import { LiveClock } from '../../components/ui/LiveClock'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { useMotionPrefs } from '../../lib/motion'
import { getDaySummary, getEmployees } from '../../services/employees'
import { getTodaysMeetings } from '../../services/meetings'
import type { DaySummary, Employee, Meeting } from '../../types'
import { formatTime, greeting } from '../../utils/time'

export function JefeDashboard() {
  const { user } = useAuth()
  const { list, fadeUp, reduced } = useMotionPrefs()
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
  const next = upcoming[0]

  return (
    <motion.div
      className="space-y-4"
      data-testid="jefe-dashboard"
      variants={list}
      initial={reduced ? false : 'hidden'}
      animate="show"
    >
      <motion.div
        variants={fadeUp}
        className="grid gap-4 lg:grid-cols-12"
      >
        <Card className="relative overflow-hidden px-5 py-5 lg:col-span-8">
          <div className="label-kicker">Jornada en curso</div>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm text-mute">
                {greeting()}, {user?.name.split(' ')[0]}
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight lg:text-[28px]">
                El pulso de Orión
              </h2>
            </div>
            <LiveClock className="font-display text-2xl font-semibold tracking-tight text-blue lg:text-[28px]" />
          </div>
          <p className="mt-3 max-w-xl text-sm leading-6 text-mute">
            {summary.lateEmployees.length
              ? `Llegaron tarde ${summary.lateEmployees.map((e) => e.name.split(' ')[0]).join(', ')}.`
              : 'Nadie figura tarde hoy.'}{' '}
            {summary.unansweredChats} chats de clientes siguen abiertos.
          </p>
        </Card>

        <div className="grid gap-3 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1">
          <Kpi label="Tardanzas" value={summary.lateEmployees.length} hint="Después de las 8:45" accent="amber" />
          <Kpi label="Chats abiertos" value={summary.unansweredChats} hint="WhatsApp de clientes" accent="blue" />
          <Kpi
            label="En línea"
            value={summary.onlineCount}
            hint={`${summary.outOfLocationCount} fuera · ${summary.notRespondingCount} en silencio`}
            suffix={`/${employees.length}`}
            accent="good"
          />
        </div>
      </motion.div>

      <motion.div variants={fadeUp}>
        <Card>
          <CardHeader kicker="Agenda" title="Línea de tiempo del día" subtitle="De 7:00 a 19:00 · la aguja ambar es ahora" />
          <DayTimeline meetings={meetings} />
        </Card>
      </motion.div>

      <motion.div variants={fadeUp} className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-4" interactive>
          <CardHeader kicker="Señal" title="Mapa de estado" />
          <StatusRadar employees={employees} />
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            kicker="Equipo"
            title="Quién está cómo"
            action={
              <Link to="/jefe/empleados" className="font-mono text-[11px] tracking-wide text-blue hover:text-[#7eb3ff]">
                Ver lista
              </Link>
            }
          />
          <ul className="divide-y divide-line">
            {employees.slice(0, 5).map((emp) => (
              <li key={emp.id} className="flex items-center gap-3 px-5 py-2">
                <Avatar name={emp.name} initials={emp.avatarInitials} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{emp.name}</div>
                  <div className="truncate font-mono text-[10px] text-mute">{emp.roleTitle}</div>
                </div>
                {emp.lateMinutes ? (
                  <span className="hidden font-mono text-[10px] text-amber sm:block">+{emp.lateMinutes}m</span>
                ) : null}
                <StatusBadge status={emp.status} />
              </li>
            ))}
          </ul>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader kicker="Próximas" title="Reuniones" />
          {upcoming.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-mute">No quedan reuniones abiertas.</p>
          ) : (
            <ul className="divide-y divide-line">
              {upcoming.map((m) => (
                <li key={m.id} className="px-5 py-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-medium leading-5">{m.title}</div>
                      <div className="mt-1 font-mono text-[10px] text-mute">
                        {formatTime(m.startsAt)}–{formatTime(m.endsAt)}
                      </div>
                      <div className="mt-1 text-[11px] text-mute">{m.location}</div>
                    </div>
                    <MeetingBadge status={m.status} />
                  </div>
                  {m.status === 'proxima' && (
                    <div className="mt-2 label-kicker !normal-case tracking-normal">
                      En <Countdown target={m.startsAt} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </motion.div>

      <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-3">
        <Link to="/jefe/pcs">
          <Button variant="secondary">
            <Monitor className="size-4" />
            Ver PCs de la empresa
          </Button>
        </Link>
        <Link to="/jefe/reglas">
          <Button variant="ghost">Editar memorias y reglas</Button>
        </Link>
        {next && next.status === 'proxima' && (
          <span className="font-mono text-[11px] text-mute">
            Siguiente: {next.title} · <Countdown target={next.startsAt} />
          </span>
        )}
      </motion.div>
    </motion.div>
  )
}

function Kpi({
  label,
  value,
  hint,
  suffix = '',
  accent,
}: {
  label: string
  value: number
  hint: string
  suffix?: string
  accent: 'amber' | 'blue' | 'good'
}) {
  const bar = accent === 'amber' ? 'bg-amber' : accent === 'good' ? 'bg-good' : 'bg-blue'
  return (
    <Card interactive className="relative overflow-hidden p-4">
      <span className={`absolute top-0 left-0 h-full w-[3px] ${bar}`} />
      <div className="label-kicker">{label}</div>
      <div className="mt-2 font-display text-3xl font-semibold tracking-tight">
        <CountUp value={value} />
        {suffix ? <span className="text-xl text-mute">{suffix}</span> : null}
      </div>
      <div className="mt-1 truncate text-xs text-mute">{hint}</div>
    </Card>
  )
}
