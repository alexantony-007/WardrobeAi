# Family Closet

Photograph clothes in bulk, clean the backgrounds in the browser, let Claude sort them into closets, and get outfit suggestions by occasion.

## Deploy on Vercel

1. Push this folder to a new GitHub repo.
2. In Vercel, import the repo.
3. In the project's Storage tab, add **Neon Postgres** (sets `DATABASE_URL`) and a **Blob** store (sets `BLOB_READ_WRITE_TOKEN`).
4. In Settings, Environment Variables, add:
   - `ANTHROPIC_API_KEY` (from console.anthropic.com)
   - `AUTH_SECRET` (any long random string; `openssl rand -base64 32`)
5. Deploy. Tables are created automatically on first signup.

## Run locally

```
cp .env.example .env.local   # fill in the four values
npm install
npm run dev
```

## How privacy works

- Each family signs up with its own email and password. Every database query is scoped to that family, so families never see each other's data.
- Inside a family, everyone shares the login, then picks a profile. Parent profiles need a PIN and see all items. Child profiles see and edit only their own items. This is enforced on the server, not just hidden in the interface.
- Photos are stored in Vercel Blob with unguessable URLs. Anyone who has an exact photo link can open it.

## Optional settings

- `CLAUDE_MODEL`: override the model (default `claude-sonnet-5-5`).
