import { seedRules } from '../mocks/rules'
import { supabase } from '../lib/supabase'
import type { Rule } from '../types'
import { delay, uid } from '../utils/delay'

const STORAGE_KEY = 'jarvis.rules'

function readStore(): Rule[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seedRules))
      return [...seedRules]
    }
    const parsed = JSON.parse(raw) as Rule[]
    if (!Array.isArray(parsed)) return [...seedRules]
    return parsed
  } catch {
    return [...seedRules]
  }
}

function writeStore(rules: Rule[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rules))
}

export async function getRules(): Promise<Rule[]> {
  // TODO: if (supabase) supabase.from('rules').select('*').order('updated_at', { ascending: false })
  void supabase
  await delay(160)
  return readStore().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function createRule(input: {
  title: string
  body: string
  createdBy: string
}): Promise<Rule> {
  await delay(120)
  const now = new Date().toISOString()
  const rule: Rule = {
    id: uid('rule'),
    title: input.title.trim(),
    body: input.body.trim(),
    createdBy: input.createdBy,
    createdAt: now,
    updatedAt: now,
  }
  const all = readStore()
  writeStore([rule, ...all])
  return rule
}

export async function updateRule(id: string, input: { title: string; body: string }): Promise<Rule> {
  await delay(120)
  const all = readStore()
  const idx = all.findIndex((r) => r.id === id)
  if (idx < 0) throw new Error('No encontramos esa memoria.')
  const updated: Rule = {
    ...all[idx],
    title: input.title.trim(),
    body: input.body.trim(),
    updatedAt: new Date().toISOString(),
  }
  all[idx] = updated
  writeStore(all)
  return updated
}

export async function deleteRule(id: string): Promise<void> {
  await delay(120)
  writeStore(readStore().filter((r) => r.id !== id))
}
