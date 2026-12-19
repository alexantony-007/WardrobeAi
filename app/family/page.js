'use client';
import { useEffect, useState } from 'react';
import Nav from '@/components/Nav';
import { api } from '@/lib/client';

export default function Family() {
  const [members, setMembers] = useState([]);
  const [f, setF] = useState({ name: '', role: 'child', pin: '' });
  const [err, setErr] = useState('');
  const load = () => api('/api/closet?light=1').then((d) => setMembers(d.members)).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  async function add(e) {
    e.preventDefault(); setErr('');
    try { await api('/api/members', { method: 'POST', body: f }); setF({ name: '', role: 'child', pin: '' }); load(); }
    catch (x) { setErr(x.message); }
  }

  return (
    <>
      <Nav />
      <main className="wrap narrow">
        <h1 className="h1">Family</h1>
        <p className="muted">Parents see everyone’s clothes. Children see only their own.</p>
        <ul className="plain">
          {members.map((m) => <li key={m.id}><span className="avatar sm">{m.name[0]?.toUpperCase()}</span>{m.name}<small className="muted">{m.role === 'parent' ? 'Parent' : 'Child'}</small></li>)}
        </ul>
        <form className="card stack" onSubmit={add}>
          <h2 className="h2">Add a person</h2>
          <label className="field">Name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></label>
          <div className="chips">
            {['child', 'parent'].map((role) => <button type="button" key={role} className={`chip ${f.role === role ? 'on' : ''}`} onClick={() => setF({ ...f, role })}>{role === 'child' ? 'Child' : 'Parent'}</button>)}
          </div>
          {f.role === 'parent' && <label className="field">PIN, 4 to 6 digits<input type="password" inputMode="numeric" value={f.pin} onChange={(e) => setF({ ...f, pin: e.target.value })} /></label>}
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn">Add person</button>
        </form>
      </main>
    </>
  );
}
