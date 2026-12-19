import { neon } from '@neondatabase/serverless';

let _sql;
export function sql(strings, ...values) {
  if (!_sql) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
    _sql = neon(process.env.DATABASE_URL);
  }
  return _sql(strings, ...values);
}

let ready = null;
export function ensureSchema() {
  if (!ready) {
    ready = (async () => {
      await sql`create table if not exists families (
        id uuid primary key default gen_random_uuid(),
        name text not null,
        email text unique not null,
        password_hash text not null,
        created_at timestamptz default now())`;
      await sql`create table if not exists members (
        id uuid primary key default gen_random_uuid(),
        family_id uuid not null references families(id) on delete cascade,
        name text not null,
        role text not null check (role in ('parent','child')),
        pin_hash text,
        created_at timestamptz default now())`;
      await sql`create table if not exists closets (
        id uuid primary key default gen_random_uuid(),
        family_id uuid not null references families(id) on delete cascade,
        name text not null,
        created_at timestamptz default now())`;
      await sql`create table if not exists items (
        id uuid primary key default gen_random_uuid(),
        family_id uuid not null references families(id) on delete cascade,
        member_id uuid not null references members(id) on delete cascade,
        closet_id uuid references closets(id) on delete set null,
        name text not null,
        type text not null default 'other',
        colors text not null default '',
        pattern text not null default 'solid',
        formality int not null default 3,
        image_url text not null,
        created_at timestamptz default now())`;
      await sql`create index if not exists items_family_idx on items (family_id, member_id)`;
    })().catch((e) => { ready = null; throw e; });
  }
  return ready;
}
