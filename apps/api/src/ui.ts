// Game UI Reference Library API handlers: D1-backed sets and screens with FTS5 search,
// multi-facet taxonomy filters, typo suggestions, Markdown/prompt export, and R2/Assets media serving.
import { ApiError, type Env } from "./index.ts";
import { UI_TAXONOMY } from "./generated/ui.ts";
import {
  searchUiScreens,
  searchUiSets,
  uiTypesSummary,
  uiSetMarkdown,
  uiScreenPrompt,
  buildUiCatalogue,
  type UiSetView,
  type UiScreenView,
  type UiTaxonomy,
} from "../../../packages/core/src/ui-view.ts";

const taxonomy = UI_TAXONOMY as unknown as UiTaxonomy;

function absolutiseUrl(base: string, u: string) {
  return u.startsWith("/") ? base + u : u;
}

function absolutiseScreen(base: string, s: UiScreenView): UiScreenView {
  return {
    ...s,
    image: {
      ...s.image,
      url: absolutiseUrl(base, s.image.url),
      url_960: absolutiseUrl(base, s.image.url_960),
      url_480: absolutiseUrl(base, s.image.url_480),
    },
    links: {
      page: absolutiseUrl(base, s.links.page),
      json: absolutiseUrl(base, s.links.json),
      set_page: absolutiseUrl(base, s.links.set_page),
      set_json: absolutiseUrl(base, s.links.set_json),
    },
  };
}

function absolutiseSet(base: string, set: UiSetView): UiSetView {
  return {
    ...set,
    strip: { ...set.strip, url: absolutiseUrl(base, set.strip.url) },
    video: set.video
      ? {
          ...set.video,
          mp4: absolutiseUrl(base, set.video.mp4),
          ...(set.video.mp4_720 ? { mp4_720: absolutiseUrl(base, set.video.mp4_720) } : {}),
          ...(set.video.preview ? { preview: absolutiseUrl(base, set.video.preview) } : {}),
          poster: absolutiseUrl(base, set.video.poster),
        }
      : null,
    screens: set.screens.map((sc) => absolutiseScreen(base, sc)),
    links: {
      page: absolutiseUrl(base, set.links.page),
      json: absolutiseUrl(base, set.links.json),
      markdown: absolutiseUrl(base, set.links.markdown),
    },
  };
}

function mediaBaseOf(env: Env) {
  return (env.UI_MEDIA_BASE ?? "").replace(/\/$/, "");
}

function applyMediaBase(set: UiSetView, mediaBase: string): UiSetView {
  if (!mediaBase) return set;
  const rewrite = (u: string, storage: "assets" | "r2") =>
    storage === "r2" && u.startsWith("/ui-media/") ? mediaBase + "/" + u.slice(10) : u;
  return {
    ...set,
    strip: { ...set.strip, url: rewrite(set.strip.url, set.strip.storage) },
    video: set.video
      ? {
          ...set.video,
          mp4: rewrite(set.video.mp4, set.video.storage),
          ...(set.video.mp4_720 ? { mp4_720: rewrite(set.video.mp4_720, set.video.storage) } : {}),
          ...(set.video.preview ? { preview: rewrite(set.video.preview, set.video.storage) } : {}),
          poster: rewrite(set.video.poster, set.video.storage),
        }
      : null,
    screens: set.screens.map((sc) => ({
      ...sc,
      image: {
        ...sc.image,
        url: rewrite(sc.image.url, sc.image.storage),
        url_960: rewrite(sc.image.url_960, sc.image.storage),
        url_480: rewrite(sc.image.url_480, sc.image.storage),
      },
    })),
  };
}

export async function loadAllUiSets(env: Env): Promise<UiSetView[]> {
  const rows = (await env.DB.prepare("SELECT json FROM ui_sets ORDER BY id ASC").all<{ json: string }>()).results;
  const mb = mediaBaseOf(env);
  return rows.map((r) => applyMediaBase(JSON.parse(r.json) as UiSetView, mb));
}

export async function uiTypes(env: Env) {
  const sets = await loadAllUiSets(env);
  return { ...uiTypesSummary(sets, taxonomy), untrusted_content: true };
}

export async function searchUiScreensApi(env: Env, query: Record<string, string | number | undefined>) {
  const sets = await loadAllUiSets(env);
  const res = searchUiScreens(sets, taxonomy, query);
  const base = (env.PUBLIC_BASE ?? "").replace(/\/$/, "");
  return { ...res, items: res.items.map((s) => absolutiseScreen(base, s)) };
}

export async function searchUiSetsApi(env: Env, query: Record<string, string | number | undefined>) {
  const sets = await loadAllUiSets(env);
  const res = searchUiSets(sets, taxonomy, query);
  const base = (env.PUBLIC_BASE ?? "").replace(/\/$/, "");
  return {
    ...res,
    items: res.items.map((s) => ({
      ...s,
      strip: { ...s.strip, url: absolutiseUrl(base, s.strip.url) },
      cover: {
        ...s.cover,
        url: absolutiseUrl(base, s.cover.url),
        url_960: absolutiseUrl(base, s.cover.url_960),
        url_480: absolutiseUrl(base, s.cover.url_480),
      },
      links: {
        page: absolutiseUrl(base, s.links.page),
        json: absolutiseUrl(base, s.links.json),
        markdown: absolutiseUrl(base, s.links.markdown),
      },
    })),
  };
}

export async function getUiSet(env: Env, id: string, target = "") {
  const row = await env.DB.prepare("SELECT json FROM ui_sets WHERE id = ?").bind(id).first<{ json: string }>();
  if (!row) throw new ApiError(404, "E_UI_SET_NOT_FOUND", "no UI set with id " + id);
  const base = (env.PUBLIC_BASE ?? "").replace(/\/$/, "");
  const set = absolutiseSet(base, applyMediaBase(JSON.parse(row.json) as UiSetView, mediaBaseOf(env)));
  return { ...set, prompt: uiScreenPrompt(set, undefined, target, base), untrusted_content: true };
}

export async function getUiSetMarkdown(env: Env, id: string) {
  const row = await env.DB.prepare("SELECT json FROM ui_sets WHERE id = ?").bind(id).first<{ json: string }>();
  if (!row) throw new ApiError(404, "E_UI_SET_NOT_FOUND", "no UI set with id " + id);
  const base = (env.PUBLIC_BASE ?? "").replace(/\/$/, "");
  const set = applyMediaBase(JSON.parse(row.json) as UiSetView, mediaBaseOf(env));
  return uiSetMarkdown(set, base);
}

export async function getUiScreen(env: Env, setId: string, screenId: string, target = "") {
  const row = await env.DB.prepare("SELECT json FROM ui_sets WHERE id = ?").bind(setId).first<{ json: string }>();
  if (!row) throw new ApiError(404, "E_UI_SET_NOT_FOUND", "no UI set with id " + setId);
  const base = (env.PUBLIC_BASE ?? "").replace(/\/$/, "");
  const rawSet = applyMediaBase(JSON.parse(row.json) as UiSetView, mediaBaseOf(env));
  const sc = rawSet.screens.find((x) => x.id === screenId);
  if (!sc) throw new ApiError(404, "E_UI_SCREEN_NOT_FOUND", "no screen " + screenId + " in UI set " + setId, { screens: rawSet.screens.map((x) => x.id) });
  const set = absolutiseSet(base, rawSet);
  const screen = set.screens.find((x) => x.id === screenId)!;
  return {
    ...screen,
    set_tagline: set.tagline,
    typography: set.typography,
    layout_notes: set.layout_notes,
    set_cards: set.cards,
    concepts: set.concepts,
    licence: set.licence,
    video: set.video,
    siblings: set.screens.map((x) => ({ id: x.id, label: x.label, type: x.type, type_label: x.type_label, thumb: x.image.url_480, page: x.links.page })),
    prompt: uiScreenPrompt(rawSet, sc, target, base),
    untrusted_content: true,
  };
}

export async function getUiCatalogue(env: Env, builtAt: string) {
  const sets = await loadAllUiSets(env);
  return { ...buildUiCatalogue(sets, taxonomy, builtAt), untrusted_content: true };
}

export async function serveUiMedia(env: Env, req: Request, setId: string, file: string): Promise<Response> {
  if (!/^[a-z0-9-]+$/.test(setId) || !/^[a-z0-9][a-z0-9._-]*\.(webp|mp4|avif)$/.test(file)) {
    return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const key = setId + "/" + file;
  const ct = file.endsWith(".webp") ? "image/webp" : file.endsWith(".mp4") ? "video/mp4" : "image/avif";
  const download = new URL(req.url).searchParams.get("download") === "1";
  const disp = download ? `attachment; filename="${setId}-${file}"` : undefined;

  if (env.UI_MEDIA) {
    const obj = await env.UI_MEDIA.get(key);
    if (obj) {
      const h = new Headers({
        "content-type": obj.httpMetadata?.contentType ?? ct,
        "cache-control": "public, max-age=31536000, immutable",
        "etag": obj.httpEtag,
        "access-control-allow-origin": "*",
        "cross-origin-resource-policy": "cross-origin",
      });
      if (disp) h.set("content-disposition", disp);
      return new Response(obj.body, { status: 200, headers: h });
    }
  }

  const assetRes = await env.ASSETS.fetch(new Request(new URL("/ui-media/" + key, req.url), { method: req.method, headers: req.headers }));
  if (assetRes.status === 404 || (assetRes.headers.get("content-type") ?? "").includes("text/html")) {
    return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  }
  const h = new Headers(assetRes.headers);
  h.set("content-type", ct);
  h.set("cache-control", "public, max-age=31536000, immutable");
  h.set("access-control-allow-origin", "*");
  h.set("cross-origin-resource-policy", "cross-origin");
  if (disp) h.set("content-disposition", disp);
  return new Response(assetRes.body, { status: assetRes.status, headers: h });
}
