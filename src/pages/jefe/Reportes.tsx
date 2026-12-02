import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardHeader } from '../../components/ui/Card'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { getReportMetrics } from '../../services/reports'
import type { ReportMetrics } from '../../types'

const tooltipStyle = {
  background: '#161922',
  border: '1px solid #2a2f3d',
  borderRadius: 12,
  color: '#e8eaef',
  fontSize: 12,
}

export function JefeReportes() {
  const [data, setData] = useState<ReportMetrics | null>(null)

  useEffect(() => {
    getReportMetrics().then(setData)
  }, [])

  if (!data) return <PageSkeleton />

  return (
    <div className="space-y-6" data-testid="jefe-reportes">
      <p className="text-sm text-mute">Métricas de prueba de la última semana, en hora de Bogotá.</p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Asistencia a tiempo" value={`${data.attendanceRate}%`} hint="Promedio de la semana" />
        <Kpi label="Respuesta promedio" value={`${data.avgResponseMin} min`} hint="Chats de clientes" />
        <Kpi label="Reuniones cumplidas" value={String(data.meetingsCompleted)} hint="Hoy, ya finalizadas" />
        <Kpi label="Alertas resueltas" value={String(data.alertsResolved)} hint="Últimos 7 días" />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Puntualidad de la semana" subtitle="Llegadas a tiempo frente a tardanzas" />
          <div className="h-72 p-4 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.punctualityByDay} barGap={4}>
                <CartesianGrid stroke="#2a2f3d" vertical={false} />
                <XAxis dataKey="day" stroke="#8b91a3" tick={{ fill: '#8b91a3', fontSize: 12 }} />
                <YAxis stroke="#8b91a3" tick={{ fill: '#8b91a3', fontSize: 12 }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Legend wrapperStyle={{ fontSize: 12, color: '#8b91a3' }} />
                <Bar dataKey="onTime" name="A tiempo" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="late" name="Tarde" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader title="Tiempo de respuesta" subtitle="Minutos promedio por franja horaria" />
          <div className="h-72 p-4 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.responseTimeHours}>
                <CartesianGrid stroke="#2a2f3d" vertical={false} />
                <XAxis dataKey="hour" stroke="#8b91a3" tick={{ fill: '#8b91a3', fontSize: 11 }} />
                <YAxis stroke="#8b91a3" tick={{ fill: '#8b91a3', fontSize: 12 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="minutes" name="Minutos" stroke="#3b82f6" strokeWidth={2.4} dot={{ r: 3, fill: '#3b82f6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Chats por persona" subtitle="Respondidos frente a pendientes (datos de prueba)" />
        <div className="h-72 p-4 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.chatsByEmployee} layout="vertical" margin={{ left: 16 }}>
              <CartesianGrid stroke="#2a2f3d" horizontal={false} />
              <XAxis type="number" stroke="#8b91a3" tick={{ fill: '#8b91a3', fontSize: 12 }} />
              <YAxis type="category" dataKey="name" stroke="#8b91a3" tick={{ fill: '#8b91a3', fontSize: 12 }} width={80} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#8b91a3' }} />
              <Bar dataKey="answered" name="Respondidos" fill="#3b82f6" radius={[0, 6, 6, 0]} />
              <Bar dataKey="pending" name="Pendientes" fill="#f59e0b" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}

function Kpi({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="text-xs font-medium text-mute">{label}</div>
      <div className="mt-2 text-3xl font-semibold tracking-tight">{value}</div>
      <div className="mt-1 text-xs text-mute">{hint}</div>
    </div>
  )
}
