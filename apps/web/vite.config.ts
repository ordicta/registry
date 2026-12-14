import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
const here = (f: string) => fileURLToPath(new URL(f, import.meta.url));
// Three pages: the app shell (index) and two static pages (about, terms). Everything else is a client route served by index.html.
export default defineConfig({ build: { outDir: "dist", emptyOutDir: true, target: "es2022", rollupOptions: { input: { main: here("index.html"), about: here("about.html"), terms: here("terms.html") } } }, server: { proxy: { "/v1": "http://localhost:8787", "/cards": { target: "http://localhost:8787", bypass: (r) => (/\.(md|json)$/.test(r.url ?? "") ? undefined : "/index.html") } } } });
