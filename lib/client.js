export async function api(path, opts = {}) {
  const isForm = typeof FormData !== 'undefined' && opts.body instanceof FormData;
  const res = await fetch(path, {
    ...opts,
    headers: isForm ? {} : { 'content-type': 'application/json', ...(opts.headers || {}) },
    body: opts.body && !isForm && typeof opts.body !== 'string' ? JSON.stringify(opts.body) : opts.body,
  });
  let data = null;
  try { data = await res.json(); } catch {}
  if (res.status === 401 && typeof window !== 'undefined') {
    if (data?.code === 'no_session' && !location.pathname.startsWith('/login')) location.href = '/login';
    else if (data?.code === 'no_profile' && location.pathname !== '/profiles') location.href = '/profiles';
  }
  if (!res.ok) throw Object.assign(new Error(data?.error || 'Something went wrong. Try again.'), { status: res.status, code: data?.code });
  return data;
}

export const colorsOf = (s) => (s ? s.split(',').map((c) => c.trim()).filter(Boolean) : []);
