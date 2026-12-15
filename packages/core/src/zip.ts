// A small ZIP writer (stored entries, no compression) that runs the same in the Worker, the browser and Node.
// Output is deterministic: entries keep their order and carry a fixed timestamp.
const TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export function crc32(data: Uint8Array) { let c = 0xffffffff; for (let i = 0; i < data.length; i++) c = TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

export interface ZipEntry { path: string; content: string | Uint8Array; }
const DOS_TIME = 0, DOS_DATE = (2026 - 1980) << 9 | 1 << 5 | 1; // 2026-01-01 00:00

/** Rejects absolute paths, parent references and odd characters, so an archive can never write outside its folder. */
export function safeZipPath(p: string) { return /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[A-Za-z0-9._\-/@+]{1,200}$/.test(p) && !p.endsWith("/"); }

export function zip(entries: ZipEntry[]): Uint8Array {
  const enc = new TextEncoder(); const parts: Uint8Array[] = []; const central: Uint8Array[] = []; let offset = 0;
  const seen = new Set<string>();
  for (const e of entries) {
    if (!safeZipPath(e.path)) throw new Error("unsafe path in archive: " + e.path);
    if (seen.has(e.path)) throw new Error("duplicate path in archive: " + e.path); seen.add(e.path);
    const name = enc.encode(e.path); const data = typeof e.content === "string" ? enc.encode(e.content) : e.content; const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true); local.setUint16(8, 0, true);
    local.setUint16(10, DOS_TIME, true); local.setUint16(12, DOS_DATE, true); local.setUint32(14, crc, true); local.setUint32(18, data.length, true); local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true); local.setUint16(28, 0, true);
    parts.push(new Uint8Array(local.buffer), name, data);
    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint16(8, 0x0800, true); cd.setUint16(10, 0, true);
    cd.setUint16(12, DOS_TIME, true); cd.setUint16(14, DOS_DATE, true); cd.setUint32(16, crc, true); cd.setUint32(20, data.length, true); cd.setUint32(24, data.length, true);
    cd.setUint16(28, name.length, true); cd.setUint16(30, 0, true); cd.setUint16(32, 0, true); cd.setUint16(34, 0, true); cd.setUint16(36, 0, true); cd.setUint32(38, 0, true); cd.setUint32(42, offset, true);
    central.push(new Uint8Array(cd.buffer), name);
    offset += 30 + name.length + data.length;
  }
  const cdSize = central.reduce((s, x) => s + x.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true); end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  const all = [...parts, ...central, new Uint8Array(end.buffer)]; const out = new Uint8Array(all.reduce((s, x) => s + x.length, 0)); let o = 0;
  for (const x of all) { out.set(x, o); o += x.length; }
  return out;
}

/** Lists the entries of a stored ZIP made by zip(). Used by tests and to check a download. */
export function unzipStored(buf: Uint8Array): { path: string; content: string }[] {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength); const dec = new TextDecoder(); const out: { path: string; content: string }[] = []; let o = 0;
  while (o + 4 <= buf.length && dv.getUint32(o, true) === 0x04034b50) {
    const size = dv.getUint32(o + 18, true), nl = dv.getUint16(o + 26, true), xl = dv.getUint16(o + 28, true), crc = dv.getUint32(o + 14, true);
    const path = dec.decode(buf.subarray(o + 30, o + 30 + nl)); const data = buf.subarray(o + 30 + nl + xl, o + 30 + nl + xl + size);
    if (crc32(data) !== crc) throw new Error("crc mismatch for " + path);
    out.push({ path, content: dec.decode(data) }); o += 30 + nl + xl + size;
  }
  return out;
}
