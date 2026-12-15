// Reload guard for pages left running an older version of the site after a deploy.
import { test } from "node:test";
import assert from "node:assert/strict";
import { isChunkLoadError, shouldReload, RELOAD_KEY, RELOAD_WINDOW_MS } from "../apps/web/src/chunkreload.ts";
import { cursorOffset } from "../apps/api/src/cursor.ts";

function memStore() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); }, m };
}

test("recognises script load failures from WebKit, Chromium and Firefox", () => {
  for (const msg of [
    "Importing a module script failed.",
    "Failed to fetch dynamically imported module: https://registry.ordicta.com/assets/vocabplus-Qs7nciA6.js",
    "error loading dynamically imported module",
    "'text/html' is not a valid JavaScript MIME type for module script 'https://registry.ordicta.com/assets/vocabplus-Qs7nciA6.js'.",
    "Unable to preload CSS for /assets/style-BIUVbyn8.css",
  ]) assert.equal(isChunkLoadError(new TypeError(msg)), true, msg);
  for (const msg of ["no card with id x", "Failed to fetch", "Cannot read properties of undefined"]) assert.equal(isChunkLoadError(new Error(msg)), false, msg);
  assert.equal(isChunkLoadError(undefined), false);
});

test("reload guard allows one reload, blocks a loop, and allows again after the window", () => {
  const s = memStore();
  const t0 = 1_000_000;
  assert.equal(shouldReload(s, t0), true, "first failure reloads");
  assert.equal(s.getItem(RELOAD_KEY), String(t0));
  assert.equal(shouldReload(s, t0 + 1500), false, "a failure right after the reload does not reload again");
  assert.equal(shouldReload(s, t0 + RELOAD_WINDOW_MS - 1), false);
  assert.equal(shouldReload(s, t0 + RELOAD_WINDOW_MS + 1), true, "a later deploy can reload again");
});

test("reload guard never reloads when storage is missing or blocked", () => {
  assert.equal(shouldReload(null, Date.now()), false);
  const blocked = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); }, removeItem: () => {} };
  assert.equal(shouldReload(blocked, Date.now()), false);
  const silent = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  assert.equal(shouldReload(silent, Date.now()), false, "a write that does not stick cannot guard a loop");
});

test("list cursor: valid cursors give their offset, bad ones are a 400", () => {
  assert.equal(cursorOffset(undefined), 0);
  assert.equal(cursorOffset(btoa("40")), 40);
  for (const bad of ["!!!!", btoa("notanumber"), btoa("-5"), btoa("99999999999999999999"), btoa("1.5")]) {
    assert.throws(() => cursorOffset(bad), (e: any) => e.status === 400 && e.code === "E_BAD_CURSOR", bad);
  }
});
