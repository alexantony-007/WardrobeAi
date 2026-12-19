import { sql } from '@/lib/db';
import { guard } from '@/lib/guard';
import { suggest } from '@/lib/ai';
import { ok, fail } from '@/lib/http';

export const maxDuration = 60;

export async function POST(req) {
  const { p, res } = await guard();
  if (res) return res;
  const { event, memberId } = await req.json();
  const ev = String(event || '').trim().slice(0, 200);
  if (!ev) return fail('Tell the stylist what the occasion is.');

  const target = p.role === 'parent' ? memberId || p.memberId : p.memberId; // children can only style themselves
  const [m] = await sql`select id, name from members where id = ${target} and family_id = ${p.familyId}`;
  if (!m) return fail('That person was not found.', 404);

  const items = await sql`select i.id, i.name, i.type, i.colors, i.pattern, i.formality, i.image_url, c.name as closet_name
    from items i left join closets c on c.id = i.closet_id
    where i.family_id = ${p.familyId} and i.member_id = ${m.id} order by i.created_at desc limit 150`;
  if (items.length < 2) return ok({ outfits: [], note: `${m.name} needs at least two items in the closet before the stylist can help.`, items: [] });

  const out = await suggest(ev, m.name, items);
  const used = new Set(out.outfits.flatMap((o) => o.itemIds));
  return ok({ ...out, items: items.filter((i) => used.has(i.id)).map((i) => ({ id: i.id, name: i.name, type: i.type, image_url: i.image_url })) });
}
