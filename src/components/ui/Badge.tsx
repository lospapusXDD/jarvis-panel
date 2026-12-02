import type { EmployeeStatus, MeetingStatus, PcStatus } from '../../types'

const base =
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-[2px] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] leading-5'

export function PulseDot({ tone = 'good' }: { tone?: 'good' | 'amber' | 'bad' | 'blue' }) {
  const color =
    tone === 'amber' ? 'bg-amber' : tone === 'bad' ? 'bg-bad' : tone === 'blue' ? 'bg-blue' : 'bg-good'
  return (
    <span className="relative inline-flex size-1.5">
      <span className={`absolute inset-0 rounded-full ${color} opacity-60 motion-safe:animate-ping`} />
      <span className={`relative size-1.5 rounded-full ${color}`} />
    </span>
  )
}

export function StatusBadge({ status }: { status: EmployeeStatus }) {
  if (status === 'en_linea') {
    return (
      <span className={`${base} bg-good/10 text-good`}>
        <PulseDot tone="good" />
        En línea
      </span>
    )
  }
  if (status === 'fuera_ubicacion') {
    return (
      <span className={`${base} bg-amber/10 text-amber`}>
        <PulseDot tone="amber" />
        Fuera de zona
      </span>
    )
  }
  return (
    <span className={`${base} bg-bad/10 text-bad`}>
      <PulseDot tone="bad" />
      Sin respuesta
    </span>
  )
}

export function MeetingBadge({ status }: { status: MeetingStatus }) {
  if (status === 'en_curso') {
    return (
      <span className={`${base} bg-blue/10 text-blue`}>
        <PulseDot tone="blue" />
        En curso
      </span>
    )
  }
  if (status === 'finalizada') {
    return <span className={`${base} bg-white/5 text-mute`}>Cerrada</span>
  }
  return <span className={`${base} bg-amber/10 text-amber`}>Próxima</span>
}

export function PcBadge({ status }: { status: PcStatus }) {
  const map: Record<PcStatus, string> = {
    en_uso: `${base} bg-blue/10 text-blue`,
    disponible: `${base} bg-good/10 text-good`,
    mantenimiento: `${base} bg-amber/10 text-amber`,
    offline: `${base} bg-bad/10 text-bad`,
  }
  const label: Record<PcStatus, string> = {
    en_uso: 'En uso',
    disponible: 'Libre',
    mantenimiento: 'Taller',
    offline: 'Offline',
  }
  return <span className={map[status]}>{label[status]}</span>
}

export function CountBadge({ value }: { value: number }) {
  if (!value) return null
  return (
    <span className="inline-flex min-w-5 items-center justify-center rounded-[2px] bg-amber px-1.5 font-mono text-[10px] font-semibold leading-5 text-[#0f1117]">
      {value}
    </span>
  )
}
