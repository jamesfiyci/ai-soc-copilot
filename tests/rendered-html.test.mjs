import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("renders the complete public project experience", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>AI SOC Copilot — Security Engineering Project<\/title>/i);
  assert.match(html, /AI SOC Copilot that explains the evidence/);
  assert.match(html, /Watch how it works/);
  assert.match(html, /VISUAL EXPLAINER/);
  assert.match(html, /See the complete copilot process in two minutes/);
  assert.match(html, /Read the complete transcript/);
  assert.match(html, /LOCAL TELEMETRY LAB/);
  assert.match(html, /Upload telemetry JSON/);
  assert.match(html, /Browser-local processing/);
  assert.match(html, /AI IS NOT ALLOWED TO/);
  assert.match(html, /KNOWN MISS · EVAL-25/);
  assert.match(html, /REAL-WORLD-STYLE SYNTHETIC DATA/);
  assert.match(html, /PROJECT DOCUMENTATION/);
  assert.match(html, /Design decisions and operating boundaries/);
  assert.doesNotMatch(html, /react-loading-skeleton|Your site is taking shape/);
});

test("applies browser security boundaries", async () => {
  const response = await render();
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  assert.match(response.headers.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
  assert.match(response.headers.get("permissions-policy") ?? "", /camera=\(\)/);
});

test("keeps the teaching model complete and public-safe", async () => {
  const [content, page, telemetry, explainer] = await Promise.all([
    readFile(new URL("app/content.ts", root), "utf8"),
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/telemetry.ts", root), "utf8"),
    readFile(new URL("app/explainer.ts", root), "utf8"),
  ]);
  assert.equal((content.match(/short: "/g) ?? []).length, 8);
  assert.equal((content.match(/id: "/g) ?? []).length, 4);
  assert.match(page, /Uploaded JSON stays in browser memory/);
  assert.match(page, /MAX_FILE_BYTES = 1_000_000/);
  assert.match(telemetry, /A public demo bundle may contain at most 100 events/);
  assert.match(telemetry, /Deterministic weights · LLM cannot modify/);
  assert.equal((telemetry.match(/caseId: "REALISTIC-SYNTH-/g) ?? []).length, 3);
  assert.equal((explainer.match(/short: "/g) ?? []).length, 9);
  assert.match(explainer, /The governed decision loop/);
  assert.match(page, /speechSynthesis/);
  assert.match(content, /Human accountability · separate executor/);
  assert.match(page, /No live AWS write, model call or production-telemetry validation/);
});
