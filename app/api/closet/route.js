import { sql } from '@/lib/db';
import { guard } from '@/lib/guard';
import { ok } from '@/lib/http';

// Everything the closet screens need. Children only ever receive their own items.
export async function GET(req) {
  const { p, res } = await guard();
  if (res) return res;
  const light = new URL(req.url).searchParams.get('light') === '1';
  const parent = p.role === 'parent';
  const closets = await sql`select id, name from closets where family_id = ${p.familyId} order by created_at`;
  const members = parent
    ? await sql`select id, name, role from members where family_id = ${p.familyId} order by created_at`
    : await sql`select id, name, role from members where id = ${p.memberId} and family_id = ${p.familyId}`;
  let items = [];
  if (!light) {
    items = parent
      ? await sql`select i.id, i.name, i.type, i.colors, i.pattern, i.formality, i.image_url, i.closet_id, i.member_id from items i where i.family_id = ${p.familyId} order by i.created_at desc`
      : await sql`select i.id, i.name, i.type, i.colors, i.pattern, i.formality, i.image_url, i.closet_id, i.member_id from items i where i.family_id = ${p.familyId} and i.member_id = ${p.memberId} order by i.created_at desc`;
  }
  return ok({ closets, members, items, me: { id: p.memberId, role: p.role } });
}
