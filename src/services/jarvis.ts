import type { JarvisMessage, User } from '../types'
import { delay, uid } from '../utils/delay'
import { formatTime } from '../utils/time'
import { getAlertsForEmployee } from './alerts'
import { getChatsForEmployee, getWhatsAppChats } from './chats'
import { getDaySummary, getEmployees } from './employees'
import { getMeetingsForEmployee, getTodaysMeetings } from './meetings'
import { getRules } from './rules'

const STORAGE_PREFIX = 'jarvis.chat.'

/**
 * TODO: conecta tu IA después.
 * Sustituye `replyTo` por una Edge Function de Supabase (o tu backend)
 * que llame a tu proveedor (OpenAI, Groq, etc.).
 * Nunca pongas una clave de API en el frontend ni en este repositorio.
 */
export async function getJarvisHistory(userId: string): Promise<JarvisMessage[]> {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + userId)
    if (raw) {
      const parsed = JSON.parse(raw) as JarvisMessage[]
      if (Array.isArray(parsed) && parsed.length) return parsed
    }
  } catch {
    /* sigue con el saludo */
  }
  const welcome: JarvisMessage = {
    id: uid('msg'),
    role: 'assistant',
    content:
      userId === 'u-camila'
        ? 'Hola, Camila. Soy Jarvis. Puedo resumirte el día, decirte quién llegó tarde, qué reuniones tienes y qué chats siguen sin respuesta. ¿Qué quieres revisar?'
        : 'Hola, Andrés. Soy Jarvis. Puedo recordarte tus reuniones, tus alertas y los chats de WhatsApp que tienes pendientes. ¿En qué te ayudo?',
    createdAt: new Date().toISOString(),
  }
  saveHistory(userId, [welcome])
  return [welcome]
}

export async function clearJarvisHistory(userId: string): Promise<void> {
  localStorage.removeItem(STORAGE_PREFIX + userId)
}

export async function sendJarvisMessage(user: User, text: string): Promise<JarvisMessage[]> {
  const history = await getJarvisHistory(user.id)
  const userMsg: JarvisMessage = {
    id: uid('msg'),
    role: 'user',
    content: text.trim(),
    createdAt: new Date().toISOString(),
  }
  const pending = [...history, userMsg]
  saveHistory(user.id, pending)

  await delay(420)
  const reply: JarvisMessage = {
    id: uid('msg'),
    role: 'assistant',
    content: await replyTo(user, text),
    createdAt: new Date().toISOString(),
  }
  const next = [...pending, reply]
  saveHistory(user.id, next)
  return next
}

function saveHistory(userId: string, messages: JarvisMessage[]) {
  localStorage.setItem(STORAGE_PREFIX + userId, JSON.stringify(messages))
}

async function replyTo(user: User, text: string): Promise<string> {
  // TODO: conecta tu IA después — esta respuesta es un mock con contexto local.
  const q = text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')

  if (looksLike(q, ['tarde', 'tardanza', 'llegaron tarde', 'puntual', 'asistencia'])) {
    const summary = await getDaySummary()
    if (!summary.lateEmployees.length) {
      return 'Hoy nadie figura como tarde. El equipo llegó dentro del horario (antes de las 8:45 a. m., hora de Bogotá).'
    }
    const lines = summary.lateEmployees.map((e) => {
      const mins = e.lateMinutes ?? 0
      const hora = e.arrivedAt ? formatTime(e.arrivedAt) : 'sin registro de llegada'
      return `• ${e.name} (${e.roleTitle}) llegó a las ${hora} · ${mins} min tarde`
    })
    return `Hoy llegaron tarde ${summary.lateEmployees.length} personas:\n${lines.join('\n')}\n\nSi quieres, puedo contrastarlo con la regla de horario que tienes en Memorias.`
  }

  if (looksLike(q, ['reunion', 'reuniones', 'agenda', 'calendario', 'cita'])) {
    const meetings =
      user.role === 'empleado' && user.employeeId
        ? await getMeetingsForEmployee(user.employeeId)
        : await getTodaysMeetings()
    const employees = await getEmployees()
    const nameOf = (id: string) => employees.find((e) => e.id === id)?.name ?? id
    if (!meetings.length) {
      return user.role === 'empleado'
        ? 'Hoy no tienes reuniones en la agenda.'
        : 'Hoy no hay reuniones cargadas en la agenda.'
    }
    const lines = meetings.map((m) => {
      const estado =
        m.status === 'en_curso' ? 'en curso' : m.status === 'finalizada' ? 'ya terminó' : 'próxima'
      const who = m.attendeeIds.map(nameOf).join(', ')
      return `• ${formatTime(m.startsAt)}–${formatTime(m.endsAt)} · ${m.title}\n  ${m.location} · ${estado}\n  Asisten: ${who}`
    })
    return `Estas son las reuniones de hoy${user.role === 'empleado' ? ' en las que estás citado' : ''}:\n${lines.join('\n\n')}`
  }

  if (looksLike(q, ['whatsapp', 'chat', 'chats', 'sin responder', 'pendiente', 'mensaje'])) {
    const chats =
      user.role === 'empleado' && user.employeeId
        ? await getChatsForEmployee(user.employeeId)
        : await getWhatsAppChats()
    const pending = chats.filter((c) => c.unread > 0)
    if (!pending.length) {
      return 'No hay chats de WhatsApp pendientes ahora mismo. Bien ahí.'
    }
    const employees = await getEmployees()
    const lines = pending.map((c) => {
      const owner = employees.find((e) => e.id === c.employeeId)?.name ?? 'alguien del equipo'
      const who = user.role === 'jefe' ? ` · a cargo de ${owner}` : ''
      return `• ${c.contactName}${c.company ? ` (${c.company})` : ''} · ${c.unread} sin leer${who}\n  «${c.lastMessage}»`
    })
    return `Hay ${pending.length} chats con mensajes sin responder:\n${lines.join('\n\n')}`
  }

  if (looksLike(q, ['regla', 'reglas', 'memoria', 'memorias', 'cliente x', 'aurora', 'contesta'])) {
    const rules = await getRules()
    if (!rules.length) {
      return 'Todavía no hay memorias ni reglas guardadas. En la sección Memorias / Reglas puedes escribir cosas como «para el cliente X contesta tú».'
    }
    const lines = rules.map((r) => `• ${r.title}: ${r.body}`)
    return `Estas son las memorias que tienes guardadas:\n${lines.join('\n\n')}`
  }

  if (looksLike(q, ['alerta', 'alertas', 'notificacion', 'aviso', 'ubicacion'])) {
    if (user.role === 'empleado' && user.employeeId) {
      const alerts = await getAlertsForEmployee(user.employeeId)
      const open = alerts.filter((a) => !a.read)
      if (!open.length) return 'No tienes alertas pendientes. Cuando haya una reunión o un chat sin atender, te lo aviso aquí.'
      const lines = open.map((a) => `• ${a.title}: ${a.message}`)
      return `Tienes ${open.length} alertas sin revisar:\n${lines.join('\n\n')}`
    }
    const summary = await getDaySummary()
    return `Resumen rápido de alertas del equipo:\n• ${summary.outOfLocationCount} fuera de ubicación\n• ${summary.notRespondingCount} sin responder\n• ${summary.unansweredChats} chats de WhatsApp pendientes\n\nSi quieres el detalle de una persona, dime su nombre.`
  }

  if (looksLike(q, ['equipo', 'empleado', 'empleados', 'quien esta', 'en linea', 'estado', 'staff'])) {
    const employees = await getEmployees()
    const label: Record<string, string> = {
      en_linea: 'en línea',
      fuera_ubicacion: 'fuera de ubicación',
      sin_responder: 'sin responder',
    }
    const lines = employees.map((e) => `• ${e.name} · ${e.roleTitle} · ${label[e.status]}`)
    return `Estado del equipo ahora mismo:\n${lines.join('\n')}`
  }

  if (looksLike(q, ['hola', 'buenas', 'hey', 'que tal', 'buenos dias', 'buenas tardes'])) {
    return user.role === 'jefe'
      ? 'Hola. ¿Quieres el resumen del día, los que llegaron tarde, las reuniones o los chats sin responder?'
      : 'Hola. Puedo recordarte tus alertas, tus reuniones de hoy o los WhatsApp que tienes pendientes.'
  }

  if (user.role === 'jefe') {
    const summary = await getDaySummary()
    const late = summary.lateEmployees.length
      ? summary.lateEmployees.map((e) => e.name).join(', ')
      : 'nadie'
    return `Tomé nota. Todavía soy un asistente de prueba (conecta tu IA después) y te respondo con los datos del panel.\n\nMientras tanto, esto es lo que veo hoy:\n• Tardanzas: ${late}\n• Chats sin responder: ${summary.unansweredChats}\n• Reuniones pendientes o en curso: ${summary.upcomingMeetings}\n\nPrueba a preguntarme por «quién llegó tarde», «reuniones», «WhatsApp» o «reglas».`
  }

  return 'Tomé nota. Todavía soy un asistente de prueba (conecta tu IA después), pero ya puedo ayudarte con tus reuniones, alertas y chats de WhatsApp pendientes. Pregúntame por cualquiera de esos temas.'
}

function looksLike(q: string, keys: string[]): boolean {
  return keys.some((k) => q.includes(k))
}
