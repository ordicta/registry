import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { staticCheck, extractLinks } from "../scripts/contrib/link-safety.ts";
import { checkText } from "../scripts/contrib/markup-safety.ts";
import { classify } from "../scripts/contrib/path-guard.ts";

test("link safety: accepts plain https links to known sources", () => {
  for (const u of ["https://github.com/mackron/miniaudio/blob/877ea4a7c2601c7b0f2a44e83dfac42e6470fea6/miniaudio.h", "https://arxiv.org/abs/1709.00084", "https://web.archive.org/web/20191230132848/http://www.1024cores.net:80/home/lock-free-algorithms/queues/bounded-mpmc-queue"]) assert.equal(staticCheck(u), null, u);
});

test("link safety: blocks unsafe links", () => {
  const bad: [string, RegExp][] = [
    ["http://example.com/page", /https/],
    ["https://bit.ly/abc", /shortener/],
    ["https://192.168.0.1/x", /IP address/],
    ["https://127.0.0.1/", /IP address/],
    ["https://xn--githb-j1a.com/x", /punycode/],
    ["javascript:alert(1)", /unsafe scheme/],
    ["data:text/html;base64,PHNjcmlwdD4=", /unsafe scheme/],
    ["https://example.com/tool.exe", /executable/],
    ["https://example.com/src.zip", /archive/],
    ["https://user:pw@example.com/", /credentials/],
  ];
  for (const [u, re] of bad) { const r = staticCheck(u); assert.ok(r && re.test(r), u + " -> " + r); }
});

test("link safety: finds links in markdown, yaml and html, including unsafe schemes", () => {
  const text = readFileSync("tests/fixtures/contrib/links.md", "utf8");
  const links = extractLinks(text);
  assert.ok(links.includes("https://arxiv.org/abs/1709.00084"));
  assert.ok(links.some((l) => l.startsWith("javascript:")));
  assert.ok(links.some((l) => l.startsWith("https://bit.ly/")));
});

test("markup safety: rejects scripts, handlers, foreignObject and external hrefs in SVG", () => {
  const bad = readFileSync("tests/fixtures/contrib/bad.svg", "utf8");
  const reasons = checkText("bad.svg", bad).map((p) => p.reason).join(" | ");
  for (const re of [/script/, /foreignObject/, /event handler/, /outside itself/]) assert.match(reasons, re);
  const good = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><title>Fine</title><desc>A plain diagram</desc><use href="#a"/></svg>';
  assert.deepEqual(checkText("good.svg", good), []);
});

test("markup safety: rejects raw iframes, handlers and javascript links in markdown, but allows them inside inline code", () => {
  assert.ok(checkText("a.md", "hello <iframe src=\"https://x.example\"></iframe>").length);
  assert.ok(checkText("a.md", "<div onclick=\"x()\">y</div>").length);
  assert.ok(checkText("a.md", "[click](javascript:alert(1))").length);
  assert.ok(checkText("a.md", "![pic](https://tracker.example/p.png)").length);
  assert.deepEqual(checkText("a.md", "Write \x60<iframe>\x60 only inside code."), []);
});

test("path guard: content-only changes pass, anything else needs a maintainer", () => {
  assert.equal(classify([{ status: "A", file: "content/cards/ai/new-card.md" }, { status: "M", file: "content/changelog.yaml" }]).contentOnly, true);
  const c = classify([{ status: "M", file: "content/cards/ai/new-card.md" }, { status: "M", file: ".github/workflows/ci.yml" }]);
  assert.equal(c.contentOnly, false); assert.equal(c.outside.length, 1);
  assert.equal(classify([{ status: "A", file: "content/cards/ai/odd.exe" }]).odd.length, 1);
});
