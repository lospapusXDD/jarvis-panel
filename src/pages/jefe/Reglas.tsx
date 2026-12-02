import { BookOpen, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/EmptyState'
import { CardSkeleton } from '../../components/ui/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { createRule, deleteRule, getRules, updateRule } from '../../services/rules'
import type { Rule } from '../../types'
import { formatRelative } from '../../utils/time'

export function JefeReglas() {
  const { user } = useAuth()
  const [rules, setRules] = useState<Rule[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Rule | null>(null)
  const [creating, setCreating] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  async function refresh() {
    const rows = await getRules()
    setRules(rows)
    setLoading(false)
  }

  useEffect(() => {
    void refresh()
  }, [])

  function openCreate() {
    setEditing(null)
    setCreating(true)
    setTitle('')
    setBody('')
  }

  function openEdit(rule: Rule) {
    setCreating(false)
    setEditing(rule)
    setTitle(rule.title)
    setBody(rule.body)
  }

  function closeForm() {
    setCreating(false)
    setEditing(null)
    setTitle('')
    setBody('')
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!title.trim() || !body.trim() || !user) return
    setSaving(true)
    try {
      if (editing) await updateRule(editing.id, { title, body })
      else await createRule({ title, body, createdBy: user.name })
      await refresh()
      closeForm()
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: string) {
    await deleteRule(id)
    setConfirmId(null)
    await refresh()
  }

  if (loading) return <CardSkeleton rows={5} />

  const formOpen = creating || editing

  return (
    <div className="space-y-4" data-testid="jefe-reglas">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-mute">
          Escribe indicaciones para Jarvis, por ejemplo: «para el cliente X contesta tú». Se guardan en este
          navegador hasta que conectemos Supabase.
        </p>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Nueva memoria
        </Button>
      </div>

      {formOpen && (
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold">{editing ? 'Editar memoria' : 'Nueva memoria'}</h2>
            <button type="button" onClick={closeForm} className="rounded-lg p-1.5 text-mute hover:bg-white/5 hover:text-ink">
              <X className="size-4" />
            </button>
          </div>
          <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título, por ejemplo: Cliente Aurora SAS"
              className="w-full rounded-xl border border-line bg-[#0f1117] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500/50"
              required
            />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              placeholder="Para el cliente X contesta tú…"
              className="w-full resize-y rounded-xl border border-line bg-[#0f1117] px-3.5 py-2.5 text-sm outline-none focus:border-blue-500/50"
              required
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={closeForm}>
                Cancelar
              </Button>
              <Button type="submit" disabled={saving}>
                {editing ? 'Guardar cambios' : 'Crear memoria'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {rules.length === 0 ? (
        <Card>
          <EmptyState
            icon={<BookOpen className="size-4" />}
            title="Todavía no hay memorias"
            description="Crea la primera regla para que Jarvis sepa cómo actuar con un cliente o una situación."
            action={
              <Button onClick={openCreate}>
                <Plus className="size-4" />
                Nueva memoria
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rules.map((rule) => (
            <Card key={rule.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm font-semibold">{rule.title}</h3>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(rule)}
                    className="rounded-lg p-1.5 text-mute hover:bg-white/5 hover:text-ink"
                    title="Editar"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmId(rule.id)}
                    className="rounded-lg p-1.5 text-mute hover:bg-red-500/10 hover:text-red-400"
                    title="Eliminar"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-2 flex-1 text-sm leading-6 text-mute">{rule.body}</p>
              <p className="mt-4 text-[11px] text-mute">
                {rule.createdBy} · actualizada {formatRelative(rule.updatedAt)}
              </p>
              {confirmId === rule.id && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  ¿La eliminas?
                  <div className="flex gap-1">
                    <Button variant="ghost" className="h-7 px-2 text-xs" onClick={() => setConfirmId(null)}>
                      No
                    </Button>
                    <Button variant="danger" className="h-7 px-2 text-xs" onClick={() => void remove(rule.id)}>
                      Sí, eliminar
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
