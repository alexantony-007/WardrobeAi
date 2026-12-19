import { clearAll } from '@/lib/auth';
import { ok } from '@/lib/http';
export async function POST() { clearAll(); return ok({ ok: true }); }
