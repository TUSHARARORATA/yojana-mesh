// Scheme rules engine. Plain code, no model: it decides eligibility from a desk's
// published rules and the visitor's answers, which never leave the browser.
// Ported from Yojane Mitra's matcher (Dec 2026, same author) and made desk-aware.
import { QUESTIONS, questionById } from "./questions.js";

export const LANGS = ["en", "kn", "hi", "mr"];

/**
 * Pick a supported language code.
 *
 * :param value: Any value.
 * :return: "en", "kn", "hi" or "mr".
 */
export function lang(value) {
  return LANGS.includes(value) ? value : "en";
}

/**
 * Check one condition against the answers.
 *
 * :param condition: {field, op, value}.
 * :param answers: The visitor's answers by question id.
 * :return: true (passes), false (fails) or null (not answered yet).
 */
export function check(condition, answers) {
  const v = answers[condition.field];
  if (v === undefined || v === null || v === "") {
    return null;
  }
  switch (condition.op) {
    case "eq": return v === condition.value;
    case "in": return condition.value.includes(v);
    case "lte": return Number(v) <= Number(condition.value);
    case "gte": return Number(v) >= Number(condition.value);
    case "is_true": return v === true;
    case "is_false": return v === false;
    default: throw new Error(`Unknown rule operator "${condition.op}".`);
  }
}

/**
 * Evaluate one official rule, which is one condition or "any of" several.
 *
 * :param rule: The rule.
 * :param answers: The visitor's answers.
 * :return: {ok: true|false|null, needs: [question ids still unanswered]}.
 */
export function evaluate(rule, answers) {
  const parts = rule.any ?? [rule];
  const verdicts = parts.map((c) => check(c, answers));
  const needs = parts.filter((_, i) => verdicts[i] === null).map((c) => c.field);
  if (rule.any) {
    if (verdicts.includes(true)) {
      return { ok: true, needs: [] };
    }
    return { ok: verdicts.includes(null) ? null : false, needs };
  }
  return { ok: verdicts[0], needs };
}

/**
 * Judge one scheme for one visitor.
 *
 * :param scheme: The scheme record from a desk's rules file.
 * :param answers: The visitor's answers.
 * :param language: Language code for the texts.
 * :return: {id, status, name, benefit, reasons, failed, needs, documents, apply, source, cash_per_year}.
 *   status is "eligible", "maybe" (more answers needed), "other" (eligible but not a need the
 *   visitor picked) or "not_eligible".
 */
export function judge(scheme, answers, language = "en") {
  const l = lang(language);
  const reasons = [];
  const needs = new Set();
  let status = "eligible";
  let failed = null;
  for (const rule of scheme.rules) {
    const { ok, needs: n } = evaluate(rule, answers);
    reasons.push({ ok, text: rule.text[l] });
    if (ok === false) {
      status = "not_eligible";
      failed = rule.text[l];
      break;
    }
    if (ok === null) {
      status = "maybe";
      n.forEach((f) => needs.add(f));
    }
  }
  const wants = answers.interests ?? [];
  if (status === "eligible" && scheme.gate && !scheme.gate.some((g) => wants.includes(g))) {
    status = "other";
  }
  return {
    id: scheme.id,
    status,
    name: scheme.name[l],
    benefit: scheme.benefit[l],
    reasons,
    failed,
    needs: status === "maybe" ? [...needs] : [],
    documents: scheme.documents.map((d) => d[l]),
    apply: { text: scheme.apply[l], url: scheme.apply.url },
    source: scheme.source,
    cash_per_year: scheme.cash_per_year ?? 0,
    already: (answers.already ?? []).includes(scheme.id),
  };
}

const RANK = { eligible: 0, maybe: 1, other: 2, not_eligible: 3 };

/**
 * Judge every scheme of every desk, best matches first.
 *
 * :param desks: [{id, label, origin, schemes}] desks whose rules were fetched and verified.
 * :param answers: The visitor's answers.
 * :param language: Language code.
 * :return: {results, counts, yearly_rs, next_question}.
 */
export function matchAll(desks, answers, language = "en") {
  const wants = new Set(answers.interests ?? []);
  const rows = [];
  let i = 0;
  for (const desk of desks) {
    for (const scheme of desk.schemes) {
      const r = judge(scheme, answers, language);
      r.desk = { id: desk.id, label: desk.label, names: desk.names, origin: desk.origin, network_url: desk.network_url };
      rows.push({ r, i: i++, hit: scheme.tags.some((t) => wants.has(t)) ? 0 : 1 });
    }
  }
  rows.sort((a, b) => RANK[a.r.status] - RANK[b.r.status] || a.hit - b.hit || a.i - b.i);
  const results = rows.map((x) => x.r);
  const counts = { eligible: 0, maybe: 0, other: 0, not_eligible: 0 };
  results.forEach((r) => counts[r.status]++);
  const yearly = results
    .filter((r) => (r.status === "eligible" || r.status === "other") && !r.already)
    .reduce((sum, r) => sum + r.cash_per_year, 0);
  const needed = new Set(results.flatMap((r) => r.needs));
  const next = QUESTIONS.find((q) => needed.has(q.id)) ?? null;
  return { results, counts, yearly_rs: yearly, next_question: next ? next.id : null };
}

/**
 * Keep only answers to known questions, with the right types. Anything else is dropped.
 *
 * :param raw: Answers by question id.
 * :return: {answers, rejected: [{field, reason}]}.
 */
export function cleanAnswers(raw) {
  const answers = {};
  const rejected = [];
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { answers, rejected: [{ field: "*", reason: "Answers must be an object." }] };
  }
  for (const [field, v] of Object.entries(raw)) {
    if (field === "already") {
      if (Array.isArray(v) && v.every((x) => typeof x === "string")) {
        answers.already = v;
      } else {
        rejected.push({ field, reason: "already must be a list of scheme ids." });
      }
      continue;
    }
    const q = questionById(field);
    if (!q) {
      rejected.push({ field, reason: "Not a question this site asks." });
      continue;
    }
    if (v === null) {
      answers[field] = null;
      continue;
    }
    if (q.type === "number") {
      const n = Number(v);
      if (Number.isFinite(n) && n >= (q.min ?? 0) && n <= (q.max ?? 1e9)) {
        answers[field] = n;
      } else {
        rejected.push({ field, reason: `Must be a number from ${q.min ?? 0} to ${q.max ?? 1e9}.` });
      }
    } else if (q.type === "yesno") {
      if (typeof v === "boolean") {
        answers[field] = v;
      } else {
        rejected.push({ field, reason: "Must be true or false." });
      }
    } else if (q.type === "multi") {
      const ok = Array.isArray(v) && v.every((x) => q.options.some((o) => o.value === x));
      if (ok) {
        answers[field] = v;
      } else {
        rejected.push({ field, reason: `Must be a list of: ${q.options.map((o) => o.value).join(", ")}.` });
      }
    } else if (q.options.some((o) => o.value === v)) {
      answers[field] = v;
    } else {
      rejected.push({ field, reason: `Must be one of: ${q.options.map((o) => JSON.stringify(o.value)).join(", ")}.` });
    }
  }
  return { answers, rejected };
}
