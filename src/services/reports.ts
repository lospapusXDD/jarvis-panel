import { reportMetrics } from '../mocks/reports'
import { supabase } from '../lib/supabase'
import type { ReportMetrics } from '../types'
import { delay } from '../utils/delay'

export async function getReportMetrics(): Promise<ReportMetrics> {
  // TODO: if (supabase) agregar vistas o RPC para estos agregados
  void supabase
  await delay(320)
  return reportMetrics
}
