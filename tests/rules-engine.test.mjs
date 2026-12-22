import test from "node:test";
import assert from "node:assert/strict";
import { check, cleanAnswers, judge, matchAll } from "../src/kit/rules-engine.js";
import { readJson, FARMER } from "./helpers.mjs";

const central = (await readJson("central", "schemes.json")).schemes;
const karnataka = (await readJson("karnataka", "schemes.json")).schemes;
const desks = [
  { id: "central", label: "Central Farm Schemes Desk", network_url: "http://127.0.0.1:8081/central_scheme_desk", schemes: central },
  { id: "karnataka", label: "Karnataka Raitha Schemes Desk", network_url: "http://[::1]:8082/karnataka_scheme_desk", schemes: karnataka },
];
const byId = (id) => [...central, ...karnataka].find((s) => s.id === id);

test("a single condition is true, false or unknown", () => {
  assert.equal(check({ field: "age", op: "lte", value: 40 }, { age: 34 }), true);
  assert.equal(check({ field: "age", op: "lte", value: 40 }, { age: 45 }), false);
  assert.equal(check({ field: "age", op: "lte", value: 40 }, {}), null);
});

test("PM-KISAN: eligible for a small owner, not for a tax payer", () => {
  assert.equal(judge(byId("pm-kisan"), FARMER).status, "eligible");
  const r = judge(byId("pm-kisan"), { ...FARMER, income_tax_payer: true });
  assert.equal(r.status, "not_eligible");
  assert.ok(r.failed.length > 0, "says which rule failed");
});

test("a missing answer makes a scheme 'maybe' and names the question", () => {
  const r = judge(byId("pm-kisan"), { farmer_type: "owner" });
  assert.equal(r.status, "maybe");
  assert.ok(r.needs.length > 0);
});

test("answers in Kannada come back with Kannada names", () => {
  const r = judge(byId("pm-kisan"), FARMER, "kn");
  assert.notEqual(r.name, byId("pm-kisan").name.en);
  assert.equal(r.name, byId("pm-kisan").name.kn);
});

test("matchAll over both desks: the reference farmer", () => {
  const m = matchAll(desks, FARMER);
  const eligible = m.results.filter((r) => r.status === "eligible").map((r) => r.id).sort();
  assert.deepEqual(eligible, ["kcc", "pm-kisan", "pm-kisan-maandhan"]);
  assert.equal(m.yearly_rs, 6000);
  assert.equal(m.results.length, 17);
  assert.ok(m.next_question, "asks one more question");
  assert.ok(m.results.every((r) => r.desk && r.desk.network_url), "each result names its desk");
});

test("cleanAnswers refuses unknown fields and values out of range", () => {
  const { answers, rejected } = cleanAnswers({ age: 34, land_acres: -3, aadhaar: "1234", farmer_type: "pirate" });
  assert.equal(answers.age, 34);
  assert.ok(!("aadhaar" in answers));
  assert.ok(rejected.length >= 2);
});

test("null clears an answer", () => {
  const { answers } = cleanAnswers({ age: null });
  assert.equal(answers.age, null);
});
