import { companyPCs } from '../mocks/pcs'
import { supabase } from '../lib/supabase'
import type { CompanyPC } from '../types'
import { delay } from '../utils/delay'

export async function getCompanyPCs(): Promise<CompanyPC[]> {
  // TODO: if (supabase) supabase.from('pcs').select('*, employees(full_name)')
  void supabase
  await delay()
  return companyPCs
}
