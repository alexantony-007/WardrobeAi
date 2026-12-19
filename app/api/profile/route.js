import bcrypt from 'bcryptjs';
import { sql } from '@/lib/db';
import { getSession, requireProfile, setProfile, clearProfile } from '@/lib/auth';
import { ok, fail, noSession, noProfile } from '@/lib/http';

export async function GET() {
  const p = await requireProfile();
  if (!p) return (await getSession()) ? noProfile() : noSession();
  const [m] = await sql`select id, name, role from members where id = ${p.memberId} and family_id = ${p.familyId}`;
  if (!m) return noProfile();
  return ok({ member: m });
}

// Unlock a profile. Parents must give their PIN; children just tap.
export async function POST(req) {
  const s = await getSession();
  if (!s) return noSession();
  const { memberId, pin } = await req.json();
  const [m] = await sql`select id, family_id, name, role, pin_hash from members where id = ${memberId} and family_id = ${s.familyId}`;
  if (!m) return fail('That person was not found.', 404);
  if (m.role === 'parent' && !(await bcrypt.compare(String(pin || ''), m.pin_hash || ''))) return fail('That PIN is not right.', 401);
  await setProfile(m);
  return ok({ member: { id: m.id, name: m.name, role: m.role } });
}

export async function DELETE() { clearProfile(); return ok({ ok: true }); }
