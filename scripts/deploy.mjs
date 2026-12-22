// Deploy the production build to the three Firebase Hosting sites of project yojana-mesh
// (needs `npx firebase-tools login`). Each site's _headers file becomes its Firebase headers.
//   npm run deploy
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { parseHeaders } from "./serve-all.mjs";

const PROJECT = "yojana-mesh";
const SITES = { mitra: "yojana-mesh", central: "yojana-mesh-central", karnataka: "yojana-mesh-karnataka" };

/**
 * :param dir: A built site folder under dist/prod.
 * :return: Firebase headers entries, in _headers order (later entries win).
 */
function firebaseHeaders(dir) {
  return parseHeaders(readFileSync(`dist/prod/${dir}/_headers`, "utf8")).map((rule) => ({
    source: rule.path === "/*" ? "**" : rule.path.endsWith("/*") ? `${rule.path.slice(0, -1)}**` : rule.path,
    headers: rule.headers.map(([key, value]) => ({ key, value })),
  }));
}

const hosting = Object.entries(SITES).map(([dir, site]) => ({
  site,
  public: dir,
  ignore: ["_headers", "**/.*"],
  cleanUrls: false,
  headers: firebaseHeaders(dir),
}));
writeFileSync("dist/prod/firebase.json", JSON.stringify({ hosting }, null, 2));
const only = process.argv[2] ? `hosting:${SITES[process.argv[2]]}` : "hosting";
execFileSync("npx", ["--yes", "firebase-tools", "deploy", "--only", only, "--project", PROJECT, "--config", "dist/prod/firebase.json", "--non-interactive"], { stdio: ["ignore", "inherit", "inherit"] });
