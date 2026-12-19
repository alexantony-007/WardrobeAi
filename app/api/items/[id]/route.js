import { del } from '@vercel/blob';
import { sql } from '@/lib/db';
import { guard } from '@/lib/guard';
import { ok, fail } from '@/lib/http';

async function find(p, id) {
  const [it] = await sql`select id, member_id, image_url from items where id = ${id} and family_id = ${p.familyId}`;
  if (!it) return null;
  if (p.role !== 'parent' && it.member_id !== p.memberId) return null; // children cannot touch other people's items
  return it;
}

export async function PATCH(req, { params }) {
  const { p, res } = await guard();
  if (res) return res;
  const it = await find(p, params.id);
  if (!it) return fail('Item not found.', 404);
  const b = await req.json();
  const name = String(b.name || '').trim().slice(0, 60);
  if (name) await sql`update items set name = ${name} where id = ${it.id}`;
  if (b.closetId) {
    const [c] = await sql`select id from closets where id = ${b.closetId} and family_id = ${p.familyId}`;
    if (c) await sql`update items set closet_id = ${c.id} where id = ${it.id}`;
  }
  if (b.memberId && p.role === 'parent') {
    const [m] = await sql`select id from members where id = ${b.memberId} and family_id = ${p.familyId}`;
    if (m) await sql`update items set member_id = ${m.id} where id = ${it.id}`;
  }
  return ok({ ok: true });
}

export async function DELETE(_req, { params }) {
  const { p, res } = await guard();
  if (res) return res;
  const it = await find(p, params.id);
  if (!it) return fail('Item not found.', 404);
  await sql`delete from items where id = ${it.id}`;
  try { await del(it.image_url); } catch {}
  return ok({ ok: true });
}
