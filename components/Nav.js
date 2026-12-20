'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '@/lib/client';
import ThemeToggle from '@/components/ThemeToggle';

function TabIcon({ name }) {
  if (name === 'closet') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 6.5a2 2 0 1 0-2-2" />
        <path d="M12 6.5v2L3.8 14.4A1.5 1.5 0 0 0 4.7 17h14.6a1.5 1.5 0 0 0 .9-2.6L12 8.5" />
      </svg>
    );
  }
  if (name === 'add') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v8M8 12h8" />
      </svg>
    );
  }
  if (name === 'stylist') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7L12 3z" />
        <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 19.5c.8-3.4 3.4-5.5 6.5-5.5s5.7 2.1 6.5 5.5" />
      <path d="M16.5 6.5a2.8 2.8 0 0 1 0 5.3M21.5 19.5c-.5-2.4-2-4.2-4.2-4.9" />
    </svg>
  );
}

export default function Nav() {
  const path = usePathname();
  const r = useRouter();
  const [me, setMe] = useState(null);
  useEffect(() => { api('/api/profile').then((d) => setMe(d.member)).catch(() => {}); }, []);

  const links = [
    { href: '/closet', label: 'Closet', short: 'Closet', icon: 'closet' },
    { href: '/add', label: 'Add clothes', short: 'Add', icon: 'add' },
    { href: '/stylist', label: 'Stylist', short: 'Stylist', icon: 'stylist' },
  ];
  if (me?.role === 'parent') links.push({ href: '/family', label: 'Family', short: 'Family', icon: 'family' });

  async function switchProfile() { await api('/api/profile', { method: 'DELETE' }); r.push('/profiles'); }
  async function logout() { await api('/api/auth/logout', { method: 'POST' }); r.push('/login'); }

  return (
    <>
      <header className="top">
        <div className="topbar">
          <Link href="/closet" className="brand brand-link">Family Closet</Link>
          <span className="who">
            {me && (
              <>
                <button type="button" className="profile-pill" onClick={switchProfile} aria-label={`${me.name}: switch profile`} title={`${me.name}: switch profile`}>
                  <span className="avatar xs" aria-hidden="true">{me.name[0]?.toUpperCase()}</span>
                  <span className="pill-label">{me.name}</span>
                </button>
                <button type="button" className="icon-btn" onClick={logout} aria-label="Log out" title="Log out">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <path d="M16 17l5-5-5-5M21 12H9" />
                  </svg>
                  <span className="desktop-only">Log out</span>
                </button>
              </>
            )}
            <ThemeToggle />
          </span>
        </div>
        <nav className="tabs tabs-desktop" aria-label="Primary">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={path === l.href ? 'on' : ''} aria-current={path === l.href ? 'page' : undefined}>
              <TabIcon name={l.icon} />
              <span>{l.label}</span>
            </Link>
          ))}
        </nav>
      </header>

      <nav className="bottom-nav" aria-label="Primary">
        {links.map((l) => {
          const active = path === l.href;
          return (
            <Link key={l.href} href={l.href} className={active ? 'on' : ''} aria-current={active ? 'page' : undefined}>
              <span className="bn-icon"><TabIcon name={l.icon} /></span>
              <span className="bn-label">{l.short}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
