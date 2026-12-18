/**
 * Sesión del panel administrativo — SOLO DEMO.
 *
 * No hay autenticación real ni backend: el "login" valida que los campos no
 * estén vacíos y guarda una sesión en localStorage. Cualquier persona con la
 * URL /admin puede entrar; se cambia cuando exista auth de verdad.
 */
export interface AdminSession {
  email: string;
  name: string;
  at: number;
}

const STORAGE_KEY = 'lionssfit:admin-session';

export function readSession(): AdminSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminSession;
    if (!parsed?.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function startSession(email: string): AdminSession {
  const session: AdminSession = {
    email,
    name: email.split('@')[0] || 'admin',
    at: Date.now(),
  };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignorar
  }
  return session;
}

export function endSession() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignorar
  }
}

/** Credenciales que muestra la demo en la pantalla de login. */
export const DEMO_CREDENTIALS = { email: 'admin@lionssfit.com', password: 'lionssfit2026' };
