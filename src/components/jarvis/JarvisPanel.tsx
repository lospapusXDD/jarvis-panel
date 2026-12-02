import { Bot, Send, Sparkles, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useAuth } from '../../context/AuthContext'
import { clearJarvisHistory, getJarvisHistory, sendJarvisMessage } from '../../services/jarvis'
import type { JarvisMessage } from '../../types'
import { formatTime } from '../../utils/time'
import { Button } from '../ui/Button'

const jefeHints = ['¿Quién llegó tarde hoy?', 'Reuniones de hoy', 'Chats sin responder', '¿Qué reglas tengo?']
const empleadoHints = ['¿Tengo alertas?', 'Mis reuniones de hoy', 'WhatsApp pendiente']

export function JarvisPanel({ compact = false }: { compact?: boolean }) {
  const { user } = useAuth()
  const [messages, setMessages] = useState<JarvisMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    getJarvisHistory(user.id).then((rows) => {
      if (!cancelled) {
        setMessages(rows)
        setLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [user])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  if (!user) return null

  const hints = user.role === 'jefe' ? jefeHints : empleadoHints

  async function onSubmit(event: FormEvent, text = input) {
    event.preventDefault()
    const trimmed = text.trim()
    if (!trimmed || sending || !user) return
    setInput('')
    setSending(true)
    setMessages((prev) => [
      ...prev,
      { id: 'tmp-user', role: 'user', content: trimmed, createdAt: new Date().toISOString() },
    ])
    try {
      const next = await sendJarvisMessage(user, trimmed)
      setMessages(next)
    } finally {
      setSending(false)
    }
  }

  async function resetChat() {
    if (!user) return
    await clearJarvisHistory(user.id)
    const rows = await getJarvisHistory(user.id)
    setMessages(rows)
  }

  return (
    <section className="flex h-full min-h-0 w-full flex-col bg-[#0c0e14]" data-testid="jarvis-panel">
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <div className="flex size-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
          <Bot className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-ink">Jarvis</div>
          <div className="text-[11px] text-mute">Asistente de operaciones · demo</div>
        </div>
        <button
          type="button"
          onClick={() => void resetChat()}
          className="rounded-lg p-2 text-mute hover:bg-white/5 hover:text-ink"
          title="Reiniciar conversación"
        >
          <Trash2 className="size-4" />
        </button>
      </header>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {loading && <div className="h-16 animate-pulse rounded-2xl bg-surface-2" />}
        {messages.map((m) => (
          <Bubble key={m.id} message={m} />
        ))}
        {sending && (
          <div className="flex items-center gap-2 text-xs text-mute">
            <Sparkles className="size-3.5 animate-pulse text-blue-400" />
            Jarvis está escribiendo…
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-line p-3">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {hints.map((hint) => (
            <button
              key={hint}
              type="button"
              onClick={(e) => void onSubmit(e, hint)}
              className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] text-mute transition hover:border-blue-500/40 hover:text-ink"
            >
              {hint}
            </button>
          ))}
        </div>
        <form onSubmit={(e) => void onSubmit(e)} className="flex items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                void onSubmit(e)
              }
            }}
            rows={compact ? 1 : 2}
            placeholder="Escríbele a Jarvis…"
            className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink outline-none placeholder:text-mute/70 focus:border-blue-500/50"
          />
          <Button type="submit" disabled={!input.trim() || sending} className="h-10 w-10 shrink-0 px-0">
            <Send className="size-4" />
          </Button>
        </form>
        <p className="mt-2 text-[10px] leading-4 text-mute/80">
          Respuestas de prueba con los datos del panel. Conecta tu IA después · nunca pongas una clave aquí.
        </p>
      </div>
    </section>
  )
}

function Bubble({ message }: { message: JarvisMessage }) {
  const isUser = message.role === 'user'
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-6 whitespace-pre-wrap ${
          isUser
            ? 'rounded-br-md bg-blue-600 text-white'
            : 'rounded-bl-md border border-line bg-surface text-ink'
        }`}
      >
        {message.content}
        <div className={`mt-1 text-[10px] ${isUser ? 'text-blue-100/70' : 'text-mute'}`}>
          {formatTime(message.createdAt)}
        </div>
      </div>
    </div>
  )
}
