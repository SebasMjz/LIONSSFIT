import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import adminLogoUrl from '../../img/wordmark.png';
import studioPhoto from '../../img/Screenshot 2026-12-17 211928.png';
import { DEMO_CREDENTIALS } from '../../state/auth';
import { btnPrimary, fieldCls, labelCls } from './ui';

const FEATURES = [
  'Productos: alta, edición, precios y fotos',
  'Drops: crear, renombrar y archivar colecciones',
  'Inventario y movimientos de stock',
  'Pedidos, ventas y reportes',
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
     <div className="grid min-h-screen bg-[#edece7] lg:grid-cols-[1.05fr_0.95fr]">
      {/* panel de marca */}
       <div className="relative hidden flex-col justify-between overflow-hidden bg-[#20282c] p-10 text-white lg:flex xl:p-14">
         <img src={studioPhoto} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-center opacity-35" />
         <div className="absolute inset-0 bg-gradient-to-t from-[#20282c] via-[#20282c]/80 to-[#20282c]/50" />

        <div className="relative">
          <img src={adminLogoUrl} alt="LIONSSFIT" className="w-56" />
        </div>

        <div className="relative">
          <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-[#d6b699]">LIONSSFIT / Panel de control</p>
          <h1 className="mt-4 font-display text-6xl leading-[0.86] tracking-[-0.05em] text-white">
            TU MARCA.<br /><span className="text-white/65">TU ESPACIO.</span>
          </h1>
          <ul className="mt-8 space-y-3">
            {FEATURES.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-white/75">
                 <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#c5a184]" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs uppercase tracking-[0.2em] text-white/65">
          Gestión de colecciones · Demo
        </p>
      </div>

      {/* formulario */}
      <div className="flex items-center justify-center bg-[#edece7] px-4 py-8 sm:px-6 sm:py-14">
        <div className={`w-full max-w-md border border-[#dedbd5] bg-[#f9f8f5] p-6 shadow-[0_24px_70px_-50px_rgba(22,33,40,0.5)] sm:p-10 ${shake ? 'lz-shake' : ''}`}>
          <img src={adminLogoUrl} alt="LIONSSFIT" className="w-40 invert lg:hidden" />
          <a href="/" className="mt-6 inline-flex min-h-10 items-center gap-2 border-b border-[#20364a]/40 text-[11px] font-bold uppercase tracking-[0.14em] text-[#20364a] transition hover:border-[#20364a] lg:mt-0">
            <ArrowLeft className="h-4 w-4" /> Volver a la tienda
          </a>

          <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.3em] text-[#496780]">LIONSSFIT / Administración</p>
          <h2 className="mt-3 font-display text-4xl leading-none tracking-[-0.04em] text-[#20282c]">ENTRAR AL PANEL</h2>
          <p className="mt-3 text-sm text-[#626967]">Gestioná las prendas, los pedidos y los drops.</p>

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
                   placeholder="admin@lionssfit.com"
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
               Usar credenciales de demo
            </button>
          </form>

          <div className="mt-8 border border-[#d6d6cf] bg-[#eeede8] p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/50">Demo</p>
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
