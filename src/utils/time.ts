const TZ = 'America/Bogota'

function partsOf(date: Date, options: Intl.DateTimeFormatOptions) {
  const map: Record<string, string> = {}
  for (const part of new Intl.DateTimeFormat('es-CO', { timeZone: TZ, ...options }).formatToParts(date)) {
    if (part.type !== 'literal') map[part.type] = part.value
  }
  return map
}

export function nowBogota(): Date {
  return new Date()
}

export function bogotaYmd(date = new Date()): { y: string; m: string; d: string } {
  const p = partsOf(date, { year: 'numeric', month: '2-digit', day: '2-digit' })
  return { y: p.year, m: p.month, d: p.day }
}

/** Construye un ISO con offset fijo de Bogotá (UTC-5, sin horario de verano). */
export function todayAt(hours: number, minutes = 0, seconds = 0): string {
  const { y, m, d } = bogotaYmd()
  const hh = String(hours).padStart(2, '0')
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  return `${y}-${m}-${d}T${hh}:${mm}:${ss}-05:00`
}

export function minutesAgo(mins: number): string {
  return new Date(Date.now() - mins * 60_000).toISOString()
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: TZ,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(iso))
}

export function formatDateLong(date = new Date()): string {
  const formatted = new Intl.DateTimeFormat('es-CO', {
    timeZone: TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

export function formatDateShort(date = new Date()): string {
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: TZ,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatRelative(iso: string): string {
  const diffMin = Math.round((Date.now() - new Date(iso).getTime()) / 60_000)
  if (diffMin < 1) return 'hace un momento'
  if (diffMin < 60) return `hace ${diffMin} min`
  const hours = Math.round(diffMin / 60)
  if (hours < 24) return `hace ${hours} h`
  const days = Math.round(hours / 24)
  return `hace ${days} d`
}

export function greeting(date = new Date()): string {
  const hour = Number(partsOf(date, { hour: '2-digit', hourCycle: 'h23' }).hour)
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

export function weekdayShortLabels(): string[] {
  const labels = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom']
  const today = new Date()
  // Últimos 7 días, terminando hoy, según el día de la semana en Bogotá
  const p = partsOf(today, { weekday: 'short' })
  const map: Record<string, number> = {
    lun: 0, mon: 0,
    mar: 1, tue: 1,
    mié: 2, mie: 2, wed: 2,
    jue: 3, thu: 3,
    vie: 4, fri: 4,
    sáb: 5, sab: 5, sat: 5,
    dom: 6, sun: 6,
  }
  const key = p.weekday.toLowerCase().replace('.', '')
  const idx = map[key] ?? 2
  const out: string[] = []
  for (let i = 6; i >= 0; i -= 1) {
    out.push(labels[(idx - i + 7) % 7])
  }
  return out
}


export function formatClock(date = new Date()): string {
  const p = partsOf(date, { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
  return `${p.hour}:${p.minute}:${p.second}`
}

export function bogotaHourFloat(date = new Date()): number {
  const p = partsOf(date, { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
  return Number(p.hour) + Number(p.minute) / 60 + Number(p.second) / 3600
}

export function formatCountdown(targetIso: string, now = Date.now()): string {
  const diff = new Date(targetIso).getTime() - now
  if (diff <= 0) return 'ahora'
  const totalMin = Math.floor(diff / 60_000)
  const s = Math.floor((diff % 60_000) / 1000)
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`
  return `${m}:${String(s).padStart(2, '0')}`
}

export function isoHourFloat(iso: string): number {
  const p = partsOf(new Date(iso), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  return Number(p.hour) + Number(p.minute) / 60
}
