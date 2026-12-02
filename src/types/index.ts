export type Role = 'jefe' | 'empleado'

export type User = {
  id: string
  email: string
  name: string
  role: Role
  avatarInitials: string
  employeeId?: string
}

export type EmployeeStatus = 'en_linea' | 'fuera_ubicacion' | 'sin_responder'

export type Employee = {
  id: string
  name: string
  roleTitle: string
  email: string
  department: string
  status: EmployeeStatus
  lastSeen: string
  arrivedAt: string | null
  lateMinutes: number | null
  locationOk: boolean
  avatarInitials: string
}

export type MeetingStatus = 'proxima' | 'en_curso' | 'finalizada'

export type Meeting = {
  id: string
  title: string
  startsAt: string
  endsAt: string
  location: string
  attendeeIds: string[]
  status: MeetingStatus
}

export type WhatsAppChat = {
  id: string
  employeeId: string
  contactName: string
  company: string | null
  lastMessage: string
  unread: number
  updatedAt: string
}

export type Rule = {
  id: string
  title: string
  body: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

export type AlertType = 'ubicacion' | 'reunion' | 'chat' | 'sistema'

export type Alert = {
  id: string
  employeeId: string
  type: AlertType
  title: string
  message: string
  read: boolean
  createdAt: string
}

export type PcStatus = 'en_uso' | 'disponible' | 'mantenimiento' | 'offline'

export type CompanyPC = {
  id: string
  name: string
  location: string
  status: PcStatus
  assignedToId: string | null
  assignedToName: string | null
  os: string
  ip: string
  lastSeen: string
}

export type JarvisMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: string
}

export type DaySummary = {
  lateEmployees: Employee[]
  unansweredChats: number
  upcomingMeetings: number
  onlineCount: number
  outOfLocationCount: number
  notRespondingCount: number
}

export type ReportMetrics = {
  punctualityByDay: { day: string; onTime: number; late: number }[]
  responseTimeHours: { hour: string; minutes: number }[]
  chatsByEmployee: { name: string; pending: number; answered: number }[]
  attendanceRate: number
  avgResponseMin: number
  meetingsCompleted: number
  alertsResolved: number
}
