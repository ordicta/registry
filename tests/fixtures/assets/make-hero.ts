// Writes hero.gltf, a small test asset made for the asset check tests: a 0.5 x 1.8 x 0.4 m box character with its
// origin at the bottom centre, one material named Body, a collision box named Hero-col and an animation named Idle.
// hero.report.json next to it is the Khronos glTF Validator 2.0.0-dev.3.10 report for this file.
import { writeFileSync } from "node:fs";
const hx = 0.25, hy = 1.8, hz = 0.2;
const pos = new Float32Array([-hx, 0, -hz, hx, 0, -hz, hx, hy, -hz, -hx, hy, -hz, -hx, 0, hz, hx, 0, hz, hx, hy, hz, -hx, hy, hz]);
const idx = new Uint16Array([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 3, 7, 6, 3, 6, 2, 0, 4, 7, 0, 7, 3, 1, 2, 6, 1, 6, 5]);
const times = new Float32Array([0, 1]), moves = new Float32Array([0, 0, 0, 0, 0.05, 0]);
const parts = [pos, idx, times, moves].map((a) => Buffer.from(a.buffer));
const pad = (b: Buffer) => Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]);
const padded = parts.map(pad); const offs: number[] = []; let o = 0; for (const p of padded) { offs.push(o); o += p.length; }
const bin = Buffer.concat(padded);
const gltf = {
  asset: { version: "2.0", generator: "subsystem-registry test fixture" }, scene: 0, scenes: [{ nodes: [0] }],
  nodes: [{ name: "Hero", mesh: 0, children: [1] }, { name: "Hero-col", mesh: 1 }],
  meshes: [{ name: "HeroBody", primitives: [{ attributes: { POSITION: 0 }, indices: 1, material: 0 }] }, { name: "HeroCollision", primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
  materials: [{ name: "Body", pbrMetallicRoughness: { baseColorFactor: [0.8, 0.5, 0.3, 1], metallicFactor: 0, roughnessFactor: 0.8 } }],
  animations: [{ name: "Idle", channels: [{ sampler: 0, target: { node: 0, path: "translation" } }], samplers: [{ input: 2, output: 3, interpolation: "LINEAR" }] }],
  buffers: [{ byteLength: bin.length, uri: "data:application/octet-stream;base64," + bin.toString("base64") }],
  bufferViews: [{ buffer: 0, byteOffset: offs[0], byteLength: parts[0].length, target: 34962 }, { buffer: 0, byteOffset: offs[1], byteLength: parts[1].length, target: 34963 }, { buffer: 0, byteOffset: offs[2], byteLength: parts[2].length }, { buffer: 0, byteOffset: offs[3], byteLength: parts[3].length }],
  accessors: [{ bufferView: 0, componentType: 5126, count: 8, type: "VEC3", min: [-hx, 0, -hz], max: [hx, hy, hz] }, { bufferView: 1, componentType: 5123, count: 36, type: "SCALAR" }, { bufferView: 2, componentType: 5126, count: 2, type: "SCALAR", min: [0], max: [1] }, { bufferView: 3, componentType: 5126, count: 2, type: "VEC3" }],
};
writeFileSync(new URL("./hero.gltf", import.meta.url), JSON.stringify(gltf, null, 1) + "\n");
