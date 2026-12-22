// The desk's demo application register. It keeps applications in this browser only
// (localStorage on the desk's own origin), so the desk page and the desk's application
// window see the same list. Nothing is sent to any government office.
import { DESK } from "./desk-data.js";
import { DeskCatalog } from "./desk-catalog.js";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export class ApplicationBook {
  /**
   * :param storage: A Storage-like object (getItem/setItem), or null for memory only.
   * :param random: A function giving numbers in [0, 1), for references.
   * :param now: A function giving the current Date.
   */
  constructor(storage = ApplicationBook.defaultStorage(), random = Math.random, now = () => new Date()) {
    this.storage = storage;
    this.random = random;
    this.now = now;
    this.memory = [];
    this.catalog = new DeskCatalog();
    this.key = `yojana-desk-${DESK.desk.id}-applications`;
  }

  /**
   * :return: localStorage when the browser allows it, else null.
   */
  static defaultStorage() {
    try {
      return globalThis.localStorage ?? null;
    } catch {
      return null;
    }
  }

  /**
   * :return: Every application started in this browser, newest first.
   */
  list() {
    if (!this.storage) {
      return [...this.memory];
    }
    try {
      const rows = JSON.parse(this.storage.getItem(this.key) || "[]");
      return Array.isArray(rows) ? rows : [];
    } catch {
      return [];
    }
  }

  /**
   * Check a request before anything is shown or saved.
   *
   * :param request: {scheme_id}.
   * :return: A reason the desk refuses it, or null.
   */
  problem(request) {
    if (!this.catalog.scheme(request?.scheme_id)) {
      return `This desk has no scheme "${request?.scheme_id}".`;
    }
    return null;
  }

  /**
   * Check the visitor's own details, as the page's form does.
   *
   * :param request: {scheme_id}.
   * :param details: {name, mobile, village}.
   * :return: {field: message}, empty when everything is fine.
   */
  detailErrors(request, details) {
    const errors = {};
    const problem = this.problem(request);
    if (problem) {
      errors.request = problem;
    }
    const name = String(details.name ?? "").trim();
    if (name.length < 2 || name.length > 80) {
      errors.name = "Type your full name (2 to 80 letters).";
    }
    const mobile = String(details.mobile ?? "").replace(/\s+/g, "");
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      errors.mobile = "Type a 10-digit Indian mobile number.";
    }
    const village = String(details.village ?? "").trim();
    if (village.length < 2 || village.length > 80) {
      errors.village = "Type your village or town.";
    }
    return errors;
  }

  /**
   * Save an application and give its acknowledgement.
   *
   * :param request: {scheme_id}.
   * :param details: {name, mobile, village}, already checked.
   * :return: {reference, scheme_id, scheme, summary, created}.
   */
  submit(request, details) {
    const scheme = this.catalog.scheme(request.scheme_id);
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += ALPHABET[Math.floor(this.random() * ALPHABET.length)];
    }
    const reference = `${DESK.desk.ref_prefix}-DEMO-${code}`;
    const created = this.now().toISOString();
    const row = {
      reference,
      scheme_id: scheme.id,
      scheme: scheme.name.en,
      // Kept on this desk's own origin, in this browser, so the visitor can see it on
      // the desk page. It never goes back to the assistant that asked.
      name: String(details.name).trim(),
      mobile_last4: String(details.mobile).replace(/\s+/g, "").slice(-4),
      village: String(details.village).trim(),
      created,
      status: "Received (demo)",
    };
    const rows = [row, ...this.list()];
    if (this.storage) {
      this.storage.setItem(this.key, JSON.stringify(rows.slice(0, 50)));
    } else {
      this.memory = rows;
    }
    return {
      reference,
      scheme_id: scheme.id,
      scheme: scheme.name.en,
      summary: `Application started for ${scheme.name.en}. Documents to bring: ${scheme.documents.map((d) => d.en).join("; ")}.`,
      created,
    };
  }
}
