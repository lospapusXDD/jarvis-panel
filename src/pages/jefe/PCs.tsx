import { Monitor, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { PcBadge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { CardSkeleton } from '../../components/ui/Skeleton'
import { getCompanyPCs } from '../../services/pcs'
import type { CompanyPC, PcStatus } from '../../types'
import { formatRelative } from '../../utils/time'

const filters: { id: 'todos' | PcStatus; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'en_uso', label: 'En uso' },
  { id: 'disponible', label: 'Disponibles' },
  { id: 'mantenimiento', label: 'Mantenimiento' },
  { id: 'offline', label: 'Sin conexión' },
]

export function JefePCs() {
  const [pcs, setPcs] = useState<CompanyPC[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'todos' | PcStatus>('todos')

  useEffect(() => {
    getCompanyPCs().then((rows) => {
      setPcs(rows)
      setLoading(false)
    })
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return pcs.filter((pc) => {
      if (filter !== 'todos' && pc.status !== filter) return false
      if (!q) return true
      return `${pc.name} ${pc.location} ${pc.assignedToName ?? ''} ${pc.os}`.toLowerCase().includes(q)
    })
  }, [pcs, query, filter])

  if (loading) return <CardSkeleton rows={8} />

  return (
    <div className="space-y-4" data-testid="jefe-pcs">
      <p className="text-sm text-mute">
        Inventario de prueba de los equipos de Orión Partners. Luego se conecta al inventario real.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-mute" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busca por nombre, persona o sede"
            className="w-full rounded-xl border border-line bg-surface py-2 pr-3 pl-10 text-sm outline-none focus:border-blue-500/50"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                filter === f.id ? 'bg-blue-600 text-white' : 'border border-line bg-surface text-mute hover:text-ink'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <Card>
        {visible.length === 0 ? (
          <EmptyState
            icon={<Monitor className="size-4" />}
            title="No hay equipos con ese filtro"
            description="Cambia la búsqueda o el estado para ver el inventario."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="border-b border-line text-xs text-mute">
                <tr>
                  <th className="px-5 py-3 font-medium">Equipo</th>
                  <th className="px-5 py-3 font-medium">Ubicación</th>
                  <th className="px-5 py-3 font-medium">Asignado a</th>
                  <th className="px-5 py-3 font-medium">Sistema</th>
                  <th className="px-5 py-3 font-medium whitespace-nowrap">Última vez</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((pc) => (
                  <tr key={pc.id} className="hover:bg-white/3">
                    <td className="px-5 py-3 whitespace-nowrap">
                      <div className="font-medium">{pc.name}</div>
                      <div className="text-xs text-mute">{pc.ip}</div>
                    </td>
                    <td className="px-5 py-3 text-mute">{pc.location}</td>
                    <td className="px-5 py-3 whitespace-nowrap">{pc.assignedToName ?? <span className="text-mute">Sin asignar</span>}</td>
                    <td className="px-5 py-3 whitespace-nowrap text-mute">{pc.os}</td>
                    <td className="px-5 py-3 whitespace-nowrap text-mute">{formatRelative(pc.lastSeen)}</td>
                    <td className="px-5 py-3">
                      <PcBadge status={pc.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
