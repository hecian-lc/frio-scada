import { useState, useRef, useEffect } from 'react'
import { useAuthStore } from '../store/auth'
import { useBrandingStore } from '../store/branding'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Button } from '../components/ui/button'
import { FirmaIngreso } from '../components/FirmaHecian'
import { Lock, User, Eye, EyeOff, Loader2 } from 'lucide-react'

export default function Login() {
  const login = useAuthStore(s => s.login)
  const logoUrl = useBrandingStore(s => s.logoUrl)
  const brandFooter = useBrandingStore(s => s.footer)
  const brandName = useBrandingStore(s => s.name)
  const subtitulo = useBrandingStore(s => s.subtitle)
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)
  const [loading, setLoading] = useState(false)
  const userRef = useRef<HTMLInputElement>(null)

  useEffect(() => { userRef.current?.focus() }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')
    const res = await login(user, pass)
    setLoading(false)
    if (!res.ok) {
      setError(res.error || 'No se pudo iniciar sesión')
      setShake(true)
      setPass('')
      setTimeout(() => setShake(false), 500)
    }
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 gap-6 bg-suelo text-texto">
      <div className={`w-full max-w-[400px] rounded-lg bg-panel p-8 shadow-tarjeta ${shake ? 'animate-shake' : ''}`}>
        <div className="flex flex-col items-center gap-2 mb-6 text-center">
          <img src={logoUrl} alt="" className="h-[80px] w-auto max-w-[320px] object-contain" />
          <h1 className="font-titulo text-2xl font-semibold">{brandName}</h1>
          {subtitulo && <p className="text-base text-texto-2">{subtitulo}</p>}
        </div>

          {import.meta.env.VITE_DEMO === '1' && (
            <p className="hlc-aviso hlc-aviso--destacado mb-4">Demo con datos simulados: entrá con cualquier usuario y contraseña.</p>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="username" className="text-sm">Usuario</Label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="username"
                  ref={userRef}
                  value={user}
                  onChange={e => { setUser(e.target.value); setError('') }}
                  autoComplete="username"
                  className="h-11 text-base pl-10" aria-invalid={!!error} aria-describedby={error ? "login-error" : undefined}
                  placeholder="usuario"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm">Contraseña</Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  value={pass}
                  onChange={e => { setPass(e.target.value); setError('') }}
                  autoComplete="current-password"
                  className="h-11 text-base pl-10 pr-10" aria-invalid={!!error} aria-describedby={error ? "login-error" : undefined}
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShowPass(v => !v)} tabIndex={-1}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  title={showPass ? 'Ocultar' : 'Mostrar'}>
                  {showPass ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && (
              <p id="login-error" role="alert" className="hlc-error justify-center text-sm">{error}</p>
            )}

            <Button type="submit" size="tactil" className="w-full" disabled={!user || !pass || loading}>
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" />Entrando…</> : 'Entrar'}
            </Button>
          </form>
      </div>

        {brandFooter && <p className="text-xs text-texto-2">
          Powered by <strong>{brandFooter}</strong>
        </p>}
        <FirmaIngreso />
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.45s ease; }
      `}</style>
    </div>
  )
}
