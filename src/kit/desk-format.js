// The Yojana Desk rules format (yojana-desk/v1): what a scheme desk publishes so that any
// citizen assistant can check eligibility in the visitor's own browser.
// validateDesk() is used by the citizen site before it trusts a desk, by the build, and by
// the kit's command-line validator (validate-desk.mjs).
import { QUESTIONS, questionById } from "./questions.js";

export const FORMAT = "yojana-desk/v1";
export const LANGS = ["en", "kn", "hi", "mr"];
export const OPS = ["eq", "in", "lte", "gte", "is_true", "is_false"];
const ID = /^[a-z0-9][a-z0-9-]{1,48}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Check that a value has a non-empty string for every language.
 *
 * :param value: The text object.
 * :param where: Where it is, for the error message.
 * :param errors: The list to add problems to.
 */
function text(value, where, errors) {
  if (!value || typeof value !== "object") {
    errors.push(`${where}: must be an object with ${LANGS.join(", ")} texts.`);
    return;
  }
  for (const l of LANGS) {
    if (typeof value[l] !== "string" || !value[l].trim()) {
      errors.push(`${where}.${l}: missing text.`);
    }
  }
}

/**
 * Check that a URL is https.
 *
 * :param value: The URL.
 * :param where: Where it is.
 * :param errors: The list to add problems to.
 */
function https(value, where, errors) {
  try {
    if (new URL(value).protocol !== "https:") {
      errors.push(`${where}: must be an https URL.`);
    }
  } catch {
    errors.push(`${where}: not a URL.`);
  }
}

/**
 * Check one condition against the shared question vocabulary.
 *
 * :param c: {field, op, value}.
 * :param where: Where it is.
 * :param errors: The list to add problems to.
 */
function condition(c, where, errors) {
  const q = questionById(c.field);
  if (!q) {
    errors.push(`${where}.field: "${c.field}" is not a shared question (${QUESTIONS.map((x) => x.id).join(", ")}).`);
    return;
  }
  if (!OPS.includes(c.op)) {
    errors.push(`${where}.op: "${c.op}" is not one of ${OPS.join(", ")}.`);
    return;
  }
  if ((c.op === "is_true" || c.op === "is_false") && q.type !== "yesno") {
    errors.push(`${where}: ${c.op} needs a yes/no question, and ${c.field} is ${q.type}.`);
  }
  if ((c.op === "lte" || c.op === "gte") && typeof c.value !== "number") {
    errors.push(`${where}.value: ${c.op} needs a number.`);
  }
  if (c.op === "in" && !Array.isArray(c.value)) {
    errors.push(`${where}.value: "in" needs a list.`);
  }
  if ((c.op === "eq" || c.op === "in") && q.options) {
    const values = c.op === "in" ? c.value ?? [] : [c.value];
    for (const v of values) {
      if (!q.options.some((o) => o.value === v)) {
        errors.push(`${where}.value: ${JSON.stringify(v)} is not an answer to ${c.field}.`);
      }
    }
  }
}

/**
 * Validate a desk's rules file.
 *
 * :param doc: The parsed JSON.
 * :return: {ok, errors: [string], schemes: number}.
 */
export function validateDesk(doc) {
  const errors = [];
  if (!doc || typeof doc !== "object") {
    return { ok: false, errors: ["The file must be a JSON object."], schemes: 0 };
  }
  if (doc.format !== FORMAT) {
    errors.push(`format: must be "${FORMAT}".`);
  }
  if (!doc.desk || !ID.test(doc.desk.id ?? "")) {
    errors.push("desk.id: a short lowercase id is required.");
  }
  text(doc.desk?.name, "desk.name", errors);
  if (typeof doc.desk?.official !== "boolean") {
    errors.push("desk.official: say true only if a government office publishes this desk.");
  }
  if (!DATE.test(doc.updated ?? "")) {
    errors.push("updated: a YYYY-MM-DD date is required.");
  }
  if (!Array.isArray(doc.schemes) || doc.schemes.length === 0) {
    errors.push("schemes: at least one scheme is required.");
    return { ok: false, errors, schemes: 0 };
  }
  const seen = new Set();
  doc.schemes.forEach((s, i) => {
    const at = `schemes[${i}]${s?.id ? ` (${s.id})` : ""}`;
    if (!ID.test(s?.id ?? "")) {
      errors.push(`${at}.id: a short lowercase id is required.`);
    } else if (seen.has(s.id)) {
      errors.push(`${at}.id: duplicate id.`);
    }
    seen.add(s?.id);
    if (!Array.isArray(s?.tags) || s.tags.length === 0) {
      errors.push(`${at}.tags: at least one tag is required.`);
    }
    text(s?.name, `${at}.name`, errors);
    text(s?.benefit, `${at}.benefit`, errors);
    if (!Array.isArray(s?.rules) || s.rules.length === 0) {
      errors.push(`${at}.rules: at least one rule is required.`);
    } else {
      s.rules.forEach((r, j) => {
        const rw = `${at}.rules[${j}]`;
        text(r.text, `${rw}.text`, errors);
        if (r.any) {
          if (!Array.isArray(r.any) || r.any.length < 2) {
            errors.push(`${rw}.any: needs two or more conditions.`);
          } else {
            r.any.forEach((c, k) => condition(c, `${rw}.any[${k}]`, errors));
          }
        } else {
          condition(r, rw, errors);
        }
      });
    }
    if (!Array.isArray(s?.documents)) {
      errors.push(`${at}.documents: a list is required.`);
    } else {
      s.documents.forEach((d, j) => text(d, `${at}.documents[${j}]`, errors));
    }
    text(s?.apply, `${at}.apply`, errors);
    https(s?.apply?.url, `${at}.apply.url`, errors);
    https(s?.source?.url, `${at}.source.url`, errors);
    if (!DATE.test(s?.source?.checked ?? "")) {
      errors.push(`${at}.source.checked: the YYYY-MM-DD date the official page was read.`);
    }
    if (s?.cash_per_year !== undefined && !(Number.isInteger(s.cash_per_year) && s.cash_per_year >= 0)) {
      errors.push(`${at}.cash_per_year: a whole number of rupees.`);
    }
  });
  return { ok: errors.length === 0, errors, schemes: doc.schemes.length };
}

/**
 * Hash text with SHA-256, as lowercase hex. Works in browsers and in Node 22+.
 *
 * :param value: The text.
 * :return: A promise of the hex digest.
 */
export async function sha256Hex(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
