# Deploying (not done)

Nothing is deployed. `apps/api/wrangler.jsonc` sets `workers_dev: false` and `preview_urls: false` and has no routes, so even an accidental `wrangler deploy` would not create a public URL.

A private Cloudflare deploy would need:

1. A D1 database (`wrangler d1 create registry`) and its real id in `wrangler.jsonc`; an R2 bucket `registry-snapshots`.
2. `ADMIN_TOKEN` set with `wrangler secret put`.
3. A route on a hostname such as `registry.ordicta.com`, placed behind Cloudflare Access (Zero Trust) with an allow list of the owner's email, plus a service token for agents. Without Access the site is public.
4. `PUBLIC_BASE` set to that hostname.
5. A CI step that runs `pnpm build`, applies `build/seed.sql` to D1 and uploads `build/export.json` to R2 on every merge to main.
6. For `propose_card` to open pull requests itself: the Ordicta Agent app's credentials as Worker secrets, with a narrowly scoped installation. Today proposals are validated and queued in D1.

Check current Cloudflare limits (D1 size, Worker CPU time) before going wider.
