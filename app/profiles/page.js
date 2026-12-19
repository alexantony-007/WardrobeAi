'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/client';
import ThemeToggle from '@/components/ThemeToggle';

export default function Profiles() {
  const r = useRouter();
  const [members, setMembers] = useState(null);
  const [picking, setPicking] = useState(null);
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [first, setFirst] = useState({ name: '', pin: '' });

  useEffect(() => { api('/api/members').then((d) => setMembers(d.members)).catch(() => {}); }, []);

  async function choose(m, withPin) {
    setErr('');
    try { await api('/api/profile', { method: 'POST', body: { memberId: m.id, pin: withPin } }); r.push('/closet'); }
    catch (x) { setErr(x.message); setPin(''); }
  }
  async function createFirst(e) {
    e.preventDefault(); setErr('');
    try { await api('/api/members', { method: 'POST', body: { name: first.name, role: 'parent', pin: first.pin } }); r.push('/closet'); }
    catch (x) { setErr(x.message); }
  }
  async function logout() { await api('/api/auth/logout', { method: 'POST' }); r.push('/login'); }

  if (!members) return <main className="wrap narrow"><p className="muted">Loading…</p></main>;

  if (members.length === 0) {
    return (
      <main className="wrap narrow">
        <div className="page-top">
          <span className="brand">Family Closet</span>
          <ThemeToggle />
        </div>
        <div className="rail" aria-hidden />
        <h1 className="h1">Start with a parent.</h1>
        <p className="muted">Parents can see every closet. Their PIN keeps children out of the parents’ clothes. You can add everyone else next.</p>
        <form onSubmit={createFirst} className="stack">
          <label className="field">Your name<input value={first.name} onChange={(e) => setFirst({ ...first, name: e.target.value })} required /></label>
          <label className="field">PIN, 4 to 6 digits<input inputMode="numeric" pattern="\d{4,6}" type="password" value={first.pin} onChange={(e) => setFirst({ ...first, pin: e.target.value })} required /></label>
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn">Continue</button>
        </form>
      </main>
    );
  }

  return (
    <main className="wrap narrow">
      <div className="page-top">
        <span className="brand">Family Closet</span>
        <ThemeToggle />
      </div>
      <div className="rail" aria-hidden />
      <h1 className="h1">Who’s using the closet?</h1>
      <div className="people">
        {members.map((m) => (
          <button key={m.id} className="person" onClick={() => (m.has_pin ? (setPicking(m), setPin(''), setErr('')) : choose(m))}>
            <span className="avatar">{m.name[0]?.toUpperCase()}</span>
            <span>{m.name}</span>
            <small className="muted">{m.role === 'parent' ? 'Parent' : 'Child'}</small>
          </button>
        ))}
      </div>
      {picking && (
        <form className="card stack" onSubmit={(e) => { e.preventDefault(); choose(picking, pin); }}>
          <label className="field">PIN for {picking.name}<input autoFocus inputMode="numeric" type="password" value={pin} onChange={(e) => setPin(e.target.value)} /></label>
          {err && <p className="err" role="alert">{err}</p>}
          <div className="row"><button className="btn">Open closet</button><button type="button" className="btn ghost" onClick={() => setPicking(null)}>Cancel</button></div>
        </form>
      )}
      {!picking && err && <p className="err" role="alert">{err}</p>}
      <button className="linkbtn" onClick={logout}>Log out of this family</button>
    </main>
  );
}
