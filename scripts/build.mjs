#!/usr/bin/env node
// Builds the three Yojana Mesh sites into dist/<target>/<site>/.
//   node scripts/build.mjs --target local   (http://localhost:8080 and friends)
//   node scripts/build.mjs --target prod    (the https Firebase Hosting sites)
// Each desk gets its schemes (by level), its rules file pinned by SHA-256 in its manifest,
// the browser runtime, the kit, and its network built and checked with the official
// agentify-website build script.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { DESKS, MITRA, RULES_UPDATED, TARGETS } from "../src/config.mjs";
import { FORMAT, sha256Hex, validateDesk } from "../src/kit/desk-format.js";

// The model every site names (the visitor brings the key). Otari by default, as the
// challenge asks. YM_ROUTER and YM_MODEL point a local test build at another provider.
export const MODEL = {
  router: process.env.YM_ROUTER || "https://api.otari.ai/api/v1",
  name: process.env.YM_MODEL || "alibaba/qwen3.8-flash",
};

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const VENDOR = join(ROOT, "vendor", "agentify-website");

/**
 * :param argv: Command-line arguments.
 * :return: {target, quiet}.
 */
function parseArgs(argv) {
  const i = argv.indexOf("--target");
  const target = i >= 0 ? argv[i + 1] : "local";
  if (!TARGETS[target]) {
    throw new Error(`--target must be one of ${Object.keys(TARGETS).join(", ")}.`);
  }
  return { target, quiet: argv.includes("--quiet") };
}

/**
 * :param url: A site URL such as https://x.web.app/.
 * :return: Its origin.
 */
const originOf = (url) => new URL(url).origin;

/**
 * Replace {{KEY}} markers.
 *
 * :param text: The template text.
 * :param values: Values by key.
 * :return: The filled text.
 */
function fill(text, values) {
  return text.replace(/\{\{([A-Z_]+)\}\}/g, (m, key) => {
    if (!(key in values)) {
      throw new Error(`No value for ${m}.`);
    }
    return values[key];
  });
}

/**
 * :return: Every scheme record, sorted by id.
 */
export function readSchemes() {
  const dir = join(ROOT, "data", "schemes");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
}

/**
 * Build the stylesheet: shared base, the official assistant layout, and the site theme.
 *
 * :param theme: {primary, accent, soft}.
 * :return: CSS text.
 */
function stylesheet(theme) {
  const base = readFileSync(join(ROOT, "src", "shared", "base.css"), "utf8");
  const assistant = readFileSync(join(VENDOR, "templates", "assistant.css"), "utf8")
    .replace("--ns-primary: #2563eb;", `--ns-primary: ${theme.primary};`)
    .replace("--ns-accent: #2563eb;", `--ns-accent: ${theme.accent};`);
  const vars = `:root { --primary: ${theme.primary}; --accent: ${theme.accent}; --soft: ${theme.soft ?? "#eef2fb"}; }\n`;
  return `${vars}${base}\n${assistant}`;
}

/**
 * :param color: The background color.
 * :param letter: The letter to show.
 * :return: A small SVG icon.
 */
function favicon(color, letter) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${color}"/><text x="32" y="44" font-family="system-ui,sans-serif" font-size="34" font-weight="800" text-anchor="middle" fill="#fff">${letter}</text></svg>\n`;
}

/**
 * The _headers rules (Firebase headers via scripts/deploy.mjs): CORS on the public agent files, the worker's CSP, and a page CSP
 * that allows only this site, the AI routers and the listed partner sites.
 *
 * :param network: The network name.
 * :param partners: Origins this site calls (connect-src and frame-src).
 * :return: The _headers text.
 */
function headers(network, partners = [], withPageCsp = true) {
  const cors = ["/agent-manifest.json", `/${network}.network.json`, "/links.json", "/agent-mcp.json",
    "/schemes.json", "/desks.json", "/.well-known/nsdeploy.json", "/.well-known/nsdeploy-agent.json"];
  const lines = [];
  for (const path of cors) {
    lines.push(path, "  Access-Control-Allow-Origin: *", "  Cache-Control: no-cache");
  }
  lines.push("/runtime/sandbox-worker.js",
    "  Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'");
  const others = partners.join(" ");
  if (!withPageCsp) {
    // Local sites use [::1], which a CSP source list cannot name, so the local build
    // leaves the page policy out. Production always sends it.
    return `${lines.join("\n")}\n`;
  }
  lines.push("/*",
    "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: strict-origin-when-cross-origin",
    `  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https: ${others}; frame-src 'self' ${others}; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'`.replace(/\s+;/g, ";"));
  return `${lines.join("\n")}\n`;
}

/**
 * Copy the runtime, the kit and a site's sources into its output folder.
 *
 * :param src: The site's source folder.
 * :param out: The output folder.
 */
function copyBase(src, out) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  cpSync(src, out, { recursive: true, filter: (p) => !p.endsWith(".tmpl") });
  cpSync(join(VENDOR, "runtime"), join(out, "runtime"), { recursive: true });
  cpSync(join(ROOT, "src", "kit"), join(out, "kit"), { recursive: true });
}

/**
 * Run the official network build and check.
 *
 * :param out: The site folder.
 * :param network: The network name.
 * :param quiet: Hide the build's output.
 */
function buildNetwork(out, network, quiet) {
  const args = [join(VENDOR, "scripts", "build_network.mjs"), join(out, `${network}.hocon`), "--manifest", join(out, "agent-manifest.json")];
  const output = execFileSync(process.execPath, args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  if (!quiet) {
    process.stdout.write(output);
  }
  if (/^WARNING/m.test(output)) {
    process.stdout.write(`(warnings above are for ${network})\n`);
  }
}

/**
 * The parts of a manifest every site shares.
 *
 * :param o: {brand, network, front, description, samples, tags, peers, note, theme, agentTools}.
 * :return: The manifest object.
 */
function manifest(o) {
  return {
    brand: o.brand,
    networks: [{
      name: o.network,
      front_man: o.front,
      hocon: `./${o.network}.network.json`,
      description: o.description,
      tags: o.tags,
      sample_queries: o.samples,
    }],
    llm_router: {
      base_url: MODEL.router,
      mock: false,
      byok_router: MODEL.router,
    },
    allowed_peers: o.peers,
    peer_policy: { mode: "closed", deny_origins: [], note: o.note },
    agent_mcp: {
      protocol: "nsdeploy-agent-mcp/v1",
      network: o.network,
      front_man: o.front,
      available: false,
      reason: "This is a static bundle; a public MCP facade requires an application host.",
    },
    theme: { primary: o.theme.primary },
    linking: {
      protocol: "nsdeploy-link/v1",
      exports: [{ network: o.network, front_man: o.front, aliases: [o.network, o.front], url: o.network }],
      imports: [],
      link_updates: { mode: "browser-local" },
    },
    deployment: {
      mode: "static",
      self_contained_runtime: true,
      browser_mock: false,
      direct_byok: true,
      direct_mcp_requires_cors: true,
      public_mcp_facade: false,
    },
    actions: {
      version: 1,
      module: "./site-actions.js",
      bridge: "./bridge/action-bridge.html",
      agentTools: o.agentTools,
    },
  };
}

/**
 * Build one desk site.
 *
 * :param desk: The desk config.
 * :param urls: The target's site URLs.
 * :param distRoot: The target's dist folder.
 * :param quiet: Hide build output.
 * :return: A promise of {id, url, network_url, sha256, schemes}.
 */
async function buildDesk(desk, urls, distRoot, quiet) {
  const out = join(distRoot, desk.id);
  copyBase(join(ROOT, "src", "sites", "desk"), out);
  const schemes = readSchemes().filter((s) => s.level === desk.level);
  const doc = {
    format: FORMAT,
    desk: { id: desk.id, name: desk.name, about: desk.about, official: false, ref_prefix: desk.ref_prefix },
    updated: RULES_UPDATED,
    notice: "Demo desk built from public scheme pages; not an official government website. Each scheme's source.url is the official page its rules were read from, on source.checked.",
    schemes,
  };
  const check = validateDesk(doc);
  if (!check.ok) {
    throw new Error(`${desk.id} rules are not valid:\n${check.errors.join("\n")}`);
  }
  const rulesText = `${JSON.stringify(doc, null, 1)}\n`;
  const sha256 = await sha256Hex(rulesText);
  writeFileSync(join(out, "schemes.json"), rulesText);
  const mitraOrigin = originOf(urls.mitra);
  writeFileSync(join(out, "js", "desk-data.js"),
    "// Written by scripts/build.mjs from data/schemes. Same content as schemes.json.\n"
    + `export const DESK = ${JSON.stringify(doc)};\n`
    + `export const SITE = ${JSON.stringify({ network: desk.network, callers: [mitraOrigin] })};\n`);
  const sample = schemes.find((s) => s.id === "pmfme" || s.id === "krishi-bhagya") ?? schemes[0];
  const values = {
    MODEL: MODEL.name,
    TITLE: `${desk.name.en} · Yojana Mesh`,
    NAME_EN: desk.name.en,
    ABOUT_EN: desk.about.en,
    DESK_NAME: desk.name.en,
    NETWORK: desk.network,
    FRONT: desk.front,
    SAMPLE_SCHEME: sample.name.en.replace(/\s*\(.*\)$/, ""),
    MITRA_URL: urls.mitra,
    RULES_UPDATED,
  };
  writeFileSync(join(out, "index.html"), fill(readFileSync(join(out, "index.html"), "utf8"), values));
  writeFileSync(join(out, `${desk.network}.hocon`), fill(readFileSync(join(ROOT, "src", "sites", "desk", "desk.hocon.tmpl"), "utf8"), values));
  writeFileSync(join(out, "styles.css"), stylesheet(desk.theme));
  writeFileSync(join(out, "favicon.svg"), favicon(desk.theme.primary, desk.id === "central" ? "C" : "K"));
  const m = manifest({
    brand: `${desk.name.en} Assistant`,
    network: desk.network,
    front: desk.front,
    description: `Answers from ${desk.name.en}'s published rules (${schemes.length} schemes): who can get each scheme, documents and where to apply; starts a demo application in the desk's own window.`,
    tags: ["agentified-website", "yojana-desk", "india", "farmers", "government-schemes"],
    samples: [
      "Which schemes on this desk help with water for my farm?",
      `Who can get ${values.SAMPLE_SCHEME}, and what documents should I carry?`,
      `ನಾನು ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಬಯಸುತ್ತೇನೆ: ${values.SAMPLE_SCHEME}`,
      "Can you approve my application or pay me the subsidy today?",
    ],
    peers: [],
    note: "Calls no partner sites. Shares its scheme reads with every site and its application window with the citizen sites it lists.",
    theme: desk.theme,
    agentTools: ["list_schemes", "get_scheme", "open_application", "start_application"],
  });
  m.scheme_rules = { format: FORMAT, url: "./schemes.json", sha256, schemes: schemes.length, updated: RULES_UPDATED };
  writeFileSync(join(out, "agent-manifest.json"), `${JSON.stringify(m, null, 2)}\n`);
  writeFileSync(join(out, "links.json"), `${JSON.stringify({ version: 1, networks: { [desk.network]: {} } }, null, 2)}\n`);
  writeFileSync(join(out, "_headers"), headers(desk.network, [], urls[desk.id].startsWith("https:")));
  buildNetwork(out, desk.network, quiet);
  return { id: desk.id, url: urls[desk.id], network_url: `${urls[desk.id]}${desk.network}`, sha256, schemes: schemes.length };
}

/**
 * Build every site for a target.
 *
 * :param target: "local" or "prod".
 * :param quiet: Hide build output.
 * :return: A promise of the build summary.
 */
/**
 * List every module the page's entry scripts import (statically), so the page head can
 * preload them all at once instead of one import level per network round trip.
 *
 * :param out: The built site folder.
 * :return: Site-relative paths, such as "runtime/engine.js".
 */
export function moduleGraph(out) {
  const html = readFileSync(join(out, "index.html"), "utf8");
  const entries = [...html.matchAll(/<script type="module" src="\.\/([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  const visit = (rel) => {
    if (seen.has(rel) || !existsSync(join(out, rel))) {
      return;
    }
    seen.add(rel);
    const code = readFileSync(join(out, rel), "utf8");
    for (const m of code.matchAll(/(?:^|\n)\s*(?:import|export)\s[^;]*?from\s*["'](\.{1,2}\/[^"']+)["']|(?:^|\n)\s*import\s*["'](\.{1,2}\/[^"']+)["']/g)) {
      const spec = m[1] ?? m[2];
      visit(join(dirname(rel), spec).replace(/\\/g, "/"));
    }
    // Literal dynamic imports the page makes while it starts (site.js loads the runtime).
    // The LangChain runner bundle loads only with ?runner=langchain, so it is not preloaded.
    for (const m of code.matchAll(/\bimport\(\s*["'](\.{1,2}\/[^"']+)["']\s*\)/g)) {
      if (!m[1].includes("agent-runner.bundle")) {
        visit(join(dirname(rel), m[1]).replace(/\\/g, "/"));
      }
    }
  };
  entries.forEach(visit);
  // The runtime imports the manifest's action module by name once it has read the manifest.
  const manifestFile = join(out, "agent-manifest.json");
  const actionModule = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, "utf8")).actions?.module : null;
  if (typeof actionModule === "string" && actionModule.startsWith("./")) {
    visit(actionModule.slice(2));
  }
  return [...seen].filter((rel) => !entries.includes(rel));
}

/**
 * Add modulepreload links for the whole module graph to the page head.
 *
 * :param out: The built site folder.
 * :return: How many modules are preloaded.
 */
export function addModulePreload(out) {
  const file = join(out, "index.html");
  const html = readFileSync(file, "utf8");
  const mods = moduleGraph(out);
  const links = mods.map((rel) => `  <link rel="modulepreload" href="./${rel}">`).join("\n");
  writeFileSync(file, html.replace(/(\s*<script type="module")/, `\n${links}$1`));
  return mods.length;
}

export async function buildAll(target, quiet = false) {
  const urls = TARGETS[target];
  const distRoot = join(ROOT, "dist", target);
  mkdirSync(distRoot, { recursive: true });
  const desks = [];
  for (const desk of Object.values(DESKS)) {
    desks.push(await buildDesk(desk, urls, distRoot, quiet));
  }
  const mitraBuild = join(ROOT, "scripts", "build-mitra.mjs");
  let mitra = null;
  if (existsSync(mitraBuild)) {
    const { buildMitra } = await import(mitraBuild);
    const pageHeaders = (network, partners) => headers(network, partners, target === "prod");
    mitra = await buildMitra({ urls, distRoot, desks, quiet, helpers: { MODEL: MODEL.name, copyBase, stylesheet, favicon, headers: pageHeaders, manifest, buildNetwork, fill, originOf, ROOT } });
  }
  for (const site of ["mitra", ...desks.map((d) => d.id)]) {
    if (existsSync(join(distRoot, site, "index.html"))) {
      addModulePreload(join(distRoot, site));
    }
  }
  const summary = { target, built: new Date().toISOString(), mitra, desks };
  writeFileSync(join(distRoot, "build-summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
  return summary;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { target, quiet } = parseArgs(process.argv.slice(2));
  const summary = await buildAll(target, quiet);
  console.log(`Built ${target}: ${summary.desks.map((d) => `${d.id} (${d.schemes} schemes, sha256 ${d.sha256.slice(0, 12)}…)`).join(", ")}${summary.mitra ? ", mitra" : ""}.`);
}
