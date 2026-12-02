import type { Employee, EmployeeStatus } from '../../types'
import { StatusBadge } from '../ui/Badge'

const radius: Record<EmployeeStatus, number> = {
  en_linea: 28,
  fuera_ubicacion: 48,
  sin_responder: 68,
}

function angleFor(id: string) {
  let h = 0
  for (const c of id) h = (h * 33 + c.charCodeAt(0)) >>> 0
  return ((h % 360) * Math.PI) / 180
}

const tone: Record<EmployeeStatus, string> = {
  en_linea: '#3dcc8a',
  fuera_ubicacion: '#ffb020',
  sin_responder: '#ff5c5c',
}

export function StatusRadar({ employees }: { employees: Employee[] }) {
  const size = 220
  const cx = 110
  const cy = 110

  return (
    <div className="flex flex-col items-center gap-4 px-4 py-5">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-[220px] w-[220px]">
        {[30, 52, 74].map((r) => (
          <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="rgba(61,139,255,0.18)" strokeWidth="1" />
        ))}
        <line x1={cx} y1={20} x2={cx} y2={200} stroke="rgba(61,139,255,0.12)" />
        <line x1={20} y1={cy} x2={200} y2={cy} stroke="rgba(61,139,255,0.12)" />
        <circle cx={cx} cy={cy} r="3" fill="#3d8bff" />
        {employees.map((e) => {
          const a = angleFor(e.id)
          const r = radius[e.status]
          const x = cx + Math.cos(a) * r
          const y = cy + Math.sin(a) * r
          return (
            <g key={e.id}>
              <circle cx={x} cy={y} r="8" fill={tone[e.status]} fillOpacity="0.15" />
              <circle cx={x} cy={y} r="3.2" fill={tone[e.status]}>
                {e.status === 'en_linea' && (
                  <animate attributeName="opacity" values="1;0.4;1" dur="2.2s" repeatCount="indefinite" />
                )}
              </circle>
              <title>{`${e.name} · ${e.roleTitle}`}</title>
            </g>
          )
        })}
      </svg>
      <div className="flex flex-wrap justify-center gap-2">
        <StatusBadge status="en_linea" />
        <StatusBadge status="fuera_ubicacion" />
        <StatusBadge status="sin_responder" />
      </div>
      <p className="max-w-[220px] text-center font-mono text-[10px] leading-4 text-mute">
        Centro = en línea · anillo medio = fuera de zona · borde = sin respuesta
      </p>
    </div>
  )
}
