// Media pipeline for the Ordicta Game UI Reference Library.
//
// Commands:
//   node scripts/ui-media.ts ingest <set-slug> [<raw-dir>] [--file <screen-id>=<path>]... [--storage assets|r2]
//     Converts raw PNG/JPG/WebP source images (from <raw-dir>/<screen-id>.{png,jpg,jpeg,webp}
//     and/or explicit --file <screen-id>=<path> flags) into content-hashed 1920x1080, 960x540,
//     and 480x270 WebP files plus a per-set horizontal strip (284x160 per screen), writes them
//     to content/ui/sets/<set-slug>/media/, removes stale hashed outputs, and updates
//     content/ui/sets/<set-slug>/set.yaml with exact filenames & SHA-256.
//
//   node scripts/ui-media.ts sync-r2 [--bucket <name>] [--set <slug>] [--dry-run]
//     Uploads media files from content/ui/sets/*/media/ to Cloudflare R2 under <set>/<file>
//     with immutable cache headers.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { parse as parseYaml, stringify as stringifyYaml } from "yaml";

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (name: string) => { const i = args.indexOf("--" + name); return i > 0 ? args[i + 1] : undefined; };
const optAll = (name: string) => {
  const out: string[] = [];
  for (let i = 0; i < args.length - 1; i++) if (args[i] === "--" + name) out.push(args[i + 1]);
  return out;
};
const has = (name: string) => args.includes("--" + name);

const sha256 = (buf: Buffer) => createHash("sha256").update(buf).digest("hex");

function run(bin: string, binArgs: string[]) {
  execFileSync(bin, binArgs, { stdio: "pipe" });
}

function findRawImage(dir: string, slug: string): string | null {
  for (const ext of [".png", ".webp", ".jpg", ".jpeg"]) {
    const p = path.join(dir, slug + ext);
    if (existsSync(p)) return p;
  }
  return null;
}

function encodeWebp(src: string, out: string, width: number, height: number, quality: number) {
  const png = out + ".tmp.png";
  // Exact 16:9 cover crop + Lanczos resize via ffmpeg, then native cwebp for optimal WebP encoding.
  run("ffmpeg", [
    "-y", "-v", "error", "-i", src,
    "-vf", `scale=${width}:${height}:force_original_aspect_ratio=increase:flags=lanczos,crop=${width}:${height}`,
    "-frames:v", "1", png,
  ]);
  run("cwebp", ["-quiet", "-q", String(quality), "-m", "6", png, "-o", out]);
  rmSync(png, { force: true });
}

function buildStrip(thumbs: string[], out: string, tileW = 284, tileH = 160) {
  const png = out + ".tmp.png";
  const inputs = thumbs.flatMap((t) => ["-i", t]);
  const scales = thumbs.map((_, i) => `[${i}:v]scale=${tileW}:${tileH}:force_original_aspect_ratio=increase:flags=lanczos,crop=${tileW}:${tileH}[v${i}]`).join(";");
  const stack = thumbs.length > 1
    ? `${scales};${thumbs.map((_, i) => `[v${i}]`).join("")}hstack=inputs=${thumbs.length}[out]`
    : `${scales};[v0]copy[out]`;
  run("ffmpeg", [
    "-y", "-v", "error", ...inputs,
    "-filter_complex", stack,
    "-map", "[out]",
    "-frames:v", "1", png,
  ]);
  run("cwebp", ["-quiet", "-q", "82", "-m", "6", png, "-o", out]);
  rmSync(png, { force: true });
  return { width: tileW * thumbs.length, height: tileH };
}

function ingest(setSlug: string, rawDir?: string) {
  const setFile = path.join("content/ui/sets", setSlug, "set.yaml");
  if (!existsSync(setFile)) { console.error("Missing set file:", setFile); process.exit(2); }
  const mediaDir = path.join("content/ui/sets", setSlug, "media");
  mkdirSync(mediaDir, { recursive: true });
  const storage = (opt("storage") === "r2" ? "r2" : "assets") as "assets" | "r2";
  const fileMap = new Map<string, string>();
  for (const pair of optAll("file")) {
    const eq = pair.indexOf("=");
    if (eq <= 0 || eq === pair.length - 1) { console.error("Invalid --file mapping (expected <screen-id>=<path>):", pair); process.exit(2); }
    fileMap.set(pair.slice(0, eq), pair.slice(eq + 1));
  }
  const doc = parseYaml(readFileSync(setFile, "utf8")) as any;
  const tmp = path.join(tmpdir(), "subreg-ui-media-" + Date.now());
  mkdirSync(tmp, { recursive: true });
  const keep = new Set<string>();
  const stripInputs: string[] = [];

  try {
    for (const sc of doc.screens ?? []) {
      const mapped = fileMap.get(sc.id);
      const raw = mapped && existsSync(mapped) ? mapped : (rawDir ? findRawImage(rawDir, sc.id) : null);
      if (!raw) { console.error(`Missing raw source for screen "${sc.id}"${rawDir ? " in " + rawDir : " (pass --file " + sc.id + "=<path>)"}`); process.exit(2); }
      const t1920 = path.join(tmp, sc.id + ".1920.webp");
      const t960 = path.join(tmp, sc.id + ".960.webp");
      const t480 = path.join(tmp, sc.id + ".480.webp");
      encodeWebp(raw, t1920, 1920, 1080, 88);
      encodeWebp(raw, t960, 960, 540, 84);
      encodeWebp(raw, t480, 480, 270, 82);
      const b1920 = readFileSync(t1920);
      const hash = sha256(b1920);
      const short = hash.slice(0, 12);
      const f1920 = `${sc.id}.${short}.1920.webp`;
      const f960 = `${sc.id}.${short}.960.webp`;
      const f480 = `${sc.id}.${short}.480.webp`;
      writeFileSync(path.join(mediaDir, f1920), b1920);
      writeFileSync(path.join(mediaDir, f960), readFileSync(t960));
      writeFileSync(path.join(mediaDir, f480), readFileSync(t480));
      keep.add(f1920); keep.add(f960); keep.add(f480);
      stripInputs.push(raw);
      sc.image = {
        file: f1920,
        file_960: f960,
        file_480: f480,
        width: 1920,
        height: 1080,
        sha256: hash,
        alt: sc.image?.alt ?? `${sc.label} reference screen from ${doc.title}`,
        storage,
      };
      console.log(`  ${setSlug}/${sc.id}: ${(b1920.length / 1024).toFixed(0)} KB (1920), sha256:${short}`);
    }

    const tStrip = path.join(tmp, "strip.webp");
    const stripDims = buildStrip(stripInputs, tStrip);
    const bStrip = readFileSync(tStrip);
    const stripHash = sha256(bStrip);
    const fStrip = `strip.${stripHash.slice(0, 12)}.160.webp`;
    writeFileSync(path.join(mediaDir, fStrip), bStrip);
    keep.add(fStrip);
    doc.strip = { file: fStrip, width: stripDims.width, height: stripDims.height, sha256: stripHash, storage };

    // Remove stale hashed image files that are no longer referenced by set.yaml.
    for (const f of readdirSync(mediaDir)) {
      if (f.endsWith(".webp") && !keep.has(f) && f !== doc.video?.poster) rmSync(path.join(mediaDir, f));
    }
    writeFileSync(setFile, stringifyYaml(doc, { lineWidth: 110 }));
    console.log(`Updated ${setFile} (${doc.screens.length} screens, strip ${stripDims.width}x${stripDims.height})`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

function syncR2() {
  const bucket = opt("bucket") ?? process.env.UI_MEDIA_BUCKET ?? "ordicta-registry-ui-media";
  const onlySet = opt("set");
  const dryRun = has("dry-run");
  const setsRoot = "content/ui/sets";
  if (!existsSync(setsRoot)) { console.error("No sets directory at", setsRoot); process.exit(2); }
  const dirs = readdirSync(setsRoot, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  let uploaded = 0;
  for (const dir of dirs) {
    if (onlySet && dir !== onlySet) continue;
    const mediaDir = path.join(setsRoot, dir, "media");
    if (!existsSync(mediaDir)) continue;
    for (const f of readdirSync(mediaDir).sort()) {
      const full = path.join(mediaDir, f);
      const key = `${dir}/${f}`;
      const ct = f.endsWith(".webp") ? "image/webp" : f.endsWith(".mp4") ? "video/mp4" : "application/octet-stream";
      if (dryRun) {
        console.log(`[dry-run] r2://${bucket}/${key} (${ct})`);
      } else {
        execFileSync("npx", [
          "wrangler", "r2", "object", "put", `${bucket}/${key}`,
          "--file", full,
          "--content-type", ct,
          "--cache-control", "public, max-age=31536000, immutable",
          "--remote",
        ], { cwd: "apps/api", stdio: "inherit" });
      }
      uploaded++;
    }
  }
  console.log(`${dryRun ? "Would upload" : "Uploaded"} ${uploaded} media objects to bucket "${bucket}".`);
}

const rawDirArg = args[2] && !args[2].startsWith("--") ? args[2] : undefined;
if (cmd === "ingest" && args[1] && (rawDirArg || optAll("file").length > 0)) ingest(args[1], rawDirArg);
else if (cmd === "sync-r2") syncR2();
else {
  console.error("Usage:\n  node scripts/ui-media.ts ingest <set-slug> [<raw-dir>] [--file <screen-id>=<path>]... [--storage assets|r2]\n  node scripts/ui-media.ts sync-r2 [--bucket name] [--set slug] [--dry-run]");
  process.exit(2);
}
