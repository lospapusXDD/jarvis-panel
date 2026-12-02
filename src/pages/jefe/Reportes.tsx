import { motion } from 'framer-motion'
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
import { CountUp } from '../../components/ui/CountUp'
import { PageSkeleton } from '../../components/ui/Skeleton'
import { useMotionPrefs } from '../../lib/motion'
import { getReportMetrics } from '../../services/reports'
import type { ReportMetrics } from '../../types'

const tooltipStyle = {
  background: '#14171f',
  border: '1px solid #2b3140',
  borderRadius: 8,
  color: '#f1eee6',
  fontSize: 12,
  fontFamily: 'Sora, sans-serif',
}

export function JefeReportes() {
  const { fadeUp, list, reduced } = useMotionPrefs()
  const [data, setData] = useState<ReportMetrics | null>(null)

  useEffect(() => {
    getReportMetrics().then(setData)
  }, [])

  if (!data) return <PageSkeleton />

  return (
    <motion.div className="space-y-6" data-testid="jefe-reportes" variants={list} initial={reduced ? false : 'hidden'} animate="show">
      <motion.p variants={fadeUp} className="text-sm text-mute">
        Métricas de prueba de la última semana, en hora de Bogotá.
      </motion.p>

      <motion.div variants={fadeUp} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="A tiempo" value={data.attendanceRate} suffix="%" hint="Promedio de la semana" />
        <Kpi label="Respuesta" value={data.avgResponseMin} suffix=" min" hint="Chats de clientes" />
        <Kpi label="Reuniones" value={data.meetingsCompleted} hint="Hoy, ya cerradas" />
        <Kpi label="Alertas resueltas" value={data.alertsResolved} hint="Últimos 7 días" />
      </motion.div>

      <motion.div variants={fadeUp} className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader kicker="Asistencia" title="Puntualidad de la semana" subtitle="A tiempo frente a tardanzas" />
          <div className="h-72 p-4 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.punctualityByDay} barGap={4}>
                <CartesianGrid stroke="#2b3140" vertical={false} />
                <XAxis dataKey="day" stroke="#8d9186" tick={{ fill: '#8d9186', fontSize: 12, fontFamily: 'JetBrains Mono' }} />
                <YAxis stroke="#8d9186" tick={{ fill: '#8d9186', fontSize: 12, fontFamily: 'JetBrains Mono' }} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Legend wrapperStyle={{ fontSize: 12, color: '#8d9186' }} />
                <Bar dataKey="onTime" name="A tiempo" fill="#3d8bff" radius={[2, 2, 0, 0]} isAnimationActive={!reduced} />
                <Bar dataKey="late" name="Tarde" fill="#ffb020" radius={[2, 2, 0, 0]} isAnimationActive={!reduced} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardHeader kicker="Latencia" title="Tiempo de respuesta" subtitle="Minutos promedio por franja" />
          <div className="h-72 p-4 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.responseTimeHours}>
                <CartesianGrid stroke="#2b3140" vertical={false} />
                <XAxis dataKey="hour" stroke="#8d9186" tick={{ fill: '#8d9186', fontSize: 11, fontFamily: 'JetBrains Mono' }} />
                <YAxis stroke="#8d9186" tick={{ fill: '#8d9186', fontSize: 12, fontFamily: 'JetBrains Mono' }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="minutes"
                  name="Minutos"
                  stroke="#3d8bff"
                  strokeWidth={2.2}
                  dot={{ r: 3, fill: '#ffb020', stroke: '#ffb020' }}
                  isAnimationActive={!reduced}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>

      <motion.div variants={fadeUp}>
        <Card>
          <CardHeader kicker="Carga" title="Chats por persona" subtitle="Respondidos frente a pendientes" />
          <div className="h-72 p-4 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.chatsByEmployee} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid stroke="#2b3140" horizontal={false} />
                <XAxis type="number" stroke="#8d9186" tick={{ fill: '#8d9186', fontSize: 12, fontFamily: 'JetBrains Mono' }} />
                <YAxis type="category" dataKey="name" stroke="#8d9186" tick={{ fill: '#8d9186', fontSize: 12 }} width={80} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Legend wrapperStyle={{ fontSize: 12, color: '#8d9186' }} />
                <Bar dataKey="answered" name="Respondidos" fill="#3d8bff" radius={[0, 2, 2, 0]} isAnimationActive={!reduced} />
                <Bar dataKey="pending" name="Pendientes" fill="#ffb020" radius={[0, 2, 2, 0]} isAnimationActive={!reduced} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  )
}

function Kpi({ label, value, hint, suffix = '' }: { label: string; value: number; hint: string; suffix?: string }) {
  return (
    <Card interactive className="p-5">
      <div className="label-kicker">{label}</div>
      <div className="mt-2 font-display text-3xl font-semibold tracking-tight">
        <CountUp value={value} suffix={suffix} />
      </div>
      <div className="mt-1 text-xs text-mute">{hint}</div>
    </Card>
  )
}
