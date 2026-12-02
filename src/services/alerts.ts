import { alerts as mockAlerts } from '../mocks/alerts'
import { supabase } from '../lib/supabase'
import type { Alert } from '../types'
import { delay } from '../utils/delay'

const STORAGE_KEY = 'jarvis.alerts.read'

function readIds(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set()
  } catch {
    return new Set()
  }
}

function writeIds(ids: Set<string>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]))
}

export async function getAlerts(): Promise<Alert[]> {
  // TODO: if (supabase) supabase.from('alerts').select('*')
  void supabase
  await delay()
  const read = readIds()
  return mockAlerts
    .map((a) => ({ ...a, read: a.read || read.has(a.id) }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function getAlertsForEmployee(employeeId: string): Promise<Alert[]> {
  const all = await getAlerts()
  return all.filter((a) => a.employeeId === employeeId)
}

export async function markAlertRead(id: string): Promise<void> {
  await delay(80)
  const ids = readIds()
  ids.add(id)
  writeIds(ids)
}

export async function markAllAlertsRead(employeeId: string): Promise<void> {
  await delay(80)
  const ids = readIds()
  for (const a of mockAlerts) {
    if (a.employeeId === employeeId) ids.add(a.id)
  }
  writeIds(ids)
}
