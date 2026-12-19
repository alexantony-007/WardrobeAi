import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const key = () => new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-only-secret-change-me');
const opts = (days) => ({ httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: days * 86400 });

async function sign(payload, days) {
  return new SignJWT(payload).setProtectedHeader({ alg: 'HS256' }).setExpirationTime(`${days}d`).sign(key());
}
async function read(name) {
  const t = cookies().get(name)?.value;
  if (!t) return null;
  try { return (await jwtVerify(t, key())).payload; } catch { return null; }
}

export async function setSession(familyId) { cookies().set('session', await sign({ familyId }, 30), opts(30)); }
export async function setProfile(m) { cookies().set('profile', await sign({ memberId: m.id, role: m.role, familyId: m.family_id }, 1), opts(1)); }
export const getSession = () => read('session');
export function clearProfile() { cookies().delete('profile'); }
export function clearAll() { cookies().delete('session'); cookies().delete('profile'); }

// Returns { familyId, memberId, role } only when a family is logged in AND a profile is unlocked for that family.
export async function requireProfile() {
  const s = await getSession();
  const p = await read('profile');
  if (!s || !p || p.familyId !== s.familyId) return null;
  return { familyId: s.familyId, memberId: p.memberId, role: p.role };
}
