import bcrypt from 'bcryptjs';
import { sql, ensureSchema } from '@/lib/db';
import { getSession, requireProfile, setProfile } from '@/lib/auth';
import { ok, fail, noSession, noProfile } from '@/lib/http';

export async function GET() {
  const s = await getSession();
  if (!s) return noSession();
  await ensureSchema();
  const rows = await sql`select id, name, role, (pin_hash is not null) as has_pin from members where family_id = ${s.familyId} order by created_at`;
  return ok({ members: rows });
}

export async function POST(req) {
  const s = await getSession();
  if (!s) return noSession();
  await ensureSchema();
  const { name, role, pin } = await req.json();
  const n = String(name || '').trim().slice(0, 40);
  if (!n) return fail('Enter a name.');
  if (!['parent', 'child'].includes(role)) return fail('Choose parent or child.');
  if (role === 'parent' && !/^\d{4,6}$/.test(String(pin || ''))) return fail('A parent needs a PIN of 4 to 6 digits.');

  const [{ count }] = await sql`select count(*)::int as count from members where family_id = ${s.familyId}`;
  const first = count === 0;
  if (first && role !== 'parent') return fail('The first person added must be a parent.');
  if (!first) {
    const p = await requireProfile();
    if (!p) return noProfile();
    if (p.role !== 'parent') return fail('Only parents can add people.', 403);
  }
  const hash = role === 'parent' ? await bcrypt.hash(String(pin), 10) : null;
  const [m] = await sql`insert into members (family_id, name, role, pin_hash) values (${s.familyId}, ${n}, ${role}, ${hash}) returning id, family_id, name, role`;
  if (first) await setProfile(m);
  return ok({ member: { id: m.id, name: m.name, role: m.role } });
}
