import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { StatusRadar } from '../../components/ops/StatusRadar'
import { Avatar } from '../../components/ui/Avatar'
import { StatusBadge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { CardSkeleton } from '../../components/ui/Skeleton'
import { useMotionPrefs } from '../../lib/motion'
import { getEmployees } from '../../services/employees'
import type { Employee, EmployeeStatus } from '../../types'
import { formatRelative, formatTime } from '../../utils/time'

const filters: { id: 'todos' | EmployeeStatus; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'en_linea', label: 'En línea' },
  { id: 'fuera_ubicacion', label: 'Fuera de zona' },
  { id: 'sin_responder', label: 'Sin respuesta' },
]

export function JefeEmpleados() {
  const { fadeUp, list, reduced } = useMotionPrefs()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'todos' | EmployeeStatus>('todos')

  useEffect(() => {
    getEmployees().then((rows) => {
      setEmployees(rows)
      setLoading(false)
    })
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return employees.filter((e) => {
      if (filter !== 'todos' && e.status !== filter) return false
      if (!q) return true
      return `${e.name} ${e.roleTitle} ${e.department} ${e.email}`.toLowerCase().includes(q)
    })
  }, [employees, query, filter])

  if (loading) return <CardSkeleton rows={8} />

  return (
    <motion.div className="space-y-4" data-testid="jefe-empleados" variants={list} initial={reduced ? false : 'hidden'} animate="show">
      <motion.div variants={fadeUp} className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <StatusRadar employees={filter === 'todos' ? employees : visible} />
        </Card>
        <div className="flex flex-col gap-3 lg:col-span-8">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-mute" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busca por nombre, cargo o área"
              className="w-full rounded-[8px] border border-line bg-surface py-2 pr-3 pl-10 text-sm outline-none focus:border-blue/50"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-[2px] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition ${
                  filter === f.id ? 'bg-blue font-semibold text-[#0f1117]' : 'border border-line bg-surface text-mute hover:text-ink'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div variants={fadeUp}>
        <Card>
          {visible.length === 0 ? (
            <EmptyState
              icon={<Search className="size-4" />}
              title="Nadie coincide con esa búsqueda"
              description="Prueba con otro nombre o quita el filtro de estado."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-line font-mono text-[10px] uppercase tracking-[0.12em] text-mute">
                  <tr>
                    <th className="px-5 py-3 font-medium">Persona</th>
                    <th className="px-5 py-3 font-medium">Área</th>
                    <th className="px-5 py-3 font-medium">Llegada</th>
                    <th className="px-5 py-3 font-medium">Última vez</th>
                    <th className="px-5 py-3 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {visible.map((e) => (
                    <tr key={e.id} className="hover:bg-white/3">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={e.name} initials={e.avatarInitials} />
                          <div>
                            <div className="font-medium">{e.name}</div>
                            <div className="font-mono text-[10px] text-mute">{e.roleTitle}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap text-mute">{e.department}</td>
                      <td className="px-5 py-3 whitespace-nowrap font-mono text-xs">
                        {e.arrivedAt ? (
                          <span>
                            {formatTime(e.arrivedAt)}
                            {e.lateMinutes ? <span className="ml-2 text-amber">+{e.lateMinutes}m</span> : null}
                          </span>
                        ) : (
                          <span className="text-mute">Sin registro</span>
                        )}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap font-mono text-xs text-mute">{formatRelative(e.lastSeen)}</td>
                      <td className="px-5 py-3">
                        <StatusBadge status={e.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  )
}
