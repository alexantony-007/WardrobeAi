import { requireProfile, getSession } from './auth';
import { noProfile, noSession } from './http';

// Usage: const { p, res } = await guard(); if (res) return res;
export async function guard() {
  const p = await requireProfile();
  if (p) return { p };
  return { res: (await getSession()) ? noProfile() : noSession() };
}
