import { buildMeetings as mockBuildMeetings } from '../mocks/meetings'
import { supabase } from '../lib/supabase'
import type { Meeting } from '../types'
import { delay } from '../utils/delay'

export async function buildMeetings(): Promise<Meeting[]> {
  // TODO: if (supabase) leer public.meetings + meeting_attendees del día (America/Bogota)
  void supabase
  await delay(160)
  return mockBuildMeetings()
}

export async function getTodaysMeetings(): Promise<Meeting[]> {
  const meetings = await buildMeetings()
  return [...meetings].sort((a, b) => a.startsAt.localeCompare(b.startsAt))
}

export async function getMeetingsForEmployee(employeeId: string): Promise<Meeting[]> {
  const meetings = await getTodaysMeetings()
  return meetings.filter((m) => m.attendeeIds.includes(employeeId))
}
