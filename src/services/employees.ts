import { employees as mockEmployees } from '../mocks/employees'
import { supabase } from '../lib/supabase'
import type { DaySummary, Employee } from '../types'
import { delay } from '../utils/delay'
import { getUnansweredChatCount } from './chats'
import { buildMeetings } from './meetings'

export async function getEmployees(): Promise<Employee[]> {
  // TODO: if (supabase) { const { data } = await supabase.from('employees').select('*'); return map(data) }
  void supabase
  await delay()
  return mockEmployees
}

export async function getEmployeeById(id: string): Promise<Employee | undefined> {
  const all = await getEmployees()
  return all.find((e) => e.id === id)
}

export async function getDaySummary(): Promise<DaySummary> {
  const [employees, meetings, unansweredChats] = await Promise.all([
    getEmployees(),
    buildMeetings(),
    getUnansweredChatCount(),
  ])
  return {
    lateEmployees: employees.filter((e) => (e.lateMinutes ?? 0) > 0),
    unansweredChats,
    upcomingMeetings: meetings.filter((m) => m.status !== 'finalizada').length,
    onlineCount: employees.filter((e) => e.status === 'en_linea').length,
    outOfLocationCount: employees.filter((e) => e.status === 'fuera_ubicacion').length,
    notRespondingCount: employees.filter((e) => e.status === 'sin_responder').length,
  }
}
