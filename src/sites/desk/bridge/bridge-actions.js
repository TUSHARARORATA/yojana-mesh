// What this desk shares with other agent sites, through its action bridge.
// When another site's assistant calls this desk, the bridge loads this file in a hidden
// frame on this desk's origin. It imports no page code: the frame has no page.
import { DeskCatalog } from "../js/desk-catalog.js";
import { SITE } from "../js/desk-data.js";
import { ApplyWindow } from "./apply-window.js";
import { LANGUAGE } from "../js/language-schema.js";

/**
 * Shares the desk's public reads with every site, and the application window with the
 * citizen sites this desk lists.
 */
class BridgeActions {
  /**
   * The scheme list and rules are public facts the page already shows, so every site
   * may read them ("Share reads" in the skill's linking guide).
   */
  static EVERY_SITE = ["*"];

  /**
   * :param actions: The runtime registry facade.
   */
  static registerActions(actions) {
    const catalog = new DeskCatalog();
    actions.register({
      name: "list_schemes",
      description: "List the schemes this desk publishes, with their benefit in one line. Call it before saying which schemes the desk has. Optionally only schemes with one tag. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          tag: { type: "string", enum: DeskCatalog.tags(), description: "Only schemes with this tag." },
          language: LANGUAGE,
        },
      },
      execute: (args) => catalog.list(args),
    });
    actions.register({
      name: "get_scheme",
      description: "Read one scheme's official rules, documents to carry, where to apply and its official source page with the date it was read. Call it before answering who can get a scheme, what to bring or where to apply. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: { type: "string", enum: DeskCatalog.ids(), description: "Scheme id from website_list_schemes." },
          language: LANGUAGE,
        },
      },
      execute: (args) => catalog.get(args),
    });
    actions.register(ApplyWindow.definition(SITE.callers));
  }
}

export const registerActions = BridgeActions.registerActions;
