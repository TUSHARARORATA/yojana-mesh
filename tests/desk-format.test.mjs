import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { FORMAT, sha256Hex, validateDesk } from "../src/kit/desk-format.js";
import { readJson, ROOT, DIST } from "./helpers.mjs";

test("both published desks are valid yojana-desk/v1", async () => {
  for (const site of ["central", "karnataka"]) {
    const doc = await readJson(site, "schemes.json");
    const r = validateDesk(doc);
    assert.deepEqual(r.errors, [], site);
    assert.equal(doc.format, FORMAT);
    assert.equal(doc.desk.official, false, "the demo desks never claim to be official");
  }
});

test("validator catches the usual mistakes", async () => {
  const doc = structuredClone(await readJson("central", "schemes.json"));
  doc.schemes[0].rules[0].field = "shoe_size";
  doc.schemes[1].id = doc.schemes[2].id;
  doc.schemes[3].apply.url = "http://example.com";
  delete doc.desk.official;
  const r = validateDesk(doc);
  assert.equal(r.ok, false);
  const all = r.errors.join("\n");
  assert.match(all, /shoe_size|field/);
  assert.match(all, /duplicate id/);
  assert.match(all, /apply\.url/);
  assert.match(all, /desk\.official/);
});

test("sha256Hex matches a known digest", async () => {
  assert.equal(await sha256Hex("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});

test("validate-desk CLI: valid file exits 0 and prints the fingerprint", async () => {
  const out = execFileSync("node", ["src/kit/validate-desk.mjs", path.join(DIST, "central", "schemes.json")], { cwd: ROOT, encoding: "utf8" });
  const manifest = await readJson("central", "agent-manifest.json");
  assert.match(out, /^VALID/);
  assert.ok(out.includes(manifest.scheme_rules.sha256));
});

test("validate-desk CLI: broken file exits 1", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "desk-"));
  const file = path.join(dir, "schemes.json");
  writeFileSync(file, JSON.stringify({ format: FORMAT, schemes: [] }));
  assert.throws(() => execFileSync("node", ["src/kit/validate-desk.mjs", file], { cwd: ROOT, encoding: "utf8" }), (e) => e.status === 1 && /NOT VALID/.test(e.stdout));
});
