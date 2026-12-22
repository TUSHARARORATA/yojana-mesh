#!/usr/bin/env node
// Serves the three local sites, each on its own host name and port, with the same headers
// Netlify sends from each site's _headers file:
//   Yojana Mitra       http://localhost:8080/
//   Central desk       http://127.0.0.1:8081/
//   Karnataka desk     http://[::1]:8082/
// Run `node scripts/build.mjs --target local` first.
import http from "node:http";
import { readFileSync, existsSync, statSync, realpathSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { PORTS } from "../src/config.mjs";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".hocon": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

/**
 * Parse a Netlify _headers file.
 *
 * :param text: The file's text.
 * :return: [{path, headers: [[name, value]]}].
 */
export function parseHeaders(text) {
  const rules = [];
  let current = null;
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) {
      continue;
    }
    if (!/^\s/.test(line)) {
      current = { path: line.trim(), headers: [] };
      rules.push(current);
    } else if (current) {
      const i = line.indexOf(":");
      current.headers.push([line.slice(0, i).trim(), line.slice(i + 1).trim()]);
    }
  }
  return rules;
}

/**
 * :param rules: Parsed _headers rules.
 * :param path: The request path.
 * :return: The headers that apply, later rules winning.
 */
export function headersFor(rules, path) {
  const out = {};
  for (const rule of rules) {
    const hit = rule.path.endsWith("/*") ? path.startsWith(rule.path.slice(0, -1)) : rule.path === path;
    if (hit) {
      for (const [k, v] of rule.headers) {
        out[k] = v;
      }
    }
  }
  return out;
}

/**
 * Start one static server.
 *
 * :param dir: The site folder.
 * :param host: The address to listen on.
 * :param port: The port.
 * :return: The server.
 */
export function serve(dir, host, port) {
  const base = realpathSync(dir);
  const server = http.createServer((req, res) => {
    // Read on each request, so a rebuild needs no restart.
    const rules = existsSync(join(base, "_headers")) ? parseHeaders(readFileSync(join(base, "_headers"), "utf8")) : [];
    let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path.endsWith("/")) {
      path += "index.html";
    }
    const file = resolve(base, `.${path}`);
    if (!file.startsWith(base + sep) || !existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
      return;
    }
    const headers = { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream", "Cache-Control": "no-cache", ...headersFor(rules, path) };
    if (path.endsWith("/index.html")) {
      Object.assign(headers, headersFor(rules, path.replace(/index\.html$/, "")));
    }
    res.writeHead(200, headers);
    res.end(readFileSync(file));
  });
  server.listen(port, host);
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dist = join(ROOT, "dist", "local");
  serve(join(dist, "mitra"), "::", PORTS.mitra);
  serve(join(dist, "central"), "127.0.0.1", PORTS.central);
  serve(join(dist, "karnataka"), "::1", PORTS.karnataka);
  console.log("Yojana Mitra   http://localhost:8080/");
  console.log("Central desk   http://127.0.0.1:8081/");
  console.log("Karnataka desk http://[::1]:8082/");
}
