// Yojana Mitra's page logic, without a browser: consent gate, privacy, results.
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DIST, FARMER, fakeFetch } from "./helpers.mjs";

const { MitraPage } = await import(pathToFileURL(path.join(DIST, "mitra", "js", "mitra-page.js")).href);

function page(decision, log = []) {
  const p = new MitraPage(null, fakeFetch({}, log));
  const asked = [];
  if (decision) {
    p.askConsent = async (info) => {
      asked.push(info);
      return decision;
    };
  }
  p.setAnswers(FARMER);
  return { p, asked, log };
}

test("nothing is fetched before the visitor allows a desk", async () => {
  const { p, log } = page(null);
  const r = await p.checkSchemes({ ask: true });
  assert.equal(r.ok, false);
  assert.equal(log.length, 0);
  assert.equal(r.desks_skipped.length, 2);
});

test("declining a desk contacts nothing", async () => {
  const { p, asked, log } = page("deny");
  const r = await p.checkSchemes({ ask: true });
  assert.equal(asked.length, 2, "one consent card per desk");
  assert.equal(log.length, 0);
  assert.equal(r.ok, false);
  assert.ok(r.desks_skipped.every((d) => d.status === "declined"));
});

test("allowing both desks: verified rules decide, answers never leave", async () => {
  const { p, asked, log } = page("allow");
  const r = await p.checkSchemes({ ask: true });
  assert.equal(r.ok, true);
  assert.equal(asked.length, 2);
  assert.ok(asked.every((a) => /None of your answers/.test(a.requestText)));
  assert.match(r.decided_by, /Not by a model/);
  assert.deepEqual(r.can_apply.map((s) => s.id).sort(), ["kcc", "pm-kisan", "pm-kisan-maandhan"]);
  assert.equal(r.yearly_cash_rs_not_yet_claimed, 6000);
  assert.equal(r.desks_used.length, 2);
  for (const l of log) {
    assert.equal(new URL(l.url).search, "", "no query string");
    assert.equal(l.options.body, undefined, "no request body");
    assert.ok(!l.url.includes("34") && !l.url.includes("owner"));
  }
  // Second check uses what was already verified: no new cards.
  await p.checkSchemes({ ask: true });
  assert.equal(asked.length, 2);
});

test("the state shared with the model lists answered questions, not the answers", () => {
  const { p } = page(null);
  const s = JSON.stringify(p.getState());
  assert.ok(s.includes("land_acres"));
  assert.ok(!s.includes("food_processing"));
});

test("only one desk allowed: the other is reported as skipped", async () => {
  const { p } = page(null);
  p.askConsent = async (info) => (info.peerOrigin === "127.0.0.1:8081" ? "allow" : "deny");
  const r = await p.checkSchemes({ ask: true });
  assert.equal(r.ok, true);
  assert.equal(r.desks_used.length, 1);
  assert.equal(r.desks_skipped.length, 1);
});

test("setAnswers refuses invented fields", () => {
  const { p } = page(null);
  const r = p.setAnswers({ aadhaar_number: "x" });
  assert.equal(r.ok, false);
});
