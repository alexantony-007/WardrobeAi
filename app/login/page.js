'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/client';
import ThemeToggle from '@/components/ThemeToggle';
import InstallPrompt from '@/components/InstallPrompt';

export default function Login() {
  const r = useRouter();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ familyName: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    try { await api(`/api/auth/${mode}`, { method: 'POST', body: f }); r.push('/profiles'); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  }

  return (
    <main className="wrap narrow">
      <div className="page-top">
        <span className="brand">Family Closet</span>
        <ThemeToggle />
      </div>
      <div className="rail" aria-hidden />
      <h1 className="h1">Every outfit your family owns, on one screen.</h1>
      <p className="muted">Photograph clothes once. The closet cleans up the photos, sorts them, and suggests what to wear.</p>
      <div className="seg" role="tablist">
        <button className={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')} type="button">Log in</button>
        <button className={mode === 'signup' ? 'on' : ''} onClick={() => setMode('signup')} type="button">Create family closet</button>
      </div>
      <form onSubmit={submit} className="stack">
        {mode === 'signup' && (
          <label className="field">Family name<input value={f.familyName} onChange={set('familyName')} placeholder="The Thomas family" required /></label>
        )}
        <label className="field">Email<input type="email" value={f.email} onChange={set('email')} autoComplete="email" required /></label>
        <label className="field">Password<input type="password" value={f.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={8} required /></label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? 'One moment…' : mode === 'login' ? 'Log in' : 'Create closet'}</button>
      </form>
      <div style={{ marginTop: 24 }}>
        <InstallPrompt />
      </div>
    </main>
  );
}
