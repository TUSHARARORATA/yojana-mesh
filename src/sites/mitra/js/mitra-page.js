// Yojana Mitra's page: the visitor's answers (kept in this tab), the scheme desks it may
// read, and the results the rules engine decides. Site actions and the page's buttons call
// the same methods.
import { QUESTIONS, questionById } from "../kit/questions.js";
import { cleanAnswers, lang, matchAll } from "../kit/rules-engine.js";
import { loadDesk, splitNetworkUrl } from "../kit/desk-client.js";
import { KNOWN_DESKS } from "./mitra-data.js";
import { strings } from "./strings.js";

/**
 * The page and its state. One instance per page, at MitraPage.page.
 */
export class MitraPage {
  static page = null;

  /**
   * :param doc: The document, or null without a page (tests).
   * :param fetchImpl: fetch, or a stand-in for tests.
   */
  constructor(doc = globalThis.document ?? null, fetchImpl = globalThis.fetch?.bind(globalThis)) {
    this.doc = doc;
    this.fetchImpl = fetchImpl;
    this.language = "en";
    this.answers = {};
    this.allowedHosts = new Set();
    this.desks = KNOWN_DESKS.map((d) => MitraPage.deskEntry(d.network_url, d.names, d.url));
    this.last = null;
    // Set by site.js once the runtime has booted: shows the runtime's consent card.
    this.askConsent = null;
  }

  /**
   * :param networkUrl: The desk's network URL.
   * :param names: Its name by language, if known.
   * :param url: Its page, if known.
   * :return: A desk entry in the "not asked" state.
   */
  static deskEntry(networkUrl, names = null, url = null) {
    const where = splitNetworkUrl(networkUrl);
    const host = new URL(networkUrl).host;
    return {
      id: names ? null : host,
      names: names ?? { en: host, kn: host, hi: host, mr: host },
      network_url: networkUrl,
      url: url ?? where.base,
      host,
      status: "not_asked",
      reason: "",
      data: null,
    };
  }

  /**
   * :return: Interface strings in the page language.
   */
  get s() {
    return strings(this.language);
  }

  // ----- operations shared by the page and the site actions -----

  /**
   * What the assistant may know: which questions are answered (not the answers), what is
   * still unanswered, and each desk's state.
   *
   * :return: The state as plain data.
   */
  getState() {
    const l = this.language;
    const answered = QUESTIONS.filter((q) => this.answers[q.id] !== undefined && this.answers[q.id] !== null).map((q) => q.id);
    return {
      language: l,
      answered,
      unanswered: QUESTIONS.filter((q) => !answered.includes(q.id)).map((q) => q.id),
      desks: this.desks.map((d) => ({
        name: d.names.en,
        host: d.host,
        network_url: d.network_url,
        status: d.status,
        schemes: d.data?.schemes.length ?? 0,
        rules_sha256: d.data ? `${d.data.sha256.slice(0, 16)}…` : "",
        reason: d.reason || undefined,
      })),
      last_check: this.last ? { counts: this.last.counts, yearly_rs: this.last.yearly_rs } : null,
      privacy: "Answers typed on the page are not returned here. They stay in this tab and never go to a desk.",
    };
  }

  /**
   * Set answers the visitor gave, after checking each against the shared questions.
   *
   * :param raw: Answers by question id; null clears one.
   * :return: {ok, set, rejected, unanswered}.
   */
  setAnswers(raw) {
    const { answers, rejected } = cleanAnswers(raw);
    for (const [k, v] of Object.entries(answers)) {
      if (v === null) {
        delete this.answers[k];
      } else {
        this.answers[k] = v;
      }
    }
    this.renderAnswers();
    return {
      ok: rejected.length === 0,
      set: Object.keys(answers),
      rejected,
      unanswered: QUESTIONS.filter((q) => this.answers[q.id] === undefined).map((q) => q.id),
    };
  }

  /**
   * Note that the visitor allowed contact with a host (the consent card or the Allow button).
   *
   * :param host: The desk's host, as the runtime's consent card names it.
   */
  allowHost(host) {
    this.allowedHosts.add(host);
  }

  /**
   * Read and verify one desk's rules, if the visitor allows it.
   *
   * :param desk: The desk entry.
   * :param ask: Whether to ask the visitor (consent card) when they have not allowed it yet.
   * :return: A promise of the desk entry.
   */
  async readDesk(desk, ask) {
    if (desk.status === "verified") {
      return desk;
    }
    if (!this.allowedHosts.has(desk.host)) {
      if (!ask || typeof this.askConsent !== "function") {
        desk.status = desk.status === "declined" ? "declined" : "not_asked";
        return desk;
      }
      const decision = await this.askConsent({
        kind: "rules",
        phase: "fetch",
        peerLabel: desk.names.en,
        peerOrigin: desk.host,
        requestText: "Read this desk's public scheme rules file. None of your answers are sent.",
        est: { totalTokens: 0, costText: "public file, no AI cost" },
      });
      if (decision !== "allow" && decision !== "always") {
        desk.status = "declined";
        desk.reason = "The visitor declined contact with this desk.";
        this.renderDesks();
        return desk;
      }
      this.allowHost(desk.host);
    }
    desk.status = "loading";
    this.renderDesks();
    const loaded = await loadDesk(desk.network_url, this.fetchImpl);
    if (loaded.ok) {
      desk.status = "verified";
      desk.reason = "";
      desk.data = loaded.desk;
      desk.names = loaded.desk.names;
    } else {
      desk.status = "refused";
      desk.reason = loaded.reason;
      desk.data = null;
    }
    this.renderDesks();
    return desk;
  }

  /**
   * Decide eligibility from every desk the visitor allows, in this browser.
   *
   * :param options: {ask: whether to show the consent card for desks not yet allowed}.
   * :return: A promise of a compact result for the assistant.
   */
  async checkSchemes(options = { ask: true }) {
    for (const desk of this.desks) {
      // One at a time: the consent cards are shown one by one.
      await this.readDesk(desk, options.ask);
    }
    const verified = this.desks.filter((d) => d.status === "verified").map((d) => d.data);
    const skipped = this.desks.filter((d) => d.status !== "verified").map((d) => ({
      desk: d.names.en,
      host: d.host,
      status: d.status,
      reason: d.reason || (d.status === "not_asked" ? "Not allowed yet: the visitor can press Allow on the desk card." : ""),
    }));
    if (!verified.length) {
      this.last = null;
      this.renderResults();
      return {
        ok: false,
        reason: "No desk's rules could be used, so nothing was decided.",
        desks_skipped: skipped,
      };
    }
    const m = matchAll(verified, this.answers, this.language);
    this.last = m;
    this.renderResults();
    const pick = (r) => ({ id: r.id, desk: r.desk.label, name: r.name, benefit: r.benefit });
    const next = m.next_question ? questionById(m.next_question) : null;
    return {
      ok: true,
      decided_by: "The rules engine in this browser, from each desk's published rules. Not by a model.",
      desks_used: verified.map((d) => ({ desk: d.label, host: new URL(d.network_url).host, schemes: d.schemes.length, rules_sha256: `${d.sha256.slice(0, 16)}…`, network_url: d.network_url })),
      desks_skipped: skipped,
      counts: m.counts,
      yearly_cash_rs_not_yet_claimed: m.yearly_rs,
      can_apply: m.results.filter((r) => r.status === "eligible").map((r) => ({ ...pick(r), already_gets: r.already || undefined })),
      need_more_answers: m.results.filter((r) => r.status === "maybe").map((r) => ({ ...pick(r), needs: r.needs })),
      also_open: m.results.filter((r) => r.status === "other").map((r) => ({ id: r.id, desk: r.desk.label, name: r.name })),
      not_for_now: m.results.filter((r) => r.status === "not_eligible").map((r) => ({ id: r.id, name: r.name, because: r.failed })),
      next_question: next ? {
        id: next.id,
        type: next.type,
        text: next.text[this.language],
        options: next.options?.map((o) => ({ value: o.value, label: o.label[this.language] })),
      } : null,
    };
  }

  /**
   * Add a desk by its network URL (any site publishing yojana-desk/v1 rules).
   *
   * :param networkUrl: The desk's network URL.
   * :return: {ok, reason?}.
   */
  addDesk(networkUrl) {
    let url;
    try {
      url = new URL(String(networkUrl).trim());
    } catch {
      return { ok: false, reason: "That is not a URL." };
    }
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.protocol !== "https:" && !local) {
      return { ok: false, reason: "A desk must use https." };
    }
    if (this.desks.some((d) => d.network_url === url.href)) {
      return { ok: false, reason: "That desk is already listed." };
    }
    this.desks.push(MitraPage.deskEntry(url.href));
    this.renderDesks();
    return { ok: true };
  }

  /**
   * Forget a desk's rules and permission, so it is asked again.
   *
   * :param host: The desk's host.
   */
  forgetDesk(host) {
    this.allowedHosts.delete(host);
    for (const d of this.desks.filter((x) => x.host === host)) {
      d.status = "not_asked";
      d.reason = "";
      d.data = null;
    }
    this.renderDesks();
  }

  /**
   * :param value: A language code.
   */
  setLanguage(value) {
    this.language = lang(value);
    this.render();
  }

  // ----- drawing -----

  el(tag, text = "", cls = "") {
    const e = this.doc.createElement(tag);
    if (text) {
      e.textContent = text;
    }
    if (cls) {
      e.className = cls;
    }
    return e;
  }

  render() {
    if (!this.doc?.querySelector) {
      return;
    }
    const s = this.s;
    this.doc.documentElement.lang = this.language;
    for (const node of this.doc.querySelectorAll("[data-t]")) {
      node.textContent = s[node.dataset.t] ?? node.textContent;
    }
    this.renderAnswers();
    this.renderDesks();
    this.renderResults();
  }

  renderAnswers() {
    const box = this.doc?.querySelector?.("#questions");
    if (!box) {
      return;
    }
    const l = this.language;
    const s = this.s;
    box.replaceChildren();
    for (const q of QUESTIONS) {
      const wrap = this.el("div", "", "field question");
      const id = `q-${q.id}`;
      const label = this.el("label", q.text[l]);
      label.htmlFor = id;
      wrap.append(label);
      const value = this.answers[q.id];
      if (q.type === "multi") {
        const group = this.el("fieldset", "", "multi");
        group.id = id;
        const legend = this.el("legend", q.text[l]);
        legend.className = "visually-hidden";
        group.append(legend);
        wrap.replaceChildren(this.el("span", q.text[l], "label"));
        for (const o of q.options) {
          const optLabel = this.el("label", "", "chip");
          const box2 = this.doc.createElement("input");
          box2.type = "checkbox";
          box2.value = o.value;
          box2.checked = (value ?? []).includes(o.value);
          box2.addEventListener("change", () => {
            const picked = [...group.querySelectorAll("input:checked")].map((x) => x.value);
            this.setAnswers({ [q.id]: picked });
          });
          optLabel.append(box2, ` ${o.label[l]}`);
          group.append(optLabel);
        }
        wrap.append(group);
      } else if (q.type === "number") {
        const input = this.doc.createElement("input");
        input.id = id;
        input.type = "number";
        input.inputMode = "decimal";
        input.min = q.min ?? 0;
        input.max = q.max ?? 1000;
        input.step = q.id === "land_acres" ? "0.25" : "1";
        input.value = value ?? "";
        input.addEventListener("change", () => {
          this.setAnswers({ [q.id]: input.value === "" ? null : Number(input.value) });
        });
        wrap.append(input);
      } else {
        const select = this.doc.createElement("select");
        select.id = id;
        const options = q.type === "yesno"
          ? [{ value: true, label: s.yes }, { value: false, label: s.no }]
          : q.options.map((o) => ({ value: o.value, label: o.label[l] }));
        const none = this.el("option", s.notSaid);
        none.value = "";
        select.append(none);
        options.forEach((o, i) => {
          const opt = this.el("option", o.label);
          opt.value = String(i);
          if (value !== undefined && value === o.value) {
            opt.selected = true;
          }
          select.append(opt);
        });
        select.addEventListener("change", () => {
          this.setAnswers({ [q.id]: select.value === "" ? null : options[Number(select.value)].value });
        });
        wrap.append(select);
      }
      if (q.hint) {
        wrap.append(this.el("small", q.hint[l], "hint"));
      }
      box.append(wrap);
    }
  }

  renderDesks() {
    const box = this.doc?.querySelector?.("#desk-list");
    if (!box) {
      return;
    }
    const s = this.s;
    box.replaceChildren();
    for (const d of this.desks) {
      const card = this.el("article", "", `desk desk-${d.status}`);
      const h = this.el("h3", d.names[this.language] ?? d.names.en);
      const host = this.el("p", d.host, "mono");
      const status = this.el("p", "", "desk-status");
      status.setAttribute("role", "status");
      const label = s[`st_${d.status}`] ?? d.status;
      status.textContent = d.status === "verified"
        ? `✓ ${label} · ${d.data.schemes.length} ${s.schemesN} · SHA-256 ${d.data.sha256.slice(0, 12)}…`
        : d.status === "refused" ? `✕ ${label}: ${d.reason}` : label;
      card.append(h, host, status);
      const actions = this.el("div", "", "row-actions");
      if (d.status !== "verified" && d.status !== "loading") {
        const allow = this.el("button", s.allow, "small");
        allow.type = "button";
        allow.addEventListener("click", async () => {
          this.allowHost(d.host);
          await this.readDesk(d, false);
          if (Object.keys(this.answers).length) {
            await this.checkSchemes({ ask: false });
          }
        });
        actions.append(allow);
      } else if (d.status === "verified") {
        const forget = this.el("button", s.forget, "small secondary");
        forget.type = "button";
        forget.addEventListener("click", () => this.forgetDesk(d.host));
        actions.append(forget);
      }
      const open = this.el("a", d.url.replace(/^https?:\/\//, "").replace(/\/$/, ""));
      open.href = d.url;
      open.target = "_blank";
      open.rel = "noopener";
      actions.append(open);
      card.append(actions);
      box.append(card);
    }
  }

  renderResults() {
    const box = this.doc?.querySelector?.("#results");
    if (!box) {
      return;
    }
    const s = this.s;
    box.replaceChildren();
    if (!this.last) {
      box.append(this.el("p", s.noResults, "lead"));
      return;
    }
    const m = this.last;
    if (m.yearly_rs) {
      const head = this.el("p", "", "headline");
      head.append(`${s.missing} `, this.el("strong", `₹${m.yearly_rs.toLocaleString("en-IN")}`), ` ${s.perYear}.`);
      box.append(head);
    }
    for (const status of ["eligible", "maybe", "other", "not_eligible"]) {
      const rows = m.results.filter((r) => r.status === status);
      if (!rows.length) {
        continue;
      }
      const group = this.el(status === "not_eligible" ? "details" : "section", "", `group group-${status}`);
      const title = `${s[status]} (${rows.length})`;
      group.append(status === "not_eligible" ? this.el("summary", title) : this.el("h3", title));
      for (const r of rows) {
        group.append(this.resultCard(r));
      }
      box.append(group);
    }
  }

  /**
   * :param r: One result from the rules engine.
   * :return: Its card.
   */
  resultCard(r) {
    const s = this.s;
    const card = this.el("article", "", `result result-${r.status}`);
    const h = this.el("h4", r.name);
    const from = this.el("p", `${s.from} ${r.desk.names?.[this.language] ?? r.desk.label}`, "badge");
    const benefit = this.el("p", r.benefit, "benefit");
    card.append(h, from, benefit);
    const why = this.el("details");
    why.append(this.el("summary", s.why));
    const list = this.el("ul");
    for (const reason of r.reasons) {
      const mark = reason.ok === true ? "✓" : reason.ok === false ? "✕" : "?";
      list.append(this.el("li", `${mark} ${reason.text}`));
    }
    why.append(list);
    if (r.needs.length) {
      const q = questionById(r.needs[0]);
      why.append(this.el("p", `${s.needs}: ${q.text[this.language]}`, "needs"));
    }
    if (r.status !== "not_eligible") {
      why.append(this.el("h5", s.documents));
      const docs = this.el("ul");
      r.documents.forEach((d) => docs.append(this.el("li", d)));
      why.append(docs);
    }
    card.append(why);
    if (r.status === "eligible" || r.status === "other") {
      const row = this.el("div", "", "row-actions");
      const apply = this.el("a", s.applyAt, "button small");
      const desk = this.desks.find((d) => d.network_url === r.desk.network_url);
      apply.href = `${desk?.url ?? r.desk.origin}#apply=${r.id}`;
      apply.target = "_blank";
      apply.rel = "noopener";
      const official = this.el("a", s.official);
      official.href = r.apply.url;
      official.target = "_blank";
      official.rel = "noopener";
      row.append(apply, official);
      card.append(row);
    }
    return card;
  }

  /**
   * Wire the page's own controls. Called once in the browser.
   */
  mount() {
    const d = this.doc;
    const params = new URLSearchParams(globalThis.location?.search ?? "");
    this.setLanguage(params.get("lang") || "en");
    d.querySelector("#language")?.addEventListener("change", (e) => this.setLanguage(e.target.value));
    d.querySelector("#check")?.addEventListener("click", async () => {
      await this.checkSchemes({ ask: false });
      d.querySelector("#results-heading")?.scrollIntoView?.({ behavior: "smooth" });
    });
    d.querySelector("#clear")?.addEventListener("click", () => {
      this.answers = {};
      this.last = null;
      this.render();
    });
    d.querySelector("#add-desk")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = e.target.elements.url;
      const result = this.addDesk(input.value);
      const msg = d.querySelector("#add-desk-msg");
      msg.textContent = result.ok ? "" : result.reason;
      msg.hidden = result.ok;
      if (result.ok) {
        input.value = "";
      }
    });
  }
}

if (typeof document !== "undefined") {
  MitraPage.page = new MitraPage();
  MitraPage.page.mount();
} else {
  MitraPage.page = new MitraPage(null);
}
