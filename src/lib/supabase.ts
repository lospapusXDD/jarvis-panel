import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && key)

/**
 * Cliente de Supabase.
 * Se queda en null si no hay VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.
 * Los servicios de src/services leen este flag y, por ahora, siguen
 * usando mocks. Cuando conectes el backend, cambia cada servicio para
 * consultar supabase.from(...) en lugar de src/mocks.
 */
export const supabase: SupabaseClient | null =
  url && key ? createClient(url, key) : null
