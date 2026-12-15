// Small helpers shared by the tool pages (gaps, outcomes, budget, asset check, diagnosis, engines, level plan, editor compare).
import "./tools.css";
export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export type Toast = (t: string) => void;
export async function getJson(path: string) { const r = await fetch(path); const b = await r.json().catch(() => ({})); if (!r.ok) throw new Error(b?.error?.message ?? r.statusText); return b; }
export async function postJson(path: string, body: unknown) { const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); const b = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(b?.error?.message ?? r.statusText) as Error & { body?: any }; e.body = b; throw e; } return b; }
export async function copyText(text: string, toast: Toast, what = "Copied") { try { await navigator.clipboard.writeText(text); toast(what); } catch { toast("Copy failed. Use Download instead."); } }
export function download(name: string, text: string, type = "application/json") { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
export const head = (eyebrow: string, title: string, lede: string) => '<header class="page-head"><p class="eyebrow">' + esc(eyebrow) + '</p><h1>' + esc(title) + '</h1><p class="lede">' + esc(lede) + '</p></header>';
export const status = (cls: string, text: string) => '<span class="st st-' + esc(cls) + '">' + esc(text) + '</span>';
export const errText = (e: unknown) => { const b = (e as any)?.body?.error; return b?.issues?.length ? b.message + ": " + b.issues.map((i: any) => (i.field ? i.field + " " : "") + i.message).join("; ") : (e as Error).message; };
/** Reads a local file as text without sending it anywhere. */
export const readText = (f: File) => new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = () => no(r.error); r.readAsText(f); });
export const readBytes = (f: File) => new Promise<ArrayBuffer>((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result as ArrayBuffer); r.onerror = () => no(r.error); r.readAsArrayBuffer(f); });
