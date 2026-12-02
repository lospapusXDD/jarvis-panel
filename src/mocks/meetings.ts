import type { Meeting, MeetingStatus } from '../types'
import { todayAt } from '../utils/time'

function statusFor(startsAt: string, endsAt: string): MeetingStatus {
  const now = Date.now()
  const start = new Date(startsAt).getTime()
  const end = new Date(endsAt).getTime()
  if (now < start) return 'proxima'
  if (now > end) return 'finalizada'
  return 'en_curso'
}

const raw: Omit<Meeting, 'status'>[] = [
  {
    id: 'm-standup',
    title: 'Standup del equipo de cuentas',
    startsAt: todayAt(9, 0),
    endsAt: todayAt(9, 25),
    location: 'Sala Chapinero · Piso 5',
    attendeeIds: ['e-andres', 'e-valentina', 'e-daniela', 'e-julian'],
  },
  {
    id: 'm-aurora',
    title: 'Seguimiento cliente Aurora SAS',
    startsAt: todayAt(11, 30),
    endsAt: todayAt(12, 15),
    location: 'Meet · sala-aurora',
    attendeeIds: ['e-andres', 'e-valentina', 'e-santiago'],
  },
  {
    id: 'm-ops',
    title: 'Revisión operativa semanal',
    startsAt: todayAt(14, 0),
    endsAt: todayAt(15, 0),
    location: 'Sala Usaquén · Piso 6',
    attendeeIds: ['e-santiago', 'e-mateo', 'e-isabella'],
  },
  {
    id: 'm-diseno',
    title: 'Crítica de diseño · Panel de clientes',
    startsAt: todayAt(16, 30),
    endsAt: todayAt(17, 15),
    location: 'Sala Norte · Piso 4',
    attendeeIds: ['e-laura', 'e-mateo', 'e-daniela'],
  },
  {
    id: 'm-cierre',
    title: 'Cierre del día con dirección',
    startsAt: todayAt(17, 45),
    endsAt: todayAt(18, 15),
    location: 'Oficina Calle 93',
    attendeeIds: ['e-valentina', 'e-isabella', 'e-santiago'],
  },
]

export function buildMeetings(): Meeting[] {
  return raw.map((m) => ({ ...m, status: statusFor(m.startsAt, m.endsAt) }))
}
