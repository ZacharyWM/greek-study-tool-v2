# Greek Study Tool New

A Node.js recreation of the original Greek study tool using Fastify on the backend and Vite + React on the frontend.

## Stack

- Fastify + TypeScript backend
- PostgreSQL via `pg`
- Vite + React frontend
- Auth0 for authentication
- Tailwind CSS for styling

## Environment

Create `.env` in the project root. You can optionally add `.env.local` to override values on your machine.

```bash
PORT=3000
DATABASE_URL=postgres://zachm@127.0.0.1:5432/greek_study_tool
AUTH0_DOMAIN=zachsauth.us.auth0.com
AUTH0_AUDIENCE=https://zachsauth.us.auth0.com/api/v2/
AUTH0_USER_INFO_URL=https://zachsauth.us.auth0.com/userinfo
VITE_AUTH0_DOMAIN=zachsauth.us.auth0.com
VITE_AUTH0_CLIENT_ID=epvq6lnMUVpNxVOYaoYtADPxeFwqgcY0
VITE_AUTH0_AUDIENCE=https://zachsauth.us.auth0.com/api/v2/
```

## Install

```bash
npm install
```

## Development

```bash
npm run dev:client
npm run dev:server
```

The Vite client proxies `/api` and `/healthcheck` to `http://localhost:3000`.

## Build

```bash
npm run build
npm start
```

## Database setup

```bash
npm run migrate
npm run seed:strongs
npm run import:books
npm run verify:data
```

## Notes

- The primary Auth0 SPA login flow is preserved.
- The old server-side `/login` and `/callback` flow from the Go app is intentionally not recreated in this first Node version.
- Scripture data is imported from the existing `greek_study_tool` Postgres database because the original embedded book JSON files are not present in the source tree.
- The original repo referenced an `SBLBibLit.ttf` font in build scripts, but that font file was not present in the source tree. The CSS therefore falls back to serif fonts if the local font file is unavailable.
