import { sql } from '@/lib/db';
import { guard } from '@/lib/guard';
import { ok, fail } from '@/lib/http';

export async function POST(req) {
  const { p, res } = await guard();
  if (res) return res;
  const { items } = await req.json();
  if (!Array.isArray(items) || !items.length || items.length > 60) return fail('Nothing to save.');

  const members = await sql`select id from members where family_id = ${p.familyId}`;
  const memberIds = new Set(members.map((m) => m.id));
  const closets = await sql`select id, name from closets where family_id = ${p.familyId}`;
  const byName = new Map(closets.map((c) => [c.name.toLowerCase(), c.id]));

  const saved = [];
  for (const it of items) {
    const memberId = p.role === 'parent' ? it.memberId : p.memberId; // children can only add to themselves
    if (!memberIds.has(memberId)) return fail('Choose who each item is for.');
    if (typeof it.url !== 'string' || !it.url.startsWith('https://') || !it.url.includes(`/${p.familyId}/`)) return fail('One of the photos is not valid.');
    let closetId = null;
    const cn = String(it.closetName || '').trim().slice(0, 40);
    if (cn) {
      closetId = byName.get(cn.toLowerCase()) || null;
      if (!closetId) {
        const [c] = await sql`insert into closets (family_id, name) values (${p.familyId}, ${cn}) returning id`;
        closetId = c.id;
        byName.set(cn.toLowerCase(), c.id);
      }
    }
    const colors = (Array.isArray(it.colors) ? it.colors : []).slice(0, 3).join(', ').slice(0, 80);
    const [row] = await sql`insert into items (family_id, member_id, closet_id, name, type, colors, pattern, formality, image_url)
      values (${p.familyId}, ${memberId}, ${closetId}, ${String(it.name || 'Clothing item').slice(0, 60)}, ${String(it.type || 'other').slice(0, 20)}, ${colors}, ${String(it.pattern || 'solid').slice(0, 24)}, ${Math.min(5, Math.max(1, parseInt(it.formality) || 3))}, ${it.url})
      returning id`;
    saved.push(row.id);
  }
  return ok({ saved: saved.length });
}
