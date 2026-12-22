// A scheme desk's catalog, application book and shared actions.
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DIST } from "./helpers.mjs";

const mod = (site, file) => import(pathToFileURL(path.join(DIST, site, file)).href);
const { DeskCatalog } = await mod("central", "js/desk-catalog.js");
const { ApplicationBook } = await mod("central", "js/application-book.js");

class Memory {
  constructor() {
    this.map = new Map();
  }
  getItem(k) {
    return this.map.get(k) ?? null;
  }
  setItem(k, v) {
    this.map.set(k, String(v));
  }
}

test("catalog lists, filters and reads schemes in four languages", () => {
  const c = new DeskCatalog();
  assert.equal(DeskCatalog.ids().length, 11);
  const all = c.list({});
  assert.ok(Array.isArray(all.schemes ?? all));
  const kn = c.get({ id: "pm-kisan", language: "kn" });
  assert.ok(JSON.stringify(kn).length > 50);
  assert.equal(c.scheme("nope"), undefined);
});

test("application book: checks details, gives a demo reference, keeps it locally", () => {
  const storage = new Memory();
  const book = new ApplicationBook(storage, () => 0.5, () => new Date("2027-01-05T10:00:00Z"));
  assert.ok(book.problem({ scheme_id: "nope" }));
  const bad = book.detailErrors({ scheme_id: "pm-kisan" }, { name: "A", mobile: "12345", village: "" });
  assert.deepEqual(Object.keys(bad).sort(), ["mobile", "name", "village"]);
  assert.deepEqual(book.detailErrors({ scheme_id: "pm-kisan" }, { name: "Ravi Kumar", mobile: "98450 12345", village: "Hosur" }), {});
  const r = book.submit({ scheme_id: "pm-kisan" }, { name: "Ravi Kumar", mobile: "9845012345", village: "Hosur" });
  assert.match(r.reference, /^GOI-DEMO-[A-Z0-9]{6}$/);
  assert.ok(!JSON.stringify(r).includes("9845012345"), "the result for the assistant has no visitor details");
  assert.ok(!JSON.stringify(r).includes("Ravi"));
  const rows = book.list();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].mobile_last4, "2345", "only the last four digits are kept");
});

test("karnataka desk uses its own prefix", async () => {
  const { ApplicationBook: KaBook } = await mod("karnataka", "js/application-book.js");
  const r = new KaBook(new Memory()).submit({ scheme_id: "krishi-bhagya" }, { name: "Lakshmi", mobile: "9900112233", village: "Gadag" });
  assert.match(r.reference, /^KA-DEMO-/);
});

const ALLOWED = new Set(["type", "properties", "required", "additionalProperties", "items", "enum", "minimum", "maximum", "minLength", "maxLength", "minItems", "maxItems", "format", "title", "description", "default"]);
function keywords(schema, at, bad) {
  if (!schema || typeof schema !== "object") return;
  for (const [k, v] of Object.entries(schema)) {
    if (!ALLOWED.has(k) && !k.startsWith("x-")) bad.push(`${at}.${k}`);
    if (k === "additionalProperties" && v !== false) bad.push(`${at}.additionalProperties must be false`);
  }
  for (const [k, v] of Object.entries(schema.properties ?? {})) keywords(v, `${at}.${k}`, bad);
  if (schema.items) keywords(schema.items, `${at}[]`, bad);
}

async function registered(site, file) {
  const defs = [];
  (await mod(site, file)).registerActions({ register: (d) => defs.push(d) });
  return defs;
}

test("every action uses only the runtime's schema keywords and a valid effect", async () => {
  const bad = [];
  for (const [site, file] of [["mitra", "site-actions.js"], ["mitra", "bridge/bridge-actions.js"], ["central", "site-actions.js"], ["central", "bridge/bridge-actions.js"], ["karnataka", "bridge/bridge-actions.js"]]) {
    for (const d of await registered(site, file)) {
      assert.ok(["read", "write", "irreversible"].includes(d.effect), `${site} ${d.name} effect`);
      keywords(d.inputSchema, `${site}:${d.name}`, bad);
    }
  }
  assert.deepEqual(bad, []);
});

test("desk bridge: reads open to all, applications only for Yojana Mitra, in the desk's window", async () => {
  const defs = await registered("central", "bridge/bridge-actions.js");
  const apply = defs.find((d) => d.name === "start_application");
  assert.equal(apply.effect, "irreversible");
  assert.equal(apply.availability, "bridge");
  assert.deepEqual(apply.callerOrigins, ["http://localhost:8080"]);
  assert.ok(apply.confirmsInWindow);
  assert.deepEqual(Object.keys(apply.inputSchema.properties), ["scheme_id"], "the caller sends only a scheme id");
  for (const d of defs.filter((x) => x.effect === "read")) {
    assert.deepEqual(d.callerOrigins, ["*"]);
  }
});
