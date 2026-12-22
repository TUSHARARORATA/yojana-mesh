// Deploy the production build to the three Netlify sites (needs `netlify login`).
//   node scripts/build.mjs --target prod && node scripts/deploy.mjs
import { execFileSync } from "node:child_process";

const SITES = { mitra: "yojana-mesh", central: "yojana-mesh-central", karnataka: "yojana-mesh-karnataka" };
for (const [dir, site] of Object.entries(SITES)) {
  console.log(`Deploying ${dir} to ${site}.netlify.app`);
  execFileSync("netlify", ["deploy", "--prod", "--no-build", "--dir", `dist/prod/${dir}`, "--site", site], { stdio: ["ignore", "inherit", "inherit"] });
}
