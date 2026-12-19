import bcrypt from 'bcryptjs';
import { sql, ensureSchema } from '@/lib/db';
import { setSession } from '@/lib/auth';
import { ok, fail } from '@/lib/http';
import { DEFAULT_CLOSETS } from '@/lib/constants';

export async function POST(req) {
  const { familyName, email, password } = await req.json();
  const e = String(email || '').trim().toLowerCase();
  if (!String(familyName || '').trim() || !/^\S+@\S+\.\S+$/.test(e) || String(password || '').length < 8) {
    return fail('Enter a family name, a valid email and a password of at least 8 characters.');
  }
  await ensureSchema();
  const existing = await sql`select id from families where email = ${e}`;
  if (existing.length) return fail('An account with this email already exists. Log in instead.', 409);
  const hash = await bcrypt.hash(password, 10);
  const [f] = await sql`insert into families (name, email, password_hash) values (${familyName.trim()}, ${e}, ${hash}) returning id`;
  for (const n of DEFAULT_CLOSETS) await sql`insert into closets (family_id, name) values (${f.id}, ${n})`;
  await setSession(f.id);
  return ok({ ok: true });
}
