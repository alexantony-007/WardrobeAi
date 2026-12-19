import Anthropic from '@anthropic-ai/sdk';
import { ITEM_TYPES } from './constants';

export const MODEL = process.env.CLAUDE_MODEL || 'claude-sonnet-5-5';
export const claude = () => new Anthropic(); // reads ANTHROPIC_API_KEY

export function parseJson(text) {
  const m = String(text).match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch { return null; }
}
const str = (v, n) => String(v ?? '').trim().slice(0, n);
const textOf = (msg) => msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');

export async function analyze(url, closetNames) {
  const msg = await claude().messages.create({
    model: MODEL,
    max_tokens: 400,
    system: 'You catalogue clothing photos for a family wardrobe app. Reply with one JSON object and nothing else.',
    messages: [{
      role: 'user',
      content: [
        { type: 'image', source: { type: 'url', url } },
        { type: 'text', text: `Describe the garment or item in this photo.
Existing closets: ${closetNames.join(', ')}.
Return JSON: {"name": short plain name like "Navy slim-fit blazer", "type": one of ${ITEM_TYPES.join('|')}, "colors": up to 3 plain color names, "pattern": "solid" or the pattern name, "formality": 1 (very casual) to 5 (very formal), "closet": the best existing closet name exactly as written, or a new short closet name only if none fit}` },
      ],
    }],
  });
  const j = parseJson(textOf(msg));
  if (!j) return null;
  return {
    name: str(j.name, 60) || 'Clothing item',
    type: ITEM_TYPES.includes(j.type) ? j.type : 'other',
    colors: (Array.isArray(j.colors) ? j.colors : []).slice(0, 3).map((c) => str(c, 20)).filter(Boolean),
    pattern: str(j.pattern, 24) || 'solid',
    formality: Math.min(5, Math.max(1, parseInt(j.formality) || 3)),
    closet: str(j.closet, 40),
  };
}

const STYLIST = `You are a personal stylist for a family wardrobe. Use only the items provided, referenced by id.
Styling principles:
- Match the outfit's formality to the event; keep every piece within one formality level of the others.
- Build around one statement piece and keep the rest quiet.
- Neutrals (black, white, grey, navy, beige, brown) pair with everything. For colour, use analogous or complementary pairs and no more than three colours in total.
- Avoid two competing patterns; pair a pattern with solids.
- Make each outfit complete: a top and bottom, or a dress or traditional outfit, plus outerwear, footwear and an accessory when the wardrobe has them.
- Offer up to three clearly different outfits.
Reply with one JSON object and nothing else: {"outfits":[{"title":"short name","itemIds":["id",...],"why":"one or two sentences on the colour and formality logic"}],"note":"optional: what the wardrobe is missing for this event"}`;

export async function suggest(event, personName, items) {
  const list = items.map((i) => ({ id: i.id, name: i.name, type: i.type, colors: i.colors, pattern: i.pattern, formality: i.formality, closet: i.closet_name }));
  const msg = await claude().messages.create({
    model: MODEL,
    max_tokens: 1500,
    system: STYLIST,
    messages: [{ role: 'user', content: `Dress ${personName} for: ${event}\n\nWardrobe:\n${JSON.stringify(list)}` }],
  });
  const j = parseJson(textOf(msg));
  if (!j) return { outfits: [], note: 'The stylist could not build an outfit. Try again.' };
  const valid = new Set(items.map((i) => i.id));
  const outfits = (Array.isArray(j.outfits) ? j.outfits : [])
    .map((o) => ({ title: str(o.title, 60), why: str(o.why, 300), itemIds: (Array.isArray(o.itemIds) ? o.itemIds : []).filter((id) => valid.has(id)) }))
    .filter((o) => o.itemIds.length > 0)
    .slice(0, 3);
  return { outfits, note: str(j.note, 300) };
}
