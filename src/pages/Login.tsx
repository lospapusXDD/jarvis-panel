import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { JarvisCore } from '../components/jarvis/JarvisCore'
import { Ambient } from '../components/ui/Ambient'
import { Button } from '../components/ui/Button'
import { LiveClock } from '../components/ui/LiveClock'
import { useAuth } from '../context/AuthContext'
import { useMotionPrefs } from '../lib/motion'
import type { Role } from '../types'

export function Login() {
  const { login, loginAs } = useAuth()
  const navigate = useNavigate()
  const { reduced } = useMotionPrefs()
  const [role, setRole] = useState<Role>('jefe')
  const [email, setEmail] = useState('jefe@demo.com')
  const [password, setPassword] = useState('demo')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function go(next: Role) {
    navigate(next === 'jefe' ? '/jefe/inicio' : '/empleado/inicio')
  }

  function pickRole(next: Role) {
    setRole(next)
    setEmail(next === 'jefe' ? 'jefe@demo.com' : 'empleado@demo.com')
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

  async function enterAsSelected() {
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
    <Ambient className="min-h-svh">
      <div className="relative flex min-h-svh flex-col px-6 py-5 lg:px-12">
        <header className="flex items-center justify-between">
          <span className="label-kicker text-mute">Orión Partners · Bogotá</span>
          <LiveClock className="text-xs text-ink" />
        </header>

        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center py-4 lg:flex-row lg:items-center lg:justify-between lg:gap-16 lg:py-10">
          <motion.div
            className="mb-6 flex flex-col items-center text-center lg:mb-0 lg:items-start lg:text-left"
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="origin-center scale-[0.72] sm:scale-90 lg:scale-100">
              <JarvisCore size="xl" mood={loading ? 'thinking' : role === 'jefe' ? 'idle' : 'alert'} />
            </div>
            <p className="label-kicker mt-4 lg:mt-8">Sistema de operaciones</p>
            <h1 className="font-display mt-3 text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-6xl">
              JARVIS
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-6 text-mute">
              El núcleo que vigila el día del equipo: tardanzas, reuniones, chats y las reglas que tú le dejas escritas.
            </p>
          </motion.div>

          <motion.div
            data-testid="login-card"
            className="w-full max-w-[400px] rounded-[12px] border border-line bg-surface/80 p-6 backdrop-blur-md"
            initial={reduced ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: reduced ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="label-kicker mb-3">Acceso</div>
            <div className="relative mb-5 grid grid-cols-2 rounded-[6px] border border-line bg-[#0f1117] p-1">
              {(['jefe', 'empleado'] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => pickRole(id)}
                  className={`relative z-10 rounded-[4px] py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition ${
                    role === id ? 'text-[#0f1117]' : 'text-mute hover:text-ink'
                  }`}
                >
                  {role === id && (
                    <motion.span
                      layoutId="role-pill"
                      className={`absolute inset-0 rounded-[4px] ${id === 'jefe' ? 'bg-blue' : 'bg-amber'}`}
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{id}</span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.p
                key={role}
                className="mb-4 text-sm text-mute"
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
              >
                {role === 'jefe'
                  ? 'Entras como Camila Restrepo, dirección de Orión.'
                  : 'Entras como Andrés Molina, ejecutivo de cuentas.'}
              </motion.p>
            </AnimatePresence>

            <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
              <label className="block">
                <span className="label-kicker mb-1.5 block">Correo</span>
                <input
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-[6px] border border-line bg-[#0f1117] px-3.5 py-2.5 font-mono text-sm text-ink outline-none focus:border-blue/60"
                  required
                />
              </label>
              <label className="block">
                <span className="label-kicker mb-1.5 block">Contraseña</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-[6px] border border-line bg-[#0f1117] px-3.5 py-2.5 font-mono text-sm text-ink outline-none focus:border-blue/60"
                  required
                />
              </label>
              <p className="font-mono text-[10px] leading-4 text-mute">
                En el demo sirve cualquier contraseña. jefe@demo.com o empleado@demo.com.
              </p>
              {error ? (
                <p className="rounded-[6px] bg-bad/10 px-3 py-2 text-xs text-bad" role="alert">
                  {error}
                </p>
              ) : null}
              <Button type="submit" className="h-11 w-full" disabled={loading}>
                Entrar
                <ArrowRight className="size-4" />
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="h-10 w-full font-mono text-[11px] uppercase tracking-[0.12em]"
                disabled={loading}
                onClick={() => void enterAsSelected()}
              >
                Entrar como {role}
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
    </Ambient>
  )
}
