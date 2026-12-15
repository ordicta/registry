// After a new deploy, a page that is still running the previous version's main script (kept in memory, restored from the
// back/forward cache, or served from an in-app browser cache) asks for route files by their old hashed names. Those files
// are gone, so the import fails. Reloading once fetches the current version and the page works again.

export const RELOAD_KEY = "registry:chunk-reload";
// A second failure within this window means reloading did not help, so show the error instead of reloading again.
export const RELOAD_WINDOW_MS = 30_000;

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** True when an error comes from a script file that failed to load, rather than from the page's own code. */
export function isChunkLoadError(e: unknown): boolean {
  const msg = typeof e === "string" ? e : String((e as { message?: unknown } | null)?.message ?? "");
  return /Importing a module script failed|Failed to fetch dynamically imported module|error loading dynamically imported module|Unable to preload CSS|is not a valid JavaScript MIME type|Expected a JavaScript(-or-Wasm)? module script|Failed to load module script/i.test(msg);
}

/**
 * Decides whether to reload, and records the attempt. Reloads at most once per RELOAD_WINDOW_MS, so a file that is
 * really missing cannot cause a reload loop. Without storage (private mode with storage blocked) it never reloads.
 */
export function shouldReload(store: Store | null | undefined, now: number): boolean {
  if (!store) return false;
  try {
    const last = Number(store.getItem(RELOAD_KEY));
    if (last && now - last < RELOAD_WINDOW_MS && now >= last) return false;
    store.setItem(RELOAD_KEY, String(now));
    // Confirm the write stuck, otherwise the guard could not stop a loop.
    return store.getItem(RELOAD_KEY) === String(now);
  } catch { return false; }
}

function session(): Store | null { try { return window.sessionStorage; } catch { return null; } }

/** Reloads the page once if the error is a failed script load. Returns true when a reload was started. */
export function reloadForChunkError(e: unknown): boolean {
  if (!isChunkLoadError(e)) return false;
  if (!shouldReload(session(), Date.now())) return false;
  location.reload();
  return true;
}

/** Called after a page renders normally, so a later deploy can trigger a fresh reload. Keeps the guard during the window. */
export function noteLoaded(): void {
  const s = session(); if (!s) return;
  try { const last = Number(s.getItem(RELOAD_KEY)); if (last && Date.now() - last >= RELOAD_WINDOW_MS) s.removeItem(RELOAD_KEY); } catch { /* storage blocked */ }
}

/** Manual reload from the error page: clears the guard so the button always tries again. */
export function reloadNow(): void {
  try { session()?.removeItem(RELOAD_KEY); } catch { /* storage blocked */ }
  location.reload();
}

/** Catches failed preloads and imports that no page code awaits. */
export function installChunkReload(): void {
  window.addEventListener("vite:preloadError", (ev) => { if (reloadForChunkError((ev as Event & { payload?: unknown }).payload ?? new Error("Failed to fetch dynamically imported module"))) ev.preventDefault(); });
  window.addEventListener("unhandledrejection", (ev) => { if (reloadForChunkError(ev.reason)) ev.preventDefault(); });
}
