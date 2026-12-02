import {
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  LayoutDashboard,
  MessageCircle,
  Monitor,
  Users,
  type LucideIcon,
} from 'lucide-react'
import type { Role } from '../../types'

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  badgeKey?: 'alerts' | 'chats'
}

export const jefeNav: NavItem[] = [
  { to: '/jefe/inicio', label: 'Inicio', icon: LayoutDashboard },
  { to: '/jefe/empleados', label: 'Empleados', icon: Users },
  { to: '/jefe/pcs', label: 'Equipos', icon: Monitor },
  { to: '/jefe/reglas', label: 'Memorias / Reglas', icon: BookOpen },
  { to: '/jefe/reportes', label: 'Reportes', icon: BarChart3 },
  { to: '/jefe/jarvis', label: 'Jarvis', icon: Bot },
]

export const empleadoNav: NavItem[] = [
  { to: '/empleado/inicio', label: 'Inicio', icon: LayoutDashboard },
  { to: '/empleado/jarvis', label: 'Jarvis', icon: Bot },
  { to: '/empleado/alertas', label: 'Alertas', icon: Bell, badgeKey: 'alerts' },
  { to: '/empleado/whatsapp', label: 'WhatsApp', icon: MessageCircle, badgeKey: 'chats' },
]

export function navFor(role: Role): NavItem[] {
  return role === 'jefe' ? jefeNav : empleadoNav
}

export const titles: Record<string, string> = {
  '/jefe/inicio': 'Resumen del día',
  '/jefe/empleados': 'Equipo',
  '/jefe/pcs': 'Equipos de la empresa',
  '/jefe/reglas': 'Memorias / Reglas',
  '/jefe/reportes': 'Reportes',
  '/jefe/jarvis': 'Chat con Jarvis',
  '/empleado/inicio': 'Tu día',
  '/empleado/jarvis': 'Chat con Jarvis',
  '/empleado/alertas': 'Alertas',
  '/empleado/whatsapp': 'WhatsApp pendiente',
}
