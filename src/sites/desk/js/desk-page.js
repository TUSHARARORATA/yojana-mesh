// The desk's own page: its scheme list, its application form and its public files.
// Site actions and the page's buttons call the same methods, so both follow one set of rules.
import { DESK, SITE } from "./desk-data.js";
import { DeskCatalog } from "./desk-catalog.js";
import { ApplicationBook } from "./application-book.js";
import { lang } from "../kit/rules-engine.js";

const T = {
  demo: [
    "Demo desk, built from public scheme pages. Not an official government website. Applications here are not sent to any office.",
    "ಸಾರ್ವಜನಿಕ ಯೋಜನಾ ಪುಟಗಳಿಂದ ರಚಿಸಿದ ಡೆಮೊ ಡೆಸ್ಕ್. ಇದು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಜಾಲತಾಣವಲ್ಲ. ಇಲ್ಲಿನ ಅರ್ಜಿಗಳು ಯಾವುದೇ ಕಚೇರಿಗೆ ಹೋಗುವುದಿಲ್ಲ.",
    "सार्वजनिक योजना पृष्ठों से बना डेमो डेस्क। यह आधिकारिक सरकारी वेबसाइट नहीं है। यहाँ के आवेदन किसी कार्यालय को नहीं भेजे जाते।",
    "सार्वजनिक योजना पानांवरून बनवलेला डेमो डेस्क. ही अधिकृत सरकारी वेबसाइट नाही. येथील अर्ज कोणत्याही कार्यालयाकडे पाठवले जात नाहीत.",
  ],
  speaks: [
    "This desk speaks for its own schemes. Any citizen assistant can read the rules below and check eligibility inside the citizen's own browser, so their answers never come here.",
    "ಈ ಡೆಸ್ಕ್ ತನ್ನ ಯೋಜನೆಗಳ ಪರವಾಗಿ ತಾನೇ ಮಾತನಾಡುತ್ತದೆ. ಯಾವುದೇ ನಾಗರಿಕ ಸಹಾಯಕ ಇಲ್ಲಿನ ನಿಯಮಗಳನ್ನು ಓದಿ, ನಾಗರಿಕರ ಬ್ರೌಸರ್‌ನಲ್ಲೇ ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಬಹುದು; ಅವರ ಉತ್ತರಗಳು ಇಲ್ಲಿಗೆ ಬರುವುದಿಲ್ಲ.",
    "यह डेस्क अपनी योजनाओं की ओर से खुद बोलता है। कोई भी नागरिक सहायक नीचे के नियम पढ़कर नागरिक के अपने ब्राउज़र में पात्रता जाँच सकता है, इसलिए उनके जवाब यहाँ नहीं आते।",
    "हा डेस्क स्वतःच्या योजनांसाठी स्वतः बोलतो. कोणताही नागरिक सहाय्यक खालील नियम वाचून नागरिकाच्या स्वतःच्या ब्राउझरमध्ये पात्रता तपासू शकतो, त्यामुळे त्यांची उत्तरे इथे येत नाहीत.",
  ],
  schemes: ["Schemes on this desk", "ಈ ಡೆಸ್ಕ್‌ನ ಯೋಜನೆಗಳು", "इस डेस्क की योजनाएँ", "या डेस्कवरील योजना"],
  filter: ["Show", "ತೋರಿಸಿ", "दिखाएँ", "दाखवा"],
  all: ["All schemes", "ಎಲ್ಲ ಯೋಜನೆಗಳು", "सभी योजनाएँ", "सर्व योजना"],
  rules: ["Official rules", "ಅಧಿಕೃತ ನಿಯಮಗಳು", "आधिकारिक नियम", "अधिकृत नियम"],
  documents: ["Documents to carry", "ತೆಗೆದುಕೊಂಡು ಹೋಗಬೇಕಾದ ದಾಖಲೆಗಳು", "साथ ले जाने वाले दस्तावेज़", "सोबत न्यायची कागदपत्रे"],
  apply: ["Where to apply", "ಎಲ್ಲಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಬೇಕು", "कहाँ आवेदन करें", "अर्ज कुठे करायचा"],
  source: ["Official source", "ಅಧಿಕೃತ ಮೂಲ", "आधिकारिक स्रोत", "अधिकृत स्रोत"],
  checked: ["read on", "ಪರಿಶೀಲಿಸಿದ ದಿನ", "पढ़ा गया", "वाचले"],
  start: ["Start an application here (demo)", "ಇಲ್ಲಿ ಅರ್ಜಿ ಆರಂಭಿಸಿ (ಡೆಮೊ)", "यहाँ आवेदन शुरू करें (डेमो)", "येथे अर्ज सुरू करा (डेमो)"],
  appHeading: ["Start an application (demo)", "ಅರ್ಜಿ ಆರಂಭಿಸಿ (ಡೆಮೊ)", "आवेदन शुरू करें (डेमो)", "अर्ज सुरू करा (डेमो)"],
  appNote: [
    "You get a demo acknowledgement number. It is kept in this browser only, on this desk.",
    "ನಿಮಗೆ ಡೆಮೊ ಸ್ವೀಕೃತಿ ಸಂಖ್ಯೆ ಸಿಗುತ್ತದೆ. ಅದು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ, ಈ ಡೆಸ್ಕ್‌ನಲ್ಲಿ ಮಾತ್ರ ಉಳಿಯುತ್ತದೆ.",
    "आपको एक डेमो पावती नंबर मिलेगा। यह सिर्फ़ इसी ब्राउज़र में, इसी डेस्क पर रहता है।",
    "तुम्हाला डेमो पोचपावती क्रमांक मिळेल. तो फक्त याच ब्राउझरमध्ये, याच डेस्कवर राहतो.",
  ],
  scheme: ["Scheme", "ಯೋಜನೆ", "योजना", "योजना"],
  name: ["Full name", "ಪೂರ್ಣ ಹೆಸರು", "पूरा नाम", "पूर्ण नाव"],
  mobile: ["Mobile number", "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ", "मोबाइल नंबर", "मोबाइल क्रमांक"],
  village: ["Village or town", "ಗ್ರಾಮ ಅಥವಾ ಪಟ್ಟಣ", "गाँव या कस्बा", "गाव किंवा शहर"],
  submit: ["Get my acknowledgement number", "ನನ್ನ ಸ್ವೀಕೃತಿ ಸಂಖ್ಯೆ ಪಡೆಯಿರಿ", "मेरा पावती नंबर पाएँ", "माझा पोचपावती क्रमांक मिळवा"],
  received: ["Applications started in this browser", "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಆರಂಭಿಸಿದ ಅರ್ಜಿಗಳು", "इस ब्राउज़र में शुरू किए गए आवेदन", "या ब्राउझरमध्ये सुरू केलेले अर्ज"],
  none: ["None yet.", "ಇನ್ನೂ ಯಾವುದೂ ಇಲ್ಲ.", "अभी कोई नहीं।", "अजून एकही नाही."],
  done: ["Your acknowledgement number is", "ನಿಮ್ಮ ಸ್ವೀಕೃತಿ ಸಂಖ್ಯೆ", "आपका पावती नंबर है", "तुमचा पोचपावती क्रमांक आहे"],
  files: ["Public files of this desk", "ಈ ಡೆಸ್ಕ್‌ನ ಸಾರ್ವಜನಿಕ ಕಡತಗಳು", "इस डेस्क की सार्वजनिक फ़ाइलें", "या डेस्कच्या सार्वजनिक फाइल्स"],
  per_year: ["a year", "ವರ್ಷಕ್ಕೆ", "प्रति वर्ष", "दरवर्षी"],
};

const INDEX = { en: 0, kn: 1, hi: 2, mr: 3 };

/**
 * The desk page. One instance per page, at DeskPage.page.
 */
export class DeskPage {
  static page = null;

  /**
   * :param doc: The document, or null in tests without a page.
   * :param book: The application register.
   */
  constructor(doc = globalThis.document ?? null, book = new ApplicationBook()) {
    this.doc = doc;
    this.book = book;
    this.catalog = new DeskCatalog();
    this.language = "en";
    this.tag = "";
    this.selected = DESK.schemes[0].id;
    this.lastReference = "";
  }

  /**
   * :param key: A string key from T.
   * :return: The text in the page's language.
   */
  t(key) {
    return T[key][INDEX[this.language]];
  }

  // ----- operations shared by the page and the site actions -----

  /**
   * :param args: {tag?, language?}.
   * :return: The scheme list (see DeskCatalog.list).
   */
  listSchemes(args = {}) {
    return this.catalog.list({ language: args.language ?? this.language, tag: args.tag });
  }

  /**
   * :param args: {id, language?}.
   * :return: One scheme's full record.
   */
  getScheme(args) {
    return this.catalog.get({ id: args.id, language: args.language ?? this.language });
  }

  /**
   * Put a scheme in the page's application form and move the visitor there. The visitor
   * types their own details: the assistant never sees them.
   *
   * :param args: {scheme_id}.
   * :return: {ok, scheme_id, note} or {ok: false, reason}.
   */
  openApplication(args) {
    const problem = this.book.problem(args);
    if (problem) {
      return { ok: false, reason: problem };
    }
    this.selected = args.scheme_id;
    this.render();
    const form = this.doc?.querySelector("#application");
    form?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    this.doc?.querySelector("#app-name")?.focus?.();
    return {
      ok: true,
      scheme_id: args.scheme_id,
      note: "The scheme is selected in the application form on this page. The visitor types their name, mobile and village there and presses the button; do not ask for them in the chat.",
    };
  }

  /**
   * Submit the page's own application form.
   *
   * :param details: {name, mobile, village}.
   * :return: {ok, reference} or {ok: false, errors}.
   */
  submitApplication(details) {
    const request = { scheme_id: this.selected };
    const errors = this.book.detailErrors(request, details);
    if (Object.keys(errors).length) {
      return { ok: false, errors };
    }
    const done = this.book.submit(request, details);
    this.lastReference = done.reference;
    this.render();
    return { ok: true, reference: done.reference };
  }

  /**
   * Change the page language.
   *
   * :param value: A language code.
   */
  setLanguage(value) {
    this.language = lang(value);
    this.render();
  }

  // ----- drawing -----

  /**
   * Make an element with text.
   *
   * :param tag: Tag name.
   * :param text: Text content.
   * :param cls: Optional class.
   * :return: The element.
   */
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

  /**
   * Redraw the parts of the page that depend on state. No-op without a document.
   */
  render() {
    if (!this.doc?.querySelector) {
      return;
    }
    const l = this.language;
    this.doc.documentElement.lang = l;
    const set = (sel, text) => {
      const node = this.doc.querySelector(sel);
      if (node) {
        node.textContent = text;
      }
    };
    set("#desk-name", DESK.desk.name[l]);
    set("#desk-about", DESK.desk.about[l]);
    set("#demo-notice", this.t("demo"));
    set("#desk-speaks", this.t("speaks"));
    set("#schemes-heading", this.t("schemes"));
    set("#filter-label", this.t("filter"));
    set("#app-heading", this.t("appHeading"));
    set("#app-note", this.t("appNote"));
    set("#app-scheme-label", this.t("scheme"));
    set("#app-name-label", this.t("name"));
    set("#app-mobile-label", this.t("mobile"));
    set("#app-village-label", this.t("village"));
    set("#app-submit", this.t("submit"));
    set("#received-heading", this.t("received"));
    set("#files-heading", this.t("files"));
    this.renderFilter();
    this.renderSchemes();
    this.renderApplicationForm();
    this.renderReceived();
  }

  renderFilter() {
    const select = this.doc.querySelector("#filter");
    if (!select) {
      return;
    }
    select.replaceChildren();
    const all = this.el("option", this.t("all"));
    all.value = "";
    select.append(all);
    for (const tag of DeskCatalog.tags()) {
      const o = this.el("option", tag.replace(/_/g, " "));
      o.value = tag;
      select.append(o);
    }
    select.value = this.tag;
  }

  renderSchemes() {
    const list = this.doc.querySelector("#scheme-list");
    if (!list) {
      return;
    }
    list.replaceChildren();
    for (const row of this.listSchemes({ tag: this.tag }).schemes) {
      const s = this.getScheme({ id: row.id });
      const card = this.el("article", "", "scheme");
      card.id = `scheme-${s.id}`;
      const h = this.el("h3", s.name);
      const benefit = this.el("p", s.benefit, "benefit");
      const details = this.el("details");
      details.append(this.el("summary", this.t("rules")));
      const rules = this.el("ul");
      s.rules.forEach((r) => rules.append(this.el("li", r)));
      details.append(rules, this.el("h4", this.t("documents")));
      const docs = this.el("ul");
      s.documents.forEach((d) => docs.append(this.el("li", d)));
      details.append(docs, this.el("h4", this.t("apply")));
      const where = this.el("p", `${s.apply.where} `);
      const link = this.el("a", s.apply.url.replace(/^https:\/\//, "").slice(0, 48));
      link.href = s.apply.url;
      link.rel = "noopener";
      where.append(link);
      const src = this.el("p", `${this.t("source")}: `, "source");
      const srcLink = this.el("a", s.official_source.title);
      srcLink.href = s.official_source.url;
      srcLink.rel = "noopener";
      src.append(srcLink, ` (${this.t("checked")} ${s.official_source.checked})`);
      details.append(where, src);
      const button = this.el("button", this.t("start"), "secondary");
      button.type = "button";
      button.addEventListener("click", () => this.openApplication({ scheme_id: s.id }));
      card.append(h, benefit, details, button);
      list.append(card);
    }
  }

  renderApplicationForm() {
    const select = this.doc.querySelector("#app-scheme");
    if (!select) {
      return;
    }
    select.replaceChildren();
    for (const s of DESK.schemes) {
      const o = this.el("option", s.name[this.language]);
      o.value = s.id;
      select.append(o);
    }
    select.value = this.selected;
    const done = this.doc.querySelector("#app-done");
    if (done) {
      done.hidden = !this.lastReference;
      done.textContent = this.lastReference ? `${this.t("done")} ${this.lastReference}` : "";
    }
  }

  renderReceived() {
    const list = this.doc.querySelector("#received");
    if (!list) {
      return;
    }
    list.replaceChildren();
    const rows = this.book.list();
    if (!rows.length) {
      list.append(this.el("li", this.t("none")));
      return;
    }
    for (const r of rows) {
      list.append(this.el("li", `${r.reference} · ${r.scheme} · ${r.status} · ${new Date(r.created).toLocaleString("en-IN")}`));
    }
  }

  /**
   * Show the public files and the rules fingerprint, read from the published manifest.
   */
  async renderFiles() {
    const box = this.doc.querySelector("#files");
    if (!box) {
      return;
    }
    let pin = null;
    try {
      const manifest = await (await fetch("./agent-manifest.json", { cache: "no-cache" })).json();
      pin = manifest.scheme_rules;
    } catch {
      pin = null;
    }
    const rows = [
      ["agent-manifest.json", "./agent-manifest.json"],
      [`${SITE.network}.network.json`, `./${SITE.network}.network.json`],
      ["schemes.json (yojana-desk/v1)", "./schemes.json"],
      ["links.json", "./links.json"],
    ];
    box.replaceChildren();
    for (const [label, href] of rows) {
      const li = this.el("li");
      const a = this.el("a", label);
      a.href = href;
      li.append(a);
      box.append(li);
    }
    const net = this.el("li", `Network URL: ${new URL(SITE.network, document.baseURI).href}`);
    box.append(net);
    if (pin) {
      box.append(this.el("li", `Rules SHA-256: ${pin.sha256}`, "mono"));
    }
  }

  /**
   * Wire the page's own controls. Called once in the browser.
   */
  mount() {
    const d = this.doc;
    const params = new URLSearchParams(globalThis.location?.search ?? "");
    this.setLanguage(params.get("lang") || "en");
    d.querySelector("#language")?.addEventListener("change", (e) => this.setLanguage(e.target.value));
    d.querySelector("#filter")?.addEventListener("change", (e) => {
      this.tag = e.target.value;
      this.renderSchemes();
    });
    d.querySelector("#app-scheme")?.addEventListener("change", (e) => {
      this.selected = e.target.value;
    });
    d.querySelector("#application")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target.elements;
      const result = this.submitApplication({ name: f.name.value, mobile: f.mobile.value, village: f.village.value });
      for (const field of ["name", "mobile", "village"]) {
        const msg = d.querySelector(`#app-${field}-error`);
        const text = result.ok ? "" : result.errors[field] || "";
        msg.textContent = text;
        msg.hidden = !text;
        f[field].setAttribute("aria-invalid", text ? "true" : "false");
      }
      if (result.ok) {
        e.target.reset();
        this.renderApplicationForm();
        d.querySelector("#app-done")?.focus?.();
      }
    });
    // A link from Yojana Mitra ("Apply at the desk") opens the form on that scheme,
    // also when this desk is already open in the tab.
    const applyFromHash = () => {
      const fromHash = (globalThis.location?.hash ?? "").match(/apply=([a-z0-9-]+)/);
      if (fromHash && this.catalog.scheme(fromHash[1])) {
        this.openApplication({ scheme_id: fromHash[1] });
      }
    };
    applyFromHash();
    globalThis.addEventListener?.("hashchange", applyFromHash);
    this.renderFiles();
    // The application window writes to the same storage; show its rows here too.
    globalThis.addEventListener?.("storage", () => this.renderReceived());
  }
}

if (typeof document !== "undefined") {
  DeskPage.page = new DeskPage();
  DeskPage.page.mount();
} else {
  DeskPage.page = new DeskPage(null);
}
