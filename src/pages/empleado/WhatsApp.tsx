import { MessageCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { CardSkeleton } from '../../components/ui/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { getChatsForEmployee } from '../../services/chats'
import type { WhatsAppChat } from '../../types'
import { formatRelative } from '../../utils/time'

export function EmpleadoWhatsApp() {
  const { user } = useAuth()
  const [chats, setChats] = useState<WhatsAppChat[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user?.employeeId) return
    getChatsForEmployee(user.employeeId).then((rows) => {
      setChats(rows)
      setLoading(false)
    })
  }, [user?.employeeId])

  if (loading) return <CardSkeleton rows={5} />

  const pending = chats.filter((c) => c.unread > 0)

  return (
    <div className="space-y-4" data-testid="empleado-whatsapp">
      <p className="text-sm text-mute">
        {pending.length
          ? `Tienes ${pending.length} chats con mensajes sin responder.`
          : 'No tienes chats pendientes. Buen trabajo.'}
      </p>
      <Card>
        {chats.length === 0 ? (
          <EmptyState
            icon={<MessageCircle className="size-4" />}
            title="Sin conversaciones"
            description="Cuando un cliente te escriba por WhatsApp, verás el estado aquí."
          />
        ) : (
          <ul className="divide-y divide-line">
            {chats.map((c) => (
              <li key={c.id} className="flex items-start gap-4 px-5 py-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-sm font-semibold text-emerald-300">
                  {c.contactName.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="truncate text-sm font-medium">{c.contactName}</div>
                    <div className="text-[11px] text-mute">{formatRelative(c.updatedAt)}</div>
                  </div>
                  <div className="text-xs text-mute">{c.company}</div>
                  <p className="mt-1 truncate text-sm text-mute">{c.lastMessage}</p>
                </div>
                {c.unread > 0 ? (
                  <span className="rounded-full bg-amber-500 px-2 text-[11px] font-semibold leading-5 text-[#0f1117]">
                    {c.unread}
                  </span>
                ) : (
                  <span className="text-[11px] text-mute">Al día</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
