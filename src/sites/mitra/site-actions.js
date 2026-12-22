// Registers Yojana Mitra's operations with the agent runtime. Only the names in the
// manifest's actions.agentTools become model tools, called website_<name>.
import { MitraPage } from "./js/mitra-page.js";
import { QUESTIONS } from "./kit/questions.js";

/**
 * The JSON Schema of one answer, from the shared question.
 *
 * :param q: The question.
 * :return: The schema.
 */
export function answerSchema(q) {
  const describe = `${q.text.en}${q.options && q.type !== "yesno" ? ` Values: ${q.options.map((o) => `${JSON.stringify(o.value)} = ${o.label.en}`).join("; ")}.` : ""}`;
  if (q.type === "number") {
    return { type: "number", minimum: q.min ?? 0, maximum: q.max ?? 1000, description: `${describe}${q.hint ? ` ${q.hint.en}` : ""}` };
  }
  if (q.type === "yesno") {
    return { type: "boolean", description: describe };
  }
  if (q.type === "multi") {
    return { type: "array", items: { type: "string", enum: q.options.map((o) => o.value) }, description: describe };
  }
  const values = q.options.map((o) => o.value);
  return { type: typeof values[0] === "number" ? "number" : "string", enum: values, description: describe };
}

export class MitraActions {
  /**
   * :param actions: The runtime's registry facade.
   */
  static registerActions(actions) {
    actions.register(MitraActions.stateAction());
    actions.register(MitraActions.setAnswersAction());
    actions.register(MitraActions.checkAction());
  }

  static stateAction() {
    return {
      name: "get_mitra_state",
      description: "Read which of the visitor's questions are answered (not the answers), which are still open, and each scheme desk's state (not asked, verified, refused or declined). Call it first in each turn: the visitor can also use the page. Changes nothing.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => MitraPage.page.getState(),
    };
  }

  static setAnswersAction() {
    const properties = Object.fromEntries(QUESTIONS.map((q) => [q.id, answerSchema(q)]));
    properties.already = { type: "array", items: { type: "string" }, description: "Scheme ids the visitor says they already get, from website_check_schemes." };
    properties.check = { type: "boolean", description: "True to also decide eligibility in the same call (as website_check_schemes does) and return it as eligibility. Use true whenever the visitor gave new facts." };
    return {
      name: "set_answers",
      description: "Fill in answers the visitor stated in the chat, on the page's answer form, so the rules engine can use them. Only facts the visitor said: never guess or assume one. Convert units (1 acre = 40 guntas; 1 hectare = 2.47 acres). The visitor sees and can change every answer on the page. Returns which were set and which were refused; with check true, also the eligibility result (can_apply, need_more_answers, not_for_now, cash a year, next question).",
      effect: "write",
      inputSchema: { type: "object", additionalProperties: false, properties },
      execute: async (args) => {
        const { check, ...answers } = args ?? {};
        const result = MitraPage.page.setAnswers(answers);
        // One model round trip instead of two: slow models fit the runtime's time per message.
        return check ? { ...result, eligibility: await MitraPage.page.checkSchemes({ ask: true }) } : result;
      },
    };
  }

  static checkAction() {
    return {
      name: "check_schemes",
      description: "Decide which schemes the visitor can get. It reads each scheme desk's published rules file (the browser first asks the visitor to allow each desk it has not allowed yet; no answers are sent), checks the file's SHA-256 fingerprint, and runs the rules engine in this browser. Call it after website_set_answers, and whenever the visitor asks what they can get. Returns can_apply, need_more_answers, also_open, not_for_now with reasons, cash a year not yet claimed, and the next question to ask.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => MitraPage.page.checkSchemes({ ask: true }),
    };
  }
}

export const registerActions = MitraActions.registerActions;
