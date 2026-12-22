// Registers this desk page's operations with the agent runtime. Only the names in the
// manifest's actions.agentTools become model tools, called website_<name>.
import { DeskPage } from "./js/desk-page.js";
import { DeskCatalog } from "./js/desk-catalog.js";
import { LANGUAGE } from "./js/language-schema.js";

/**
 * The desk's actions on its own page. The bridge shares the two reads with other sites.
 */
export class DeskActions {
  /**
   * :param actions: The runtime's registry facade.
   */
  static registerActions(actions) {
    actions.register(DeskActions.listSchemesAction());
    actions.register(DeskActions.getSchemeAction());
    actions.register(DeskActions.openApplicationAction());
  }

  /**
   * :return: The list_schemes action definition.
   */
  static listSchemesAction() {
    return {
      name: "list_schemes",
      description: "List the schemes this desk publishes, with their benefit in one line. Call it before saying which schemes the desk has. Optionally only schemes with one tag. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          tag: { type: "string", enum: DeskCatalog.tags(), description: "Only schemes with this tag." },
          language: LANGUAGE,
        },
      },
      execute: (args) => DeskPage.page.listSchemes(args),
    };
  }

  /**
   * :return: The get_scheme action definition.
   */
  static getSchemeAction() {
    return {
      name: "get_scheme",
      description: "Read one scheme's official rules, documents to carry, where to apply and its official source page with the date it was read. Call it before answering who can get a scheme, what to bring or where to apply. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: { type: "string", enum: DeskCatalog.ids(), description: "Scheme id from website_list_schemes." },
          language: LANGUAGE,
        },
      },
      execute: (args) => DeskPage.page.getScheme(args),
    };
  }

  /**
   * :return: The open_application action definition.
   */
  static openApplicationAction() {
    return {
      name: "open_application",
      description: "Select a scheme in this page's demo application form and move the visitor there, when they want to apply on this page. The visitor types their own name, mobile and village in the form, so never ask for them. The visitor can change the selection.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["scheme_id"],
        properties: {
          scheme_id: { type: "string", enum: DeskCatalog.ids(), description: "Scheme id from website_list_schemes." },
        },
      },
      execute: (args) => DeskPage.page.openApplication(args),
    };
  }
}

export const registerActions = DeskActions.registerActions;
