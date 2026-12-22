import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { loadDesk, splitNetworkUrl } from "../src/kit/desk-client.js";
import { CENTRAL, KARNATAKA, DIST, fakeFetch } from "./helpers.mjs";

test("splitNetworkUrl", () => {
  assert.deepEqual(splitNetworkUrl("https://a.example/x/central_scheme_desk"), { base: "https://a.example/x/", name: "central_scheme_desk", origin: "https://a.example" });
});

test("loads and verifies both desks, without credentials", async () => {
  const log = [];
  for (const [url, n] of [[CENTRAL, 11], [KARNATAKA, 6]]) {
    const r = await loadDesk(url, fakeFetch({}, log));
    assert.equal(r.ok, true, r.reason);
    assert.equal(r.desk.schemes.length, n);
    assert.match(r.desk.sha256, /^[0-9a-f]{64}$/);
  }
  assert.ok(log.every((l) => l.options.credentials === "omit"));
  assert.ok(log.every((l) => l.url.endsWith("agent-manifest.json") || l.url.endsWith("schemes.json")), "reads only public files");
});

test("a changed rules file is refused (fingerprint mismatch)", async () => {
  const text = await readFile(path.join(DIST, "central", "schemes.json"), "utf8");
  const tampered = text.replace('"value": 2', '"value": 200').replace("6000", "60000");
  assert.notEqual(tampered, text);
  const r = await loadDesk(CENTRAL, fakeFetch({ "http://127.0.0.1:8081/schemes.json": tampered }));
  assert.equal(r.ok, false);
  assert.match(r.reason, /fingerprint/);
});

test("a manifest without a pinned fingerprint is refused", async () => {
  const manifest = JSON.parse(await readFile(path.join(DIST, "central", "agent-manifest.json"), "utf8"));
  delete manifest.scheme_rules.sha256;
  const r = await loadDesk(CENTRAL, fakeFetch({ "http://127.0.0.1:8081/agent-manifest.json": JSON.stringify(manifest) }));
  assert.equal(r.ok, false);
  assert.match(r.reason, /fingerprint/);
});

test("an unknown network name or a dead host is refused", async () => {
  assert.equal((await loadDesk("http://127.0.0.1:8081/nope", fakeFetch())).ok, false);
  assert.equal((await loadDesk("https://gone.example/desk", fakeFetch())).ok, false);
  assert.equal((await loadDesk("not a url", fakeFetch())).ok, false);
});
