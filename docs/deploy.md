# Deploying

Live at **https://registry.ordicta.com**, private. Nothing is public until the owner says so.

## What exists (the Ordicta Cloudflare account)

| Thing | Name | Id |
| --- | --- | --- |
| Worker (API, MCP, static site via Workers Assets) | `subsystem-registry` | n/a |
| D1 database | `registry` | `dc4ee449-7e4e-4fdf-b6f4-ae5d1a8b215f` |
| Durable Object (rate limiter, SQLite-backed) | `RateLimiter` | n/a |
| Custom domain | `registry.ordicta.com` | route id `889e0d8b64b5eb8416254e11d0ed54a096d37bf1` |
| Access application | "Subsystem Registry (private)" | `9c1d2b3e-f75b-4161-9f2f-7f3099092b9e` |
| Access service token (agents) | `subsystem-registry-agents` | `4a6569f6-d98c-41d4-aaa5-f47ebb737872` |

There is no R2 bucket. R2 is not enabled on the account and the one thing that used it (`/v1/export`) now serves `build/export.json` as a static asset. `workers.dev` and preview URLs are off, so the custom domain is the only way in.

## Access (the privacy layer)

- Humans: email one-time PIN, allowed emails are the owner's Ordicta email addresses (configured in Cloudflare Access, not stored here) only.
- Agents (MCP, API): send `CF-Access-Client-Id` and `CF-Access-Client-Secret` headers. The service token lives in `~/.config/ordicta-registry/access-service-token.env` on the box, never in git. It expires 2027-12-13; renew it in Zero Trust > Access > Service auth.
- Anything without either gets a redirect to the login page.

## Auto-deploy on every push to main (Workers Builds)

Cloudflare builds and deploys the Worker from `main`:

- Build command: `pnpm install --frozen-lockfile && pnpm check && pnpm build && pnpm web:build`
- Deploy command: `pnpm deploy:ci` (re-seeds the content tables in D1 from `build/seed.sql`, then `wrangler deploy`)
- Root directory `/`, production branch `main`, Node 24 and pnpm come from `package.json`.

The build fails closed: `pnpm check` (the checker, including pinned citations, shader licences and compile reports, and skill vetting) runs before anything else. If it fails, the deploy command never runs and the live site keeps the previous version.

The seed drops and recreates only the content tables. Votes, outcomes, flags, proposals and tokens are kept.

`GET /v1/health` reports the deployed commit, build time and row counts, which is how a deploy is confirmed.

## Manual deploy (if Workers Builds is down)

Run the build command locally, then `pnpm deploy:ci` with `CLOUDFLARE_API_TOKEN` set to a token scoped to Workers Scripts, D1 and Workers Routes edit.

## Still not wired

`ADMIN_TOKEN` is not set (admin routes stay off). `propose_card` queues proposals in D1; it does not open pull requests.

Check current Cloudflare free-tier limits (D1 size and rows, Worker requests, Durable Object requests) before going wider.
