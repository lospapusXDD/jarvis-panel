import { ArrowRight, Briefcase, Shield } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Logo } from '../components/ui/Logo'
import { useAuth } from '../context/AuthContext'
import type { Role } from '../types'

export function Login() {
  const { login, loginAs } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('jefe@demo.com')
  const [password, setPassword] = useState('demo')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function go(role: Role) {
    navigate(role === 'jefe' ? '/jefe/inicio' : '/empleado/inicio')
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(email, password)
      go(user.role)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo entrar.')
    } finally {
      setLoading(false)
    }
  }

  async function asRole(role: Role) {
    setError('')
    setLoading(true)
    try {
      const user = await loginAs(role)
      go(user.role)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo entrar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="jarvis-grid flex min-h-svh items-center justify-center px-4 py-10">
      <div className="w-full max-w-[440px]" data-testid="login-card">
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo />
          <h1 className="mt-6 text-2xl font-semibold tracking-tight text-ink">Bienvenido a Jarvis</h1>
          <p className="mt-2 text-sm text-mute">Panel de operaciones de Orión Partners</p>
        </div>

        <div className="rounded-3xl border border-line bg-surface/80 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur-md">
          <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-mute">Correo</span>
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-line bg-[#0f1117] px-3.5 py-2.5 text-sm text-ink outline-none focus:border-blue-500/60"
                placeholder="tu@correo.com"
                required
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-mute">Contraseña</span>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-line bg-[#0f1117] px-3.5 py-2.5 text-sm text-ink outline-none focus:border-blue-500/60"
                placeholder="••••••••"
                required
              />
            </label>
            <p className="text-[11px] text-mute">
              En el demo puedes usar cualquier contraseña. Prueba <span className="text-ink">jefe@demo.com</span> o{' '}
              <span className="text-ink">empleado@demo.com</span>.
            </p>
            {error ? (
              <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-400" role="alert">
                {error}
              </p>
            ) : null}
            <Button type="submit" className="h-11 w-full" disabled={loading}>
              Entrar
              <ArrowRight className="size-4" />
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-[11px] text-mute">
            <span className="h-px flex-1 bg-line" />
            o entra con un rol de prueba
            <span className="h-px flex-1 bg-line" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button type="button" variant="secondary" className="h-20 flex-col" disabled={loading} onClick={() => void asRole('jefe')}>
              <Shield className="size-4 text-blue-400" />
              Entrar como Jefe
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="h-20 flex-col"
              disabled={loading}
              onClick={() => void asRole('empleado')}
            >
              <Briefcase className="size-4 text-amber-400" />
              Entrar como Empleado
            </Button>
          </div>
        </div>

        <p className="mt-6 text-center text-[11px] text-mute">Datos de prueba · listo para conectar a Supabase después</p>
      </div>
    </div>
  )
}
