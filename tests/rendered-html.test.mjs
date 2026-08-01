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

test("renders the complete public portfolio experience", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>AI SOC Copilot — Security Engineering Project<\/title>/i);
  assert.match(html, /I built an AI SOC copilot/);
  assert.match(html, /Launch guided investigation/);
  assert.match(html, /AI IS NOT ALLOWED TO/);
  assert.match(html, /KNOWN MISS · EVAL-25/);
  assert.match(html, /Synthetic telemetry only/);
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
  const [content, page] = await Promise.all([
    readFile(new URL("app/content.ts", root), "utf8"),
    readFile(new URL("app/page.tsx", root), "utf8"),
  ]);
  assert.equal((content.match(/short: "/g) ?? []).length, 8);
  assert.equal((content.match(/id: "/g) ?? []).length, 4);
  assert.match(page, /No uploads, credentials, external model calls or AWS execution/);
  assert.match(content, /Human accountability · separate executor/);
  assert.match(page, /No live AWS write, model call or production-telemetry validation/);
});
