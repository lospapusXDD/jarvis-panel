import type { ReportMetrics } from '../types'
import { weekdayShortLabels } from '../utils/time'

const days = weekdayShortLabels()

export const reportMetrics: ReportMetrics = {
  punctualityByDay: [
    { day: days[0], onTime: 8, late: 1 },
    { day: days[1], onTime: 7, late: 2 },
    { day: days[2], onTime: 9, late: 0 },
    { day: days[3], onTime: 8, late: 1 },
    { day: days[4], onTime: 6, late: 3 },
    { day: days[5], onTime: 4, late: 1 },
    { day: days[6], onTime: 6, late: 3 },
  ],
  responseTimeHours: [
    { hour: '8 a. m.', minutes: 9 },
    { hour: '9 a. m.', minutes: 6 },
    { hour: '10 a. m.', minutes: 11 },
    { hour: '11 a. m.', minutes: 8 },
    { hour: '12 p. m.', minutes: 14 },
    { hour: '2 p. m.', minutes: 7 },
    { hour: '3 p. m.', minutes: 10 },
    { hour: '4 p. m.', minutes: 12 },
    { hour: '5 p. m.', minutes: 16 },
  ],
  chatsByEmployee: [
    { name: 'Andrés', pending: 4, answered: 11 },
    { name: 'Valentina', pending: 2, answered: 18 },
    { name: 'Daniela', pending: 2, answered: 22 },
    { name: 'Julián', pending: 4, answered: 9 },
    { name: 'Santiago', pending: 1, answered: 7 },
  ],
  attendanceRate: 86,
  avgResponseMin: 11,
  meetingsCompleted: 3,
  alertsResolved: 14,
}
