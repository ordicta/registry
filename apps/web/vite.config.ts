import { defineConfig } from "vite";
export default defineConfig({ build: { outDir: "dist", emptyOutDir: true, target: "es2022" }, server: { proxy: { "/v1": "http://localhost:8787", "/cards": { target: "http://localhost:8787", bypass: (r) => (/\.(md|json)$/.test(r.url ?? "") ? undefined : "/index.html") } } } });
