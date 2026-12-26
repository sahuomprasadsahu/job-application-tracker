import { useState } from 'react';
import { authenticate } from '../services/api.js';

export default function AuthPage({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      onLogin(await authenticate(mode, form));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <h1>Job Application Tracker</h1>
      <form onSubmit={submit} className="card">
        <h2>{mode === 'login' ? 'Log in' : 'Create account'}</h2>
        <label>Email<input type="email" name="email" value={form.email} onChange={change} required /></label>
        <label>Password<input type="password" name="password" minLength={8} value={form.password} onChange={change} required /></label>
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Register'}</button>
        <button type="button" className="link" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
          {mode === 'login' ? 'New user? Create an account' : 'Already registered? Log in'}
        </button>
      </form>
    </main>
  );
}
