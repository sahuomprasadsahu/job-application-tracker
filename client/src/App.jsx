// Decides what to show: login page, or the logged-in user's dashboard.
import { useState, useEffect } from 'react';
import AuthPage from './pages/AuthPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import { getSession, saveSession, clearSession } from './services/api.js';

export default function App() {
  const [session, setSession] = useState(getSession);

  const login = (data) => { saveSession(data); setSession(getSession()); };
  const logout = () => { clearSession(); setSession(null); };

  // api.js fires this event when the server says the token is no longer valid.
  useEffect(() => {
    window.addEventListener('logout', logout);
    return () => window.removeEventListener('logout', logout);
  }, []);

  return session
    ? <DashboardPage key={session.email} email={session.email} onLogout={logout} />
    : <AuthPage onLogin={login} />;
}
