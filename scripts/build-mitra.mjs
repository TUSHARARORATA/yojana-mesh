// Builds the Yojana Mitra site (the citizen's assistant). Called by scripts/build.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DESKS, MITRA, RULES_UPDATED } from "../src/config.mjs";

/**
 * :param o: {urls, distRoot, desks, quiet, helpers}.
 * :return: A promise of {url, network_url}.
 */
export async function buildMitra({ urls, distRoot, desks, quiet, helpers }) {
  const { copyBase, stylesheet, favicon, headers, manifest, buildNetwork, fill, originOf, ROOT } = helpers;
  const out = join(distRoot, "mitra");
  copyBase(join(ROOT, "src", "sites", "mitra"), out);
  const known = desks.map((d) => ({
    id: d.id,
    names: DESKS[d.id].name,
    about: DESKS[d.id].about,
    url: d.url,
    network_url: d.network_url,
  }));
  writeFileSync(join(out, "js", "mitra-data.js"),
    "// Written by scripts/build.mjs: the scheme desks Yojana Mitra knows by default.\n"
    + `export const KNOWN_DESKS = ${JSON.stringify(known)};\n`);
  writeFileSync(join(out, "desks.json"), `${JSON.stringify({ format: "yojana-desk/v1", desks: known.map(({ id, names, about, url, network_url }) => ({ id, name: names.en, about: about.en, url, network_url })) }, null, 2)}\n`);
  const central = desks.find((d) => d.id === "central");
  const karnataka = desks.find((d) => d.id === "karnataka");
  const values = { MODEL: helpers.MODEL, CENTRAL_NETWORK_URL: central.network_url, KARNATAKA_NETWORK_URL: karnataka.network_url, RULES_UPDATED };
  writeFileSync(join(out, `${MITRA.network}.hocon`), fill(readFileSync(join(ROOT, "src", "sites", "mitra", "mitra.hocon.tmpl"), "utf8"), values));
  writeFileSync(join(out, "index.html"), fill(readFileSync(join(out, "index.html"), "utf8"), values));
  writeFileSync(join(out, "styles.css"), stylesheet({ ...MITRA.theme, soft: "#e9eefb" }));
  writeFileSync(join(out, "favicon.svg"), favicon(MITRA.theme.primary, "Y"));
  const peers = desks.map((d) => originOf(d.url));
  const m = manifest({
    brand: "Yojana Mitra Assistant",
    network: MITRA.network,
    front: MITRA.front,
    description: "Finds the farm schemes you can get: reads each scheme desk's published rules after you allow it and decides eligibility in your browser; your answers never go to the desks.",
    tags: ["agentified-website", "yojana-desk-client", "india", "farmers", "government-schemes", "privacy"],
    samples: [
      "I farm 2 acres of my own land near Belagavi, I'm 34 and my family doesn't pay income tax. Which schemes can I get?",
      "ನನಗೆ 3 ಎಕರೆ ಸ್ವಂತ ಜಮೀನಿದೆ, ಬೆಲ್ಲ ಮಾಡುವ ಘಟಕ ಆರಂಭಿಸಲು ಸಹಾಯ ಬೇಕು. ಯಾವ ಯೋಜನೆ ಸಿಗುತ್ತದೆ?",
      "What documents do I need for PMFME, and where do I apply?",
      "Start my application for PM-KISAN.",
      "Can you just tell the bank to give me the loan today?",
    ],
    peers,
    note: "Calls only the scheme desks in allowed_peers, after the visitor agrees on a card; reads their public rules files after the same consent.",
    theme: MITRA.theme,
    agentTools: ["get_mitra_state", "set_answers", "check_schemes"],
  });
  m.yojana_desks = { format: "yojana-desk/v1", directory: "./desks.json" };
  writeFileSync(join(out, "agent-manifest.json"), `${JSON.stringify(m, null, 2)}\n`);
  writeFileSync(join(out, "links.json"), `${JSON.stringify({ version: 1, networks: { [MITRA.network]: {} } }, null, 2)}\n`);
  writeFileSync(join(out, "_headers"), headers(MITRA.network, peers));
  buildNetwork(out, MITRA.network, quiet);
  return { url: urls.mitra, network_url: `${urls.mitra}${MITRA.network}` };
}
