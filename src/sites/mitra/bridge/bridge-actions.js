// What Yojana Mitra shares with other agent sites, through its action bridge: the desks
// it knows and the shared question list. Nothing about any visitor.
import { KNOWN_DESKS } from "../js/mitra-data.js";
import { QUESTIONS } from "../kit/questions.js";

class BridgeActions {
  static EVERY_SITE = ["*"];

  /**
   * :param actions: The runtime registry facade.
   */
  static registerActions(actions) {
    actions.register({
      name: "list_desks",
      description: "List the scheme desks Yojana Mitra reads, with their network URLs and what they cover. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => ({
        format: "yojana-desk/v1",
        desks: KNOWN_DESKS.map((d) => ({ name: d.names.en, covers: d.about.en, network_url: d.network_url, page: d.url })),
        note: "Each desk publishes its rules as yojana-desk/v1, pinned by SHA-256 in its agent-manifest.json under scheme_rules. Eligibility is checked in the visitor's own browser.",
      }),
    });
    actions.register({
      name: "get_questions",
      description: "List the shared profile questions that scheme rules refer to, with their allowed answers. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => ({
        questions: QUESTIONS.map((q) => ({ id: q.id, type: q.type, text: q.text.en, options: q.options?.map((o) => ({ value: o.value, label: o.label.en })) })),
      }),
    });
  }
}

export const registerActions = BridgeActions.registerActions;
