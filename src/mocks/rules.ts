import type { Rule } from '../types'
import { minutesAgo } from '../utils/time'

export const seedRules: Rule[] = [
  {
    id: 'r-aurora',
    title: 'Cliente Aurora SAS',
    body: 'Para el cliente Aurora SAS contesta tú. No delegues la cotización anual: Camila la revisa antes de enviarla.',
    createdBy: 'Camila Restrepo',
    createdAt: minutesAgo(60 * 24 * 4),
    updatedAt: minutesAgo(60 * 6),
  },
  {
    id: 'r-horario',
    title: 'Horario de llegada',
    body: 'La jornada empieza a las 8:30 a. m. (hora de Bogotá). Si alguien llega después de las 8:45, márcalo como tarde y avísame solo si se repite en la semana.',
    createdBy: 'Camila Restrepo',
    createdAt: minutesAgo(60 * 24 * 12),
    updatedAt: minutesAgo(60 * 24 * 2),
  },
  {
    id: 'r-whatsapp',
    title: 'Chats de WhatsApp',
    body: 'Si un chat de un cliente lleva más de 20 minutos sin respuesta en horario laboral, recuérdale al responsable. Si son más de 45 minutos, avísame a mí.',
    createdBy: 'Camila Restrepo',
    createdAt: minutesAgo(60 * 24 * 8),
    updatedAt: minutesAgo(60 * 24 * 8),
  },
]
