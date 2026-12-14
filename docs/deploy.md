# Deploying

The registry runs as one Cloudflare Worker (API, MCP and the static site through Workers Assets) with a D1 database and a Durable Object rate limiter. You can run your own copy.

## What you need

| Thing | Notes |
| --- | --- |
| Cloudflare account | Workers, D1 and Durable Objects (SQLite-backed) are enough. No R2 bucket is needed. |
| D1 database | Create one called `registry` and put its id in `apps/api/wrangler.jsonc`. |
| Custom domain | Optional. Change the `routes` entry and the `PUBLIC_BASE` variable in `apps/api/wrangler.jsonc`. |
| API token for CI | Workers Scripts, D1 and Workers Routes edit. |

## Build and deploy

```sh
pnpm install --frozen-lockfile
pnpm check && pnpm build && pnpm web:build
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... CI=1 pnpm deploy:ci
```

`pnpm deploy:ci` re-seeds the content tables in D1 from `build/seed.sql` (cards, packs, shaders, goals and the changelog), then uploads the assets and the Worker. Votes, outcomes, flags, proposals and tokens are kept. Set `WORKERS_CI_COMMIT_SHA` so `/v1/health` reports the deployed commit.

The build fails closed: `pnpm check` runs first, and if it fails the deploy never runs.

Cloudflare Workers Builds can run the same commands on every push to `main`: build command `pnpm install --frozen-lockfile && pnpm check && pnpm build && pnpm web:build`, deploy command `pnpm deploy:ci`.

## Confirming a deploy

`GET /v1/health` reports the deployed commit, build time and row counts.

## Tokens and writes

Anonymous visitors can read everything. Votes, outcome reports, flags and card proposals need a scoped bearer token. Tokens are minted by an admin endpoint that stays off until you set an `ADMIN_TOKEN` secret (`wrangler secret put ADMIN_TOKEN`). Only a hash of each token is stored. Proposals are validated and queued in D1; they are not turned into pull requests automatically.

## Rate limits

Anonymous requests are limited per client address (`READ_LIMIT_PER_MIN`, default 300 a minute, and 5000 a day). Tokens carry their own daily quota. For a busy public site, add a Cloudflare rate limiting rule in front as well.

## Daily citation re-check

`.github/workflows/daily-recheck.yml` re-checks every pinned citation each day and commits the results as a GitHub App. It needs the repository secrets `ORDICTA_AGENT_APP_ID` and `ORDICTA_AGENT_PRIVATE_KEY` (a GitHub App with contents: write). Fork it with your own app. Optional: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` to redeploy after the check, and `AUDIT_API_KEY` plus the `AUDIT_API_URL` and `AUDIT_MODEL` variables for the optional second-model audit.

Check the current Cloudflare free-tier limits (D1 size and rows, Worker requests, Durable Object requests) before going wider.
