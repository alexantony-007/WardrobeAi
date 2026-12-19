import { put } from '@vercel/blob';
import { sql } from '@/lib/db';
import { guard } from '@/lib/guard';
import { analyze } from '@/lib/ai';
import { ok, fail } from '@/lib/http';

export const maxDuration = 60;

// Stores one cleaned photo and asks Claude what it is and which closet it belongs in.
export async function POST(req) {
  const { p, res } = await guard();
  if (res) return res;
  const form = await req.formData();
  const file = form.get('file');
  if (!file || typeof file === 'string') return fail('No photo received.');
  if (file.size > 4_000_000) return fail('That photo is too large.', 413);

  const ext = file.type === 'image/jpeg' ? 'jpg' : 'png';
  const blob = await put(`${p.familyId}/${crypto.randomUUID()}.${ext}`, file, { access: 'public', addRandomSuffix: true, contentType: file.type || 'image/png' });
  const closets = await sql`select name from closets where family_id = ${p.familyId} order by created_at`;
  let analysis = null;
  try { analysis = await analyze(blob.url, closets.map((c) => c.name)); } catch (e) { console.error('analyze failed', e); }
  return ok({ url: blob.url, analysis });
}
