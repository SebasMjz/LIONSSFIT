import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
import adminLogoUrl from '../../img/logonegativo.png';
import { DEMO_CREDENTIALS } from '../../state/auth';
import { btnPrimary, fieldCls, labelCls } from './ui';

const FEATURES = [
  'Productos: alta, edición, precios y fotos',
  'Drops: crear, renombrar y archivar colecciones',
  'Cajas sorpresa: precio, valor y beneficios',
  'Tarjetas de puntos: monto, puntos y bonus',
];

interface AdminLoginProps {
  onLogin: (email: string) => void;
}

/**
 * Login del panel — DEMO.
 * No valida contra ningún servidor: solo pide que los campos no estén vacíos
 * y guarda la sesión en localStorage.
 */
export default function AdminLogin({ onLogin }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(false);

  const fail = (message: string) => {
    setError(message);
    setShake(true);
    window.setTimeout(() => setShake(false), 480);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (!email.trim() || !password) return fail('Completá el correo y la contraseña.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return fail('Ese correo no parece un correo válido.');
    setError('');
    setBusy(true);
    // simula la latencia de un request al servidor
    window.setTimeout(() => onLogin(email.trim()), 520);
  };

  const fillDemo = () => {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setError('');
  };

  return (
    <div className="grid min-h-screen bg-[#F4F5F7] lg:grid-cols-2">
      {/* panel de marca */}
      <div className="lz-noise relative hidden flex-col justify-between overflow-hidden border-r border-black/10 bg-white p-10 lg:flex">
        <div className="absolute -right-24 top-1/4 h-72 w-72 rounded-full border-[28px] border-brand-volt/50" />
        <div className="absolute -left-16 bottom-10 h-56 w-56 rounded-full border-[22px] border-brand-electric/30" />

        <div className="relative">
          <img src={adminLogoUrl} alt="LEOZMA" className="h-16 w-16 object-cover" />
        </div>

        <div className="relative">
          <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-black/50">Panel de control</p>
          <h1 className="mt-4 font-display text-6xl leading-[0.86] tracking-[-0.05em] text-black">
            MANEJÁ<br />TU TIENDA<span className="text-black/25">.</span>
          </h1>
          <ul className="mt-8 space-y-3">
            {FEATURES.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-black/60">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-brand-volt" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-black/40">
          Demo para cliente · los cambios se guardan en este navegador
        </p>
      </div>

      {/* formulario */}
      <div className="flex items-center justify-center bg-white px-6 py-14">
        <div className={`w-full max-w-sm ${shake ? 'lz-shake' : ''}`}>
          <img src={adminLogoUrl} alt="LEOZMA" className="h-12 w-12 object-cover lg:hidden" />

          <p className="mt-8 text-[11px] font-bold uppercase tracking-[0.3em] text-black/40">Acceso restringido</p>
          <h2 className="mt-3 font-display text-4xl leading-none tracking-[-0.04em] text-black">ENTRAR AL PANEL</h2>

          <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
            <label className="block">
              <span className={labelCls}>Correo</span>
              <span className="relative block">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/35" />
                <input
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@leozma.com"
                  className={`${fieldCls} pl-10`}
                />
              </span>
            </label>

            <label className="block">
              <span className={labelCls}>Contraseña</span>
              <span className="relative block">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/35" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  className={`${fieldCls} pl-10 pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-black/35 transition hover:text-black"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>

            {error && (
              <p className="border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-500">{error}</p>
            )}

            <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
              {busy ? 'Verificando…' : 'Ingresar'}
              {!busy && <ArrowRight className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={fillDemo}
              className="flex w-full items-center justify-center gap-2 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-black/45 transition hover:text-black"
            >
              <Sparkles className="h-3.5 w-3.5" /> Usar credenciales de demo
            </button>
          </form>

          <div className="mt-8 border border-dashed border-black/20 bg-[#F4F5F7] p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">Demo sin backend</p>
            <p className="mt-2 text-xs leading-relaxed text-black/55">
              No hay autenticación real: cualquier correo y contraseña funcionan. Sugeridos:{' '}
              <span className="text-black">{DEMO_CREDENTIALS.email}</span> /{' '}
              <span className="text-black">{DEMO_CREDENTIALS.password}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
