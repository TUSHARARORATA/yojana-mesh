// The built sites: manifests, pins, links, CORS headers and the agent networks.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { sha256Hex } from "../src/kit/desk-format.js";
import { DIST, readJson } from "./helpers.mjs";

test("each desk manifest pins the exact bytes of its rules file", async () => {
  for (const site of ["central", "karnataka"]) {
    const m = await readJson(site, "agent-manifest.json");
    const text = await readFile(path.join(DIST, site, "schemes.json"), "utf8");
    assert.equal(m.scheme_rules.format, "yojana-desk/v1");
    assert.equal(m.scheme_rules.sha256, await sha256Hex(text), site);
  }
});

test("Yojana Mitra is a two-agent network; only the liaison contacts desks", async () => {
  const net = await readJson("mitra", "yojana_mitra.network.json");
  const text = JSON.stringify(net);
  assert.ok(text.includes("mitra_assistant") && text.includes("desk_liaison"));
  const m = await readJson("mitra", "agent-manifest.json");
  assert.deepEqual(m.allowed_peers.sort(), ["http://127.0.0.1:8081", "http://[::1]:8082"].sort());
  assert.deepEqual(m.actions.agentTools.sort(), ["check_schemes", "get_mitra_state", "set_answers"]);
});

test("links.json names each site's own network; partners are named by URL in the network", async () => {
  for (const [site, network] of [["mitra", "yojana_mitra"], ["central", "central_scheme_desk"], ["karnataka", "karnataka_scheme_desk"]]) {
    const links = await readJson(site, "links.json");
    assert.equal(links.version, 1);
    assert.ok(network in links.networks, site);
  }
  const net = JSON.stringify(await readJson("mitra", "yojana_mitra.network.json"));
  assert.ok(net.includes("http://127.0.0.1:8081/central_scheme_desk") && net.includes("http://[::1]:8082/karnataka_scheme_desk"));
});

test("public agent files are served with CORS", async () => {
  for (const site of ["mitra", "central", "karnataka"]) {
    const headers = await readFile(path.join(DIST, site, "_headers"), "utf8");
    for (const file of ["/agent-manifest.json", "/links.json"]) {
      const block = headers.split(/\n(?=\/)/).find((b) => b.startsWith(file));
      assert.ok(block && /Access-Control-Allow-Origin: \*/.test(block), `${site} ${file}`);
    }
  }
});

test("no build output carries an API key", async () => {
  for (const site of ["mitra", "central", "karnataka"]) {
    for (const file of ["agent-manifest.json", "index.html", "site.js"]) {
      const text = await readFile(path.join(DIST, site, file), "utf8");
      assert.ok(!/sk-[A-Za-z0-9_-]{20}|api[_-]?key\s*[:=]\s*["'][A-Za-z0-9]{16}/i.test(text), `${site}/${file}`);
    }
  }
});

test("each page preloads its whole module graph, so it starts in one round of requests", async () => {
  for (const site of ["mitra", "central", "karnataka"]) {
    const html = await readFile(path.join(DIST, site, "index.html"), "utf8");
    for (const rel of ["runtime/index.js", "runtime/engine.js", "site-actions.js"]) {
      assert.ok(html.includes(`<link rel="modulepreload" href="./${rel}">`), `${site} ${rel}`);
    }
    assert.ok(!html.includes("sandbox-worker"), "the worker is not a page module");
    assert.ok(!html.includes("agent-runner.bundle"), "the optional 1.5 MB runner loads only when asked for");
  }
});
