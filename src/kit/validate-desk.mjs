#!/usr/bin/env node
// Scheme Desk Kit validator: checks a yojana-desk/v1 rules file, or a live desk.
//
//   node src/kit/validate-desk.mjs path/to/schemes.json
//   node src/kit/validate-desk.mjs https://desk.example/my_scheme_desk
//
// A file is checked against the format and its SHA-256 is printed, ready for the
// manifest's scheme_rules.sha256. A network URL is read the way Yojana Mitra reads it:
// manifest, pinned fingerprint, then the format. Exit code 0 means usable.
import { readFile } from "node:fs/promises";
import { FORMAT, sha256Hex, validateDesk } from "./desk-format.js";
import { loadDesk } from "./desk-client.js";

/**
 * Check one rules file on disk.
 *
 * :param path: The file's path.
 * :return: A promise of the exit code.
 */
async function checkFile(path) {
  const text = await readFile(path, "utf8");
  let doc;
  try {
    doc = JSON.parse(text);
  } catch (error) {
    console.log(`NOT VALID: ${path} is not JSON (${error.message}).`);
    return 1;
  }
  const result = validateDesk(doc);
  if (!result.ok) {
    console.log(`NOT VALID ${FORMAT}: ${path}`);
    for (const e of result.errors) {
      console.log(`  - ${e}`);
    }
    return 1;
  }
  console.log(`VALID ${FORMAT}: ${result.schemes} schemes from "${doc.desk.name.en}".`);
  console.log(`sha256: ${await sha256Hex(text)}`);
  console.log("Put that fingerprint in agent-manifest.json under scheme_rules.sha256.");
  return 0;
}

/**
 * Check a live desk by its network URL.
 *
 * :param url: The network URL.
 * :return: A promise of the exit code.
 */
async function checkDesk(url) {
  const loaded = await loadDesk(url);
  if (!loaded.ok) {
    console.log(`REFUSED: ${loaded.reason}`);
    return 1;
  }
  const d = loaded.desk;
  console.log(`USABLE: "${d.label}" publishes ${d.schemes.length} schemes (${FORMAT}).`);
  console.log(`rules: ${d.rules_url}`);
  console.log(`sha256: ${d.sha256} (matches the manifest)`);
  return 0;
}

const target = process.argv[2];
if (!target) {
  console.log("Usage: node src/kit/validate-desk.mjs <schemes.json | desk network URL>");
  process.exit(2);
}
process.exit(/^https?:\/\//.test(target) ? await checkDesk(target) : await checkFile(target));
