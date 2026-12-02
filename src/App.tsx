import { Navigate, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AppShell } from './components/layout/AppShell'
import { useAuth } from './context/AuthContext'
import { Login } from './pages/Login'
import { EmpleadoAlertas } from './pages/empleado/Alertas'
import { EmpleadoDashboard } from './pages/empleado/Dashboard'
import { EmpleadoJarvis } from './pages/empleado/Jarvis'
import { EmpleadoWhatsApp } from './pages/empleado/WhatsApp'
import { JefeDashboard } from './pages/jefe/Dashboard'
import { JefeEmpleados } from './pages/jefe/Empleados'
import { JefeJarvis } from './pages/jefe/Jarvis'
import { JefePCs } from './pages/jefe/PCs'
import { JefeReglas } from './pages/jefe/Reglas'
import { JefeReportes } from './pages/jefe/Reportes'
import type { Role } from './types'

function HomeRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.role === 'jefe' ? '/jefe/inicio' : '/empleado/inicio'} replace />
}

function RequireAuth({ role, children }: { role: Role; children: ReactNode }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) {
    return <Navigate to={user.role === 'jefe' ? '/jefe/inicio' : '/empleado/inicio'} replace />
  }
  return children
}

function GuestOnly({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  if (user) return <Navigate to={user.role === 'jefe' ? '/jefe/inicio' : '/empleado/inicio'} replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestOnly>
            <Login />
          </GuestOnly>
        }
      />

      <Route
        element={
          <RequireAuth role="jefe">
            <AppShell />
          </RequireAuth>
        }
      >
        <Route path="/jefe/inicio" element={<JefeDashboard />} />
        <Route path="/jefe/empleados" element={<JefeEmpleados />} />
        <Route path="/jefe/pcs" element={<JefePCs />} />
        <Route path="/jefe/reglas" element={<JefeReglas />} />
        <Route path="/jefe/reportes" element={<JefeReportes />} />
        <Route path="/jefe/jarvis" element={<JefeJarvis />} />
        <Route path="/jefe" element={<Navigate to="/jefe/inicio" replace />} />
      </Route>

      <Route
        element={
          <RequireAuth role="empleado">
            <AppShell />
          </RequireAuth>
        }
      >
        <Route path="/empleado/inicio" element={<EmpleadoDashboard />} />
        <Route path="/empleado/jarvis" element={<EmpleadoJarvis />} />
        <Route path="/empleado/alertas" element={<EmpleadoAlertas />} />
        <Route path="/empleado/whatsapp" element={<EmpleadoWhatsApp />} />
        <Route path="/empleado" element={<Navigate to="/empleado/inicio" replace />} />
      </Route>

      <Route path="/" element={<HomeRedirect />} />
      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  )
}
