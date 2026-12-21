# Game UI Reference Library

Original, clean-room game UI reference sets created for the Ordicta Subsystem Registry (MIT code, CC BY 4.0 content). Each set is one original game concept across multiple cohesive 1920x1080 screens, paired with structured design tokens (palette hex values and typography), UI anatomy breakdowns, interaction/accessibility notes, and verified links to `ui.*` subsystem engineering cards.

## Repository layout

- `content/ui/taxonomy.yaml` — canonical screen categories, screen types, art styles, genres, platforms, eras and views.
- `content/ui/sets/<slug>/set.yaml` — set metadata, palette, typography, layout notes, screens, linked `ui.*` cards and SHA-256 media hashes.
- `content/ui/sets/<slug>/media/` — content-hashed `1920.webp`, `960.webp`, `480.webp` screens and `strip.<hash>.160.webp` filmstrip (for `storage: assets` sets).
- `packages/core/src/ui-view.ts` — zero-Node shared types, multi-facet search, typo suggestions (`did_you_mean`), Markdown/prompt helpers and compact catalogue builder.
- `packages/core/src/ui.ts` — Zod schemas, loader, SHA-256 media integrity checks and JSON Schema exporter (`schemas/ui-set.v1.json`).
- `scripts/ui-media.ts` — WebP multi-resolution encoder, filmstrip builder and Cloudflare R2 sync helper.

## Adding a new UI set

1. Create `content/ui/sets/<slug>/set.yaml` using only keys defined in `content/ui/taxonomy.yaml` and existing card IDs from `content/cards/`.
2. Place original 16:9 source images named `<screen-id>.{png,jpg,webp}` in a staging folder.
3. Run the media pipeline (requires `ffmpeg` and `cwebp`):

```sh
node scripts/ui-media.ts ingest <slug> /path/to/raw-screens
```

This writes content-hashed `1920.webp`, `960.webp`, `480.webp` and `strip.<hash>.160.webp` files, removes stale hashes, and updates `set.yaml` with exact SHA-256 checksums.

4. Validate and build:

```sh
pnpm check:offline && pnpm build && pnpm test
```

## Scaling to Cloudflare R2 (hundreds or thousands of sets)

Small sets (`storage: assets`) ship alongside static Worker Assets with zero extra configuration. When growing the catalogue beyond a few dozen sets (or adding gameplay MP4 clips):

1. Create an R2 bucket (zero egress fees):

```sh
npx wrangler r2 bucket create ordicta-registry-ui-media
```

2. Uncomment the `r2_buckets` binding in `apps/api/wrangler.jsonc` (`UI_MEDIA`), and optionally attach a custom domain via `UI_MEDIA_BASE`.
3. Ingest new sets with `--storage r2` and upload their media:

```sh
node scripts/ui-media.ts ingest <slug> /path/to/raw-screens --storage r2
node scripts/ui-media.ts sync-r2 --bucket ordicta-registry-ui-media --set <slug>
```

`GET /ui-media/:set/:file` checks `env.UI_MEDIA` (R2) first and falls back to `env.ASSETS`, streaming with `Cache-Control: public, max-age=31536000, immutable` and open CORS.

## Public interfaces

- **Web:** `/ui`, `/ui/{set}`, `/ui/{set}/{screen}` (with local saved library, Design Board pinning, "Use in my game" briefs, and bidirectional links on `/cards/ui.*`).
- **HTTP API:** `GET /v1/ui/types`, `GET /v1/ui/search`, `GET /v1/ui/sets`, `GET /v1/ui/sets/{set}` (`?format=markdown`), `GET /v1/ui/sets/{set}/{screen}`, `GET /v1/ui/catalogue.json`, `GET /schemas/ui-set.v1.json`.
- **MCP (`/mcp`):** `list_ui_types`, `search_ui_screens`, `search_ui_sets`, `get_ui_set`, `get_ui_screen`, and `ui-set://{id}` Markdown resources.
- **CLI:** `subreg ui types|search|sets|set|screen|catalogue`.
