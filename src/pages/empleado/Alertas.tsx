import { Bell, CheckCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { CardSkeleton } from '../../components/ui/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { getAlertsForEmployee, markAlertRead, markAllAlertsRead } from '../../services/alerts'
import type { Alert, AlertType } from '../../types'
import { formatRelative } from '../../utils/time'

const typeLabel: Record<AlertType, string> = {
  ubicacion: 'Ubicación',
  reunion: 'Reunión',
  chat: 'WhatsApp',
  sistema: 'Sistema',
}

export function EmpleadoAlertas() {
  const { user } = useAuth()
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)

  async function refresh() {
    if (!user?.employeeId) return
    setAlerts(await getAlertsForEmployee(user.employeeId))
    setLoading(false)
  }

  useEffect(() => {
    void refresh()
  }, [user?.employeeId])

  async function readOne(id: string) {
    await markAlertRead(id)
    await refresh()
  }

  async function readAll() {
    if (!user?.employeeId) return
    await markAllAlertsRead(user.employeeId)
    await refresh()
  }

  if (loading) return <CardSkeleton rows={5} />

  const unread = alerts.filter((a) => !a.read).length

  return (
    <div className="space-y-4" data-testid="empleado-alertas">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-mute">Avisos sobre tu ubicación, reuniones y chats pendientes.</p>
        {unread > 0 && (
          <Button variant="secondary" onClick={() => void readAll()}>
            <CheckCheck className="size-4" />
            Marcar todas como leídas
          </Button>
        )}
      </div>

      <Card>
        {alerts.length === 0 ? (
          <EmptyState
            icon={<Bell className="size-4" />}
            title="No tienes alertas"
            description="Cuando haya una reunión y no estés en la ubicación, te lo avisamos aquí."
          />
        ) : (
          <ul className="divide-y divide-line">
            {alerts.map((a) => (
              <li key={a.id} className={`flex gap-4 px-5 py-4 ${a.read ? 'opacity-60' : ''}`}>
                <div className={`mt-1 size-2 shrink-0 rounded-full ${a.read ? 'bg-line' : 'bg-amber-400'}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium">{a.title}</span>
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-mute">{typeLabel[a.type]}</span>
                    <span className="text-[11px] text-mute">{formatRelative(a.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-sm leading-6 text-mute">{a.message}</p>
                </div>
                {!a.read && (
                  <Button variant="ghost" className="shrink-0 text-xs" onClick={() => void readOne(a.id)}>
                    Marcar leída
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
