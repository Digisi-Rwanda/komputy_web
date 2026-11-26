# Komputy web (front end)

**Naming:** the product is **Komputy**. "ECL" names only the IFRS 9 Expected Credit Loss module. No em or en dashes (CI enforces it).

Next.js 16 front end: the public site, sign in and sign up, onboarding, the Product Hub, Expected Credit Loss (IFRS 9),
Lease Accounting (IFRS 16), workspace admin, account settings and the staff console (`/platform`). It has no database
and no server logic of its own; all data comes from the NestJS API in `../komputy_server`.

## How it talks to the API

- The browser only calls same-origin `/api/*`. `next.config.ts` rewrites `/api/:path*` to `${API_URL}/api/:path*`,
  forwarding cookies and `Origin` (the API's CSRF guard checks it against `WEB_ORIGIN`) and passing `Set-Cookie` back.
- Server code calls `API_URL` directly through `src/lib/api/client.ts`.
- `src/proxy.ts` gates app routes by verifying the `komputy_access` cookie (EdDSA JWT) against the API's JWKS.
- Realtime is SSE at `/api/realtime/stream`, proxied unbuffered by `src/app/api/realtime/stream/route.ts`.
- File uploads PUT straight to Cloudflare R2 presigned URLs (allowed in the CSP `connect-src`).
- `GET /healthz` returns `ok` (no auth) for health checks.

## Env vars

| Name       | Required                                               | Notes                                                                |
| ---------- | ------------------------------------------------------ | -------------------------------------------------------------------- |
| `API_URL`  | yes for production builds (the build fails without it) | API base URL, server side only. Dev default `http://localhost:4100`. |
| `JWKS_URL` | no                                                     | Defaults to `${API_URL}/api/auth/jwks`.                              |

Copy `.env.example` to `.env.local` for local overrides.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000, needs the API on :4100
API_URL=http://localhost:4100 npm run check   # typecheck, lint, layer rules, unit tests, production build
```

Or run `make up` in `../komputy_server`, which starts the API, its dependencies and this front end together.

Design system: the Template1 (dub) library in `src/components/{ui,composed,charts,effects,icons,blocks}`, theme tokens in
`src/styles`, Tailwind 3 preset in `tailwind.preset.ts`. Komputy screens live in `src/components/komputy/<area>/`.
Rules: `REDESIGN_GUIDE.md`, `MARKETING_GUIDE.md`, `src/lib/api/README.md`.

## Deploy (Render)

Web service (Node 22 from `.nvmrc` and `engines`) on the same private network as the API.

- Build command: `npm ci && npm run build`
- Start command: `npm start` (binds `$PORT`)
- Health check path: `/healthz`
- Env: `API_URL=http://komputy-backend:10000` (the API's private address, needed at build and run time), optional `JWKS_URL`
- Auto-Deploy: after CI checks pass
