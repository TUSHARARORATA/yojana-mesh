// A desk's own catalog: read-only access to the schemes this desk publishes.
// The page, its site actions and its bridge all use this one class, so the agent and
// the page answer from the same data. No DOM here: the bridge frame has no page.
import { DESK } from "./desk-data.js";
import { lang } from "../kit/rules-engine.js";

export class DeskCatalog {
  /**
   * :param desk: The desk data ({desk, schemes}); defaults to this site's published data.
   */
  constructor(desk = DESK) {
    this.desk = desk;
  }

  /**
   * :return: Every scheme id, for action schemas (an enum stops invented ids).
   */
  static ids() {
    return DESK.schemes.map((s) => s.id);
  }

  /**
   * :return: Every tag used by this desk's schemes.
   */
  static tags() {
    return [...new Set(DESK.schemes.flatMap((s) => s.tags))].sort();
  }

  /**
   * List the schemes, optionally only those with a tag.
   *
   * :param args: {tag?, language?}.
   * :return: {desk, count, schemes: [{id, name, benefit, tags, cash_per_year}]}.
   */
  list(args = {}) {
    const l = lang(args.language);
    const schemes = this.desk.schemes
      .filter((s) => !args.tag || s.tags.includes(args.tag))
      .map((s) => ({
        id: s.id,
        name: s.name[l],
        benefit: s.benefit[l],
        tags: s.tags,
        cash_per_year: s.cash_per_year ?? 0,
      }));
    return {
      desk: this.desk.desk.name[l],
      demo_notice: "Demo desk built from public scheme pages; not an official government website.",
      count: schemes.length,
      schemes,
    };
  }

  /**
   * Give one scheme's full public record: rules, documents, where to apply, official source.
   *
   * :param args: {id, language?}.
   * :return: The scheme, or {ok: false, reason}.
   */
  get(args) {
    const l = lang(args.language);
    const s = this.desk.schemes.find((x) => x.id === args.id);
    if (!s) {
      return { ok: false, reason: `This desk has no scheme "${args.id}".` };
    }
    return {
      ok: true,
      id: s.id,
      name: s.name[l],
      benefit: s.benefit[l],
      rules: s.rules.map((r) => r.text[l]),
      documents: s.documents.map((d) => d[l]),
      apply: { where: s.apply[l], url: s.apply.url },
      official_source: { title: s.source.title, url: s.source.url, checked: s.source.checked },
      sign_up_window: s.window ? { until: s.window.until, text: s.window.text[l] } : null,
    };
  }

  /**
   * :param id: A scheme id.
   * :return: The scheme record or undefined.
   */
  scheme(id) {
    return this.desk.schemes.find((x) => x.id === id);
  }
}
