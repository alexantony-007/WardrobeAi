'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Nav from '@/components/Nav';
import InstallPrompt from '@/components/InstallPrompt';
import { api, colorsOf } from '@/lib/client';

export default function Closet() {
  const [d, setD] = useState(null);
  const [closet, setCloset] = useState('all');
  const [who, setWho] = useState('all');
  const [edit, setEdit] = useState(null);
  const [err, setErr] = useState('');

  const load = () => api('/api/closet').then(setD).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  const shown = useMemo(() => {
    if (!d) return [];
    return d.items.filter((i) => (closet === 'all' || i.closet_id === closet) && (who === 'all' || i.member_id === who));
  }, [d, closet, who]);

  const nameOf = (id) => d.members.find((m) => m.id === id)?.name;

  async function save() {
    try {
      await api(`/api/items/${edit.id}`, { method: 'PATCH', body: { name: edit.name, closetId: edit.closet_id, memberId: edit.member_id } });
      setEdit(null); load();
    } catch (e) { setErr(e.message); }
  }
  async function remove() {
    if (!confirm(`Remove “${edit.name}” from the closet?`)) return;
    try { await api(`/api/items/${edit.id}`, { method: 'DELETE' }); setEdit(null); load(); } catch (e) { setErr(e.message); }
  }

  return (
    <>
      <Nav />
      <main className="wrap">
        <InstallPrompt />
        {err && <p className="err" role="alert">{err}</p>}
        {!d ? <p className="muted">Loading…</p> : (
          <>
            <div className="chips scroll" role="tablist" aria-label="Closets">
              <button className={`chip ${closet === 'all' ? 'on' : ''}`} onClick={() => setCloset('all')}>All</button>
              {d.closets.map((c) => (
                <button key={c.id} className={`chip ${closet === c.id ? 'on' : ''}`} onClick={() => setCloset(c.id)}>{c.name}</button>
              ))}
            </div>
            {d.me.role === 'parent' && d.members.length > 1 && (
              <div className="chips scroll sub" aria-label="Whose clothes">
                <button className={`chip small ${who === 'all' ? 'on' : ''}`} onClick={() => setWho('all')}>Everyone</button>
                {d.members.map((m) => (
                  <button key={m.id} className={`chip small ${who === m.id ? 'on' : ''}`} onClick={() => setWho(m.id)}>{m.name}</button>
                ))}
              </div>
            )}
            <div className="rail" aria-hidden />
            {shown.length === 0 ? (
              <div className="empty">
                <h2 className="h2">{d.items.length ? 'Nothing here yet.' : 'The closet is empty.'}</h2>
                <p className="muted">Photograph a few pieces and they will hang here.</p>
                <Link href="/add" className="btn">Add clothes</Link>
              </div>
            ) : (
              <div className="grid">
                {shown.map((i) => (
                  <button key={i.id} className="tile" onClick={() => setEdit({ ...i })}>
                    <span className="hook" aria-hidden />
                    <span className="pic"><img src={i.image_url} alt={i.name} loading="lazy" /></span>
                    <span className="nm">{i.name}</span>
                    <span className="meta">{d.me.role === 'parent' && d.members.length > 1 ? `${nameOf(i.member_id)} · ` : ''}{colorsOf(i.colors).join(', ')}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {edit && d && (
        <>
          <div className="scrim" onClick={() => setEdit(null)} />
          <section className="sheet" role="dialog" aria-label="Edit item">
            <div className="pic big"><img src={edit.image_url} alt={edit.name} /></div>
            <label className="field">Name<input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></label>
            <label className="field">Closet
              <select value={edit.closet_id || ''} onChange={(e) => setEdit({ ...edit, closet_id: e.target.value })}>
                <option value="" disabled>Choose a closet</option>
                {d.closets.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            {d.me.role === 'parent' && (
              <label className="field">Belongs to
                <select value={edit.member_id} onChange={(e) => setEdit({ ...edit, member_id: e.target.value })}>
                  {d.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </label>
            )}
            <div className="sheet-actions">
              <button className="btn primary-action" onClick={save}>Save changes</button>
              <button className="btn ghost" onClick={() => setEdit(null)}>Close</button>
              <button className="btn danger" onClick={remove}>Remove</button>
            </div>
          </section>
        </>
      )}
    </>
  );
}
