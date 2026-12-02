import type { Alert } from '../types'
import { minutesAgo } from '../utils/time'

export const alerts: Alert[] = [
  {
    id: 'a-andres-reunion',
    employeeId: 'e-andres',
    type: 'ubicacion',
    title: 'Reunión sin estar en la ubicación',
    message: 'Tienes la reunión «Seguimiento cliente Aurora SAS» y no estás en la ubicación registrada (Meet · sala-aurora).',
    read: false,
    createdAt: minutesAgo(16),
  },
  {
    id: 'a-andres-chat',
    employeeId: 'e-andres',
    type: 'chat',
    title: 'Chats de WhatsApp pendientes',
    message: 'Tienes 4 mensajes sin responder: Carolina Vélez (Aurora SAS) y Esteban Quiroga (LogiAndes).',
    read: false,
    createdAt: minutesAgo(18),
  },
  {
    id: 'a-andres-ops',
    employeeId: 'e-andres',
    type: 'reunion',
    title: 'Reunión de la tarde',
    message: 'No olvides que a las 2:00 p. m. el equipo de operaciones se reúne en Sala Usaquén. Tú no estás citado, pero Valentina puede pedirte el avance de Aurora.',
    read: true,
    createdAt: minutesAgo(80),
  },
  {
    id: 'a-valentina-chat',
    employeeId: 'e-valentina',
    type: 'chat',
    title: 'Cliente Faro Legal sin respuesta',
    message: 'Ricardo Méndez escribió hace 12 minutos para reagendar la demo.',
    read: false,
    createdAt: minutesAgo(12),
  },
  {
    id: 'a-julian-ubi',
    employeeId: 'e-julian',
    type: 'ubicacion',
    title: 'Fuera de ubicación',
    message: 'Tu jornada empezó en la oficina Calle 93 y ahora figuras fuera de la zona.',
    read: false,
    createdAt: minutesAgo(21),
  },
  {
    id: 'a-laura-silencio',
    employeeId: 'e-laura',
    type: 'sistema',
    title: 'Sin actividad',
    message: 'Llevas más de una hora sin responder. Si estás en una crítica o en una llamada, marca tu estado.',
    read: false,
    createdAt: minutesAgo(70),
  },
]
