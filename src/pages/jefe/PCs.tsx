import { motion } from 'framer-motion'
import { Monitor, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { PcBadge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { CardSkeleton } from '../../components/ui/Skeleton'
import { Sparkline } from '../../components/ui/Sparkline'
import { useMotionPrefs } from '../../lib/motion'
import { getCompanyPCs } from '../../services/pcs'
import type { CompanyPC, PcStatus } from '../../types'
import { formatRelative } from '../../utils/time'

const filters: { id: 'todos' | PcStatus; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'en_uso', label: 'En uso' },
  { id: 'disponible', label: 'Libres' },
  { id: 'mantenimiento', label: 'Taller' },
  { id: 'offline', label: 'Offline' },
]

export function JefePCs() {
  const { fadeUp, list, reduced } = useMotionPrefs()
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
    <motion.div className="space-y-4" data-testid="jefe-pcs" variants={list} initial={reduced ? false : 'hidden'} animate="show">
      <motion.p variants={fadeUp} className="text-sm text-mute">
        Inventario de prueba de Orión Partners. Las curvas de CPU son una señal simulada, no telemetría real.
      </motion.p>
      <motion.div variants={fadeUp} className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-mute" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Busca por nombre, persona o sede"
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
      </motion.div>

      {visible.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Monitor className="size-4" />}
            title="No hay equipos con ese filtro"
            description="Cambia la búsqueda o el estado para ver el inventario."
          />
        </Card>
      ) : (
        <motion.div variants={list} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((pc) => (
            <motion.div key={pc.id} variants={fadeUp}>
              <Card interactive className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-sm font-semibold tracking-wide">{pc.name}</div>
                    <div className="mt-1 font-mono text-[10px] text-mute">{pc.ip}</div>
                  </div>
                  <PcBadge status={pc.status} />
                </div>
                <div className="mt-4 rounded-[8px] border border-line bg-[#0f1117] px-3 py-2">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="label-kicker">CPU</span>
                    <span className="font-mono text-[10px] text-mute">{pc.os}</span>
                  </div>
                  <Sparkline seed={pc.id} live={pc.status === 'en_uso'} />
                </div>
                <div className="mt-3 text-xs text-mute">{pc.location}</div>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span>{pc.assignedToName ?? <span className="text-mute">Sin asignar</span>}</span>
                  <span className="font-mono text-[10px] text-mute">{formatRelative(pc.lastSeen)}</span>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  )
}
