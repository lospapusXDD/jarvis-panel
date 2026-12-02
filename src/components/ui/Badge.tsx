import type { EmployeeStatus, MeetingStatus, PcStatus } from '../../types'

const base = 'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-5'

export function StatusBadge({ status }: { status: EmployeeStatus }) {
  if (status === 'en_linea') {
    return (
      <span className={`${base} bg-emerald-500/10 text-emerald-400`}>
        <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#22c55e]" />
        En línea
      </span>
    )
  }
  if (status === 'fuera_ubicacion') {
    return (
      <span className={`${base} bg-amber-500/10 text-amber-400`}>
        <span className="size-1.5 rounded-full bg-amber-400" />
        Fuera de ubicación
      </span>
    )
  }
  return (
    <span className={`${base} bg-red-500/10 text-red-400`}>
      <span className="size-1.5 rounded-full bg-red-400" />
      Sin responder
    </span>
  )
}

export function MeetingBadge({ status }: { status: MeetingStatus }) {
  if (status === 'en_curso') {
    return <span className={`${base} bg-blue-500/10 text-blue-400`}>En curso</span>
  }
  if (status === 'finalizada') {
    return <span className={`${base} bg-white/5 text-mute`}>Finalizada</span>
  }
  return <span className={`${base} bg-amber-500/10 text-amber-300`}>Próxima</span>
}

export function PcBadge({ status }: { status: PcStatus }) {
  const map: Record<PcStatus, string> = {
    en_uso: `${base} bg-blue-500/10 text-blue-400`,
    disponible: `${base} bg-emerald-500/10 text-emerald-400`,
    mantenimiento: `${base} bg-amber-500/10 text-amber-400`,
    offline: `${base} bg-red-500/10 text-red-400`,
  }
  const label: Record<PcStatus, string> = {
    en_uso: 'En uso',
    disponible: 'Disponible',
    mantenimiento: 'Mantenimiento',
    offline: 'Sin conexión',
  }
  return <span className={map[status]}>{label[status]}</span>
}

export function CountBadge({ value }: { value: number }) {
  if (!value) return null
  return (
    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-semibold leading-5 text-[#0f1117]">
      {value}
    </span>
  )
}
