import { whatsappChats as mockChats } from '../mocks/chats'
import { supabase } from '../lib/supabase'
import type { WhatsAppChat } from '../types'
import { delay } from '../utils/delay'

export async function getWhatsAppChats(): Promise<WhatsAppChat[]> {
  // TODO: if (supabase) supabase.from('whatsapp_chats').select('*')
  void supabase
  await delay()
  return [...mockChats].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function getChatsForEmployee(employeeId: string): Promise<WhatsAppChat[]> {
  const chats = await getWhatsAppChats()
  return chats.filter((c) => c.employeeId === employeeId)
}

export async function getUnansweredChatCount(): Promise<number> {
  const chats = await getWhatsAppChats()
  return chats.filter((c) => c.unread > 0).length
}
