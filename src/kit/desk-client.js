// Reads a scheme desk's published rules, the way the citizen's browser does.
// The rules travel to the visitor's answers; the answers never travel to the desk.
// It fails closed: a missing manifest entry, a wrong fingerprint or a bad file is refused.
import { FORMAT, sha256Hex, validateDesk } from "./desk-format.js";

/**
 * Split a network URL into the desk's folder and network name (spec §3.2).
 *
 * :param networkUrl: Such as https://desk.example/central_scheme_desk.
 * :return: {base, name, origin}.
 */
export function splitNetworkUrl(networkUrl) {
  const url = new URL(networkUrl);
  const parts = url.pathname.split("/");
  const name = decodeURIComponent(parts.pop());
  url.pathname = `${parts.join("/")}/`;
  url.search = "";
  url.hash = "";
  return { base: url.href, name, origin: url.origin };
}

/**
 * Fetch and verify one desk's rules.
 *
 * :param networkUrl: The desk's network URL.
 * :param fetchImpl: fetch, or a stand-in for tests.
 * :return: A promise of {ok: true, desk} or {ok: false, reason}. desk has id, label,
 *   origin, network_url, rules_url, sha256, official, updated and schemes.
 */
export async function loadDesk(networkUrl, fetchImpl = globalThis.fetch) {
  let where;
  try {
    where = splitNetworkUrl(networkUrl);
  } catch {
    return { ok: false, reason: `"${networkUrl}" is not a network URL.` };
  }
  const get = async (url) => {
    // Public files only: no cookies or credentials go to the desk.
    const response = await fetchImpl(url, { credentials: "omit", cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`${url} answered ${response.status}.`);
    }
    return response.text();
  };
  try {
    const manifest = JSON.parse(await get(new URL("agent-manifest.json", where.base).href));
    const entry = (manifest.networks ?? []).find((n) => n.name === where.name);
    if (!entry) {
      return { ok: false, reason: `The desk's manifest lists no network named "${where.name}".` };
    }
    const pin = manifest.scheme_rules;
    if (!pin || pin.format !== FORMAT || typeof pin.url !== "string" || !/^[0-9a-f]{64}$/.test(pin.sha256 ?? "")) {
      return { ok: false, reason: `The desk publishes no ${FORMAT} rules with a SHA-256 fingerprint.` };
    }
    const rulesUrl = new URL(pin.url, where.base).href;
    const body = await get(rulesUrl);
    const digest = await sha256Hex(body);
    if (digest !== pin.sha256) {
      return { ok: false, reason: `The desk's rules file does not match the fingerprint in its manifest (expected ${pin.sha256.slice(0, 12)}…, got ${digest.slice(0, 12)}…). Not used.` };
    }
    const doc = JSON.parse(body);
    const check = validateDesk(doc);
    if (!check.ok) {
      return { ok: false, reason: `The desk's rules file is not valid ${FORMAT}: ${check.errors.slice(0, 3).join(" ")}` };
    }
    return {
      ok: true,
      desk: {
        id: doc.desk.id,
        label: doc.desk.name.en,
        names: doc.desk.name,
        origin: where.origin,
        network_url: networkUrl,
        rules_url: rulesUrl,
        sha256: digest,
        official: doc.desk.official,
        updated: doc.updated,
        schemes: doc.schemes,
      },
    };
  } catch (error) {
    return { ok: false, reason: `Could not read the desk: ${error.message}` };
  }
}
