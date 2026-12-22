// Shared test helpers. `npm test` builds dist/local first, so the tests read the
// files exactly as they are served.
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const DIST = path.join(ROOT, "dist", "local");

const ORIGINS = {
  "http://localhost:8080": "mitra",
  "http://127.0.0.1:8081": "central",
  "http://[::1]:8082": "karnataka",
};

/**
 * A fetch stand-in that serves dist/local by origin, like scripts/serve-all.mjs.
 *
 * :param overrides: {url: text} served instead of the file (to tamper with a desk).
 * :param log: An array that receives every requested URL and its options.
 * :return: The fetch function.
 */
export function fakeFetch(overrides = {}, log = []) {
  return async (url, options = {}) => {
    log.push({ url, options });
    if (url in overrides) {
      return new Response(overrides[url], { status: 200 });
    }
    const u = new URL(url);
    const site = ORIGINS[u.origin];
    if (!site) {
      return new Response("not found", { status: 404 });
    }
    try {
      return new Response(await readFile(path.join(DIST, site, decodeURIComponent(u.pathname)), "utf8"), { status: 200 });
    } catch {
      return new Response("not found", { status: 404 });
    }
  };
}

/**
 * :param site: mitra, central or karnataka.
 * :param file: A file in that built site.
 * :return: A promise of the parsed JSON.
 */
export async function readJson(site, file) {
  return JSON.parse(await readFile(path.join(DIST, site, file), "utf8"));
}

export const CENTRAL = "http://127.0.0.1:8081/central_scheme_desk";
export const KARNATAKA = "http://[::1]:8082/karnataka_scheme_desk";

// A small farmer who owns 2 acres since before 2019, 34, no tax, no government job.
export const FARMER = {
  farmer_type: "owner",
  land_acres: 2,
  age: 34,
  income_tax_payer: false,
  official_or_professional: false,
  land_before_2019: true,
  interests: ["income", "food_processing"],
};
