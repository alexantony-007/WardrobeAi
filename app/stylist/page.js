'use client';
import { useEffect, useState } from 'react';
import Nav from '@/components/Nav';
import { api } from '@/lib/client';

const EVENTS = ['Office day', 'Wedding', 'Dinner out', 'Casual weekend', 'Birthday party', 'School event', 'Festival'];
const ORDER = ['outerwear', 'dress', 'traditional', 'top', 'nightwear', 'bottom', 'footwear', 'accessory', 'other'];

export default function Stylist() {
  const [d, setD] = useState(null);
  const [who, setWho] = useState('');
  const [event, setEvent] = useState('');
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { api('/api/closet?light=1').then((x) => { setD(x); setWho(x.me.id); }).catch((e) => setErr(e.message)); }, []);

  async function ask(e) {
    e.preventDefault(); setBusy(true); setErr(''); setRes(null);
    try { setRes(await api('/api/stylist', { method: 'POST', body: { event, memberId: who } })); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  }
  const byId = (id) => res.items.find((i) => i.id === id);

  return (
    <>
      <Nav />
      <main className="wrap">
        <h1 className="h1">What are you dressing for?</h1>
        {d && d.me.role === 'parent' && d.members.length > 1 && (
          <div className="chips scroll">
            {d.members.map((m) => <button key={m.id} className={`chip ${who === m.id ? 'on' : ''}`} onClick={() => setWho(m.id)}>{m.name}</button>)}
          </div>
        )}
        <form className="stack" onSubmit={ask}>
          <label className="field">Occasion<input value={event} onChange={(e) => setEvent(e.target.value)} placeholder="Dinner with friends, warm evening" required /></label>
          <div className="chips">{EVENTS.map((x) => <button type="button" key={x} className="chip small" onClick={() => setEvent(x)}>{x}</button>)}</div>
          <button className="btn full-mobile" disabled={busy || !d}>{busy ? 'Choosing outfits…' : 'Suggest outfits'}</button>
        </form>
        {err && <p className="err" role="alert">{err}</p>}
        {res?.note && <p className="muted">{res.note}</p>}
        {res?.outfits.map((o, n) => (
          <article key={n} className="card outfit">
            <h2 className="h2">{o.title}</h2>
            <div className="look">
              {o.itemIds.map(byId).filter(Boolean).sort((a, b) => ORDER.indexOf(a.type) - ORDER.indexOf(b.type)).map((i) => (
                <figure key={i.id}><span className="pic"><img src={i.image_url} alt={i.name} /></span><figcaption>{i.name}</figcaption></figure>
              ))}
            </div>
            <p>{o.why}</p>
          </article>
        ))}
      </main>
    </>
  );
}
