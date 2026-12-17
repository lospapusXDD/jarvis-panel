/**
 * ⚠️ LOGIN DE DEMOSTRACIÓN — NO ES SEGURO.
 * Acepta cualquier contraseña para jefe@demo.com / empleado@demo.com y guarda la
 * sesión en localStorage. Sirve solo para probar la interfaz con datos mock.
 * Antes de usar datos reales: cambiar a supabase.auth.signInWithPassword y aplicar
 * supabase/schema.sql (incluye las políticas RLS por rol).
 */
import { demoUsers } from '../mocks/users'
import { supabase } from '../lib/supabase'
import type { Role, User } from '../types'

const SESSION_KEY = 'jarvis.session'

export async function login(email: string, _password: string): Promise<User> {
  // TODO: cuando Supabase Auth esté listo, usa supabase.auth.signInWithPassword
  void supabase
  void _password
  const user = demoUsers.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  if (!user) {
    throw new Error('No reconocemos ese correo. En el demo usa jefe@demo.com o empleado@demo.com.')
  }
  persistSession(user)
  return user
}

export async function loginAs(role: Role): Promise<User> {
  const user = demoUsers.find((u) => u.role === role)
  if (!user) throw new Error('No hay un usuario de prueba para ese rol.')
  persistSession(user)
  return user
}

export function loadSession(): User | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as User
    if (!parsed?.id || (parsed.role !== 'jefe' && parsed.role !== 'empleado')) return null
    return parsed
  } catch {
    return null
  }
}

export function logout(): void {
  localStorage.removeItem(SESSION_KEY)
}

function persistSession(user: User) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
}
