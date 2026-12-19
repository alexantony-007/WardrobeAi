import { NextResponse } from 'next/server';
export const ok = (data = {}) => NextResponse.json(data);
export const fail = (error, status = 400, code) => NextResponse.json({ error, code }, { status });
export const noSession = () => fail('Log in to continue.', 401, 'no_session');
export const noProfile = () => fail('Choose who is using the closet.', 401, 'no_profile');
export const unauth = (p) => noProfile();
