'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Nav from '@/components/Nav';
import { api } from '@/lib/client';
import { cutout } from '@/lib/image';

let seq = 0;
const STATUS = { queued: 'Waiting', cutting: 'Removing the background…', analyzing: 'Sorting into a closet…', ready: 'Ready', error: 'Failed' };

export default function Add() {
  const r = useRouter();
  const [d, setD] = useState(null);
  const [items, setItems] = useState([]);
  const [owner, setOwner] = useState('');
  const [phase, setPhase] = useState('pick');
  const [err, setErr] = useState('');
  const [adding, setAdding] = useState(false);
  const [np, setNp] = useState({ name: '', role: 'child', pin: '' });
  const itemsRef = useRef([]);
  itemsRef.current = items;

  const loadMeta = () => api('/api/closet?light=1').then((x) => { setD(x); if (x.me.role === 'child') setOwner(x.me.id); }).catch((e) => setErr(e.message));
  useEffect(() => { loadMeta(); }, []);

  const patch = (key, p) => setItems((a) => a.map((x) => (x.key === key ? { ...x, ...p } : x)));

  function onFiles(e) {
    const files = [...e.target.files];
    e.target.value = '';
    setItems((a) => [...a, ...files.map((file) => ({ key: ++seq, file, preview: URL.createObjectURL(file), status: 'queued', owner }))]);
  }

  async function addPerson(e) {
    e.preventDefault(); setErr('');
    try {
      const { member } = await api('/api/members', { method: 'POST', body: np });
      await loadMeta(); setOwner(member.id); setAdding(false); setNp({ name: '', role: 'child', pin: '' });
    } catch (x) { setErr(x.message); }
  }

  async function run() {
    setPhase('working'); setErr('');
    for (const it of itemsRef.current.filter((x) => x.status === 'queued')) {
      try {
        patch(it.key, { status: 'cutting' });
        const { blob, cleaned } = await cutout(it.file);
        patch(it.key, { status: 'analyzing' });
        const fd = new FormData();
        fd.append('file', blob, 'item.png');
        const { url, analysis: a } = await api('/api/prepare', { method: 'POST', body: fd });
        patch(it.key, {
          status: 'ready', url, cleaned,
          name: a?.name || 'Clothing item', type: a?.type || 'other', colors: a?.colors || [], pattern: a?.pattern || 'solid',
          formality: a?.formality || 3, closetName: a?.closet || '',
        });
      } catch (x) { patch(it.key, { status: 'error', error: x.message }); }
    }
    setPhase('review');
  }

  async function saveAll() {
    setErr('');
    const ready = items.filter((x) => x.status === 'ready');
    if (ready.some((x) => !x.owner)) return setErr('Choose who each item is for.');
    try {
      await api('/api/items', { method: 'POST', body: { items: ready.map((x) => ({ url: x.url, name: x.name, type: x.type, colors: x.colors, pattern: x.pattern, formality: x.formality, closetName: x.closetName, memberId: x.owner })) } });
      r.push('/closet');
    } catch (x) { setErr(x.message); }
  }

  const parent = d?.me.role === 'parent';
  const closetNames = (it) => {
    const base = d.closets.map((c) => c.name);
    return it.closetName && !base.some((n) => n.toLowerCase() === it.closetName.toLowerCase()) ? [...base, it.closetName] : base;
  };

  return (
    <>
      <Nav />
      <main className={`wrap ${phase === 'review' ? 'has-sticky' : ''}`}>
        {err && <p className="err" role="alert">{err}</p>}
        {!d ? <p className="muted">Loading…</p> : phase === 'pick' && (
          <>
            <h1 className="h1">Add clothes</h1>
            <p className="muted">Lay each piece flat or hang it on a hanger against a plain wall. Pick many photos at once.</p>

            <h2 className="h2">Who is this for?</h2>
            <div className="chips">
              {d.members.map((m) => (
                <button key={m.id} className={`chip ${owner === m.id ? 'on' : ''}`} onClick={() => setOwner(m.id)} disabled={!parent}>{m.name}</button>
              ))}
              {parent && <button className="chip dashed" onClick={() => setAdding(!adding)}>Add a person</button>}
            </div>
            {adding && (
              <form className="card stack" onSubmit={addPerson}>
                <label className="field">Name<input value={np.name} onChange={(e) => setNp({ ...np, name: e.target.value })} required /></label>
                <div className="chips">
                  {['child', 'parent'].map((role) => (
                    <button type="button" key={role} className={`chip ${np.role === role ? 'on' : ''}`} onClick={() => setNp({ ...np, role })}>{role === 'child' ? 'Child' : 'Parent'}</button>
                  ))}
                </div>
                {np.role === 'parent' && <label className="field">PIN, 4 to 6 digits<input type="password" inputMode="numeric" value={np.pin} onChange={(e) => setNp({ ...np, pin: e.target.value })} /></label>}
                <button className="btn">Add person</button>
              </form>
            )}
            <p className="muted small">You can change the owner of any single item before saving.</p>

            <div className="pick-actions">
              <label className="btn">Choose photos<input type="file" accept="image/*" multiple hidden onChange={onFiles} /></label>
              <label className="btn ghost">Take a photo<input type="file" accept="image/*" capture="environment" hidden onChange={onFiles} /></label>
            </div>
            {items.length > 0 && (
              <>
                <div className="thumbs">{items.map((x) => <img key={x.key} src={x.preview} alt="" />)}</div>
                <button className="btn full-mobile" onClick={run}>Clean up {items.length} {items.length === 1 ? 'photo' : 'photos'}</button>
              </>
            )}
          </>
        )}

        {d && phase === 'working' && (
          <>
            <h1 className="h1">Cleaning up your photos</h1>
            <p className="muted">The first photo takes longest while the cleanup model loads. Keep this page open.</p>
            <ul className="progress">
              {items.map((x) => (
                <li key={x.key}><img src={x.preview} alt="" /><span>{STATUS[x.status]}</span></li>
              ))}
            </ul>
          </>
        )}

        {d && phase === 'review' && (
          <>
            <h1 className="h1">Check before saving</h1>
            <p className="muted">Fix any name, closet or owner that looks off.</p>
            <div className="review">
              {items.map((x) => x.status === 'error' ? (
                <div key={x.key} className="card"><img className="mini" src={x.preview} alt="" /><p className="err">{x.error}</p>
                  <button className="btn ghost small" onClick={() => setItems((a) => a.filter((y) => y.key !== x.key))}>Discard</button></div>
              ) : (
                <div key={x.key} className="card rv">
                  <div className="pic"><img src={x.url} alt={x.name} /></div>
                  <div className="stack">
                    {!x.cleaned && <p className="muted small">Background could not be removed for this photo.</p>}
                    <label className="field">Name<input value={x.name} onChange={(e) => patch(x.key, { name: e.target.value })} /></label>
                    <label className="field">Closet
                      <select value={x.closetName} onChange={(e) => patch(x.key, { closetName: e.target.value })}>
                        {!x.closetName && <option value="">Choose a closet</option>}
                        {closetNames(x).map((n) => <option key={n}>{n}</option>)}
                      </select>
                    </label>
                    {parent && (
                      <label className="field">For
                        <select value={x.owner} onChange={(e) => patch(x.key, { owner: e.target.value })}>
                          <option value="" disabled>Choose who</option>
                          {d.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                      </label>
                    )}
                    <button className="linkbtn" onClick={() => setItems((a) => a.filter((y) => y.key !== x.key))}>Discard</button>
                  </div>
                </div>
              ))}
            </div>
            <button className="btn sticky" onClick={saveAll} disabled={!items.some((x) => x.status === 'ready')}>Save {items.filter((x) => x.status === 'ready').length} to the closet</button>
          </>
        )}
      </main>
    </>
  );
}
