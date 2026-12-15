import { useEffect, useState } from 'react';
import { navigate } from '../../lib/router';
import { endSession, readSession, startSession, type AdminSession } from '../../state/auth';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';

/**
 * Guarda del panel: sin sesión te manda al login (/admin), con sesión te manda
 * al dashboard (/panel). Todo vive en localStorage (demo, sin backend).
 */
export default function AdminApp({ route }: { route: string }) {
  const [session, setSession] = useState<AdminSession | null>(() => readSession());

  useEffect(() => {
    if (!session && route === '/panel') navigate('/admin');
    if (session && route === '/admin') navigate('/panel');
  }, [session, route]);

  if (!session) {
    return <AdminLogin onLogin={(email) => setSession(startSession(email))} />;
  }

  return (
    <AdminDashboard
      session={session}
      onLogout={() => {
        endSession();
        setSession(null);
        navigate('/admin');
      }}
    />
  );
}
