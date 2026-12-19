import { redirect } from 'next/navigation';
import { getSession, requireProfile } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function Home() {
  if (!(await getSession())) redirect('/login');
  redirect((await requireProfile()) ? '/closet' : '/profiles');
}
