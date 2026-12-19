import bcrypt from 'bcryptjs';
import { sql, ensureSchema } from '@/lib/db';
import { setSession, clearProfile } from '@/lib/auth';
import { ok, fail } from '@/lib/http';

export async function POST(req) {
  const { email, password } = await req.json();
  await ensureSchema();
  const e = String(email || '').trim().toLowerCase();
  const [f] = await sql`select id, password_hash from families where email = ${e}`;
  if (!f || !(await bcrypt.compare(String(password || ''), f.password_hash))) return fail('Email or password is not right.', 401);
  await setSession(f.id);
  clearProfile();
  return ok({ ok: true });
}
