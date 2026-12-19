'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '@/lib/client';
import ThemeToggle from '@/components/ThemeToggle';

export default function Nav() {
  const path = usePathname();
  const r = useRouter();
  const [me, setMe] = useState(null);
  useEffect(() => { api('/api/profile').then((d) => setMe(d.member)).catch(() => {}); }, []);

  const links = [['/closet', 'Closet'], ['/add', 'Add clothes'], ['/stylist', 'Stylist']];
  if (me?.role === 'parent') links.push(['/family', 'Family']);

  async function switchProfile() { await api('/api/profile', { method: 'DELETE' }); r.push('/profiles'); }
  async function logout() { await api('/api/auth/logout', { method: 'POST' }); r.push('/login'); }

  return (
    <header className="top">
      <div className="topbar">
        <span className="brand">Family Closet</span>
        <span className="who">
          {me && (
            <>
              <button className="linkbtn" onClick={switchProfile}>{me.name}: switch</button>
              <button className="linkbtn" onClick={logout}>Log out</button>
            </>
          )}
          <ThemeToggle />
        </span>
      </div>
      <nav className="tabs">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className={path === href ? 'on' : ''}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
