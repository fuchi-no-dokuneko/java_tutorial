import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const SITE_ROOT = path.resolve(path.dirname(__filename), "..");
const DIST_ROOT = path.join(SITE_ROOT, "dist");

const args = new Map();
for (let index = 2; index < process.argv.length; index += 2) {
  args.set(process.argv[index], process.argv[index + 1]);
}

const host = args.get("--host") ?? process.env.HOST ?? "0.0.0.0";
const port = Number(args.get("--port") ?? process.env.PORT ?? "8080");

if (!fs.existsSync(path.join(DIST_ROOT, "index.html"))) {
  console.error("Missing dist/index.html. Run npm run build first.");
  process.exit(1);
}

const contentTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".html", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".txt", "text/plain; charset=utf-8"]
]);

const server = http.createServer((request, response) => {
  try {
    const requestUrl = new URL(request.url ?? "/", `http://${request.headers.host ?? `${host}:${port}`}`);
    const filePath = resolveRequestPath(requestUrl.pathname);

    if (!filePath) {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("Not found\n");
      return;
    }

    const ext = path.extname(filePath);
    response.writeHead(200, {
      "content-type": contentTypes.get(ext) ?? "application/octet-stream",
      "cache-control": "no-store"
    });
    fs.createReadStream(filePath).pipe(response);
  } catch (error) {
    response.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    response.end(`Server error: ${error.message}\n`);
  }
});

server.listen(port, host, () => {
  console.log(`Serving Cloudflare Pages build from ${DIST_ROOT}`);
  console.log(`Local URL: http://${host}:${port}/`);
  if (host === "0.0.0.0") {
    console.log(`Loopback URL: http://127.0.0.1:${port}/`);
  }
  console.log("Press Ctrl+C to stop.");
});

function resolveRequestPath(pathname) {
  const decoded = decodeURIComponent(pathname);
  const safePath = path.normalize(decoded).replace(/^(\.\.[/\\])+/, "");
  const candidates = [];

  if (safePath.endsWith("/")) {
    candidates.push(path.join(DIST_ROOT, safePath, "index.html"));
  } else {
    candidates.push(path.join(DIST_ROOT, safePath));
    candidates.push(path.join(DIST_ROOT, safePath, "index.html"));
    candidates.push(path.join(DIST_ROOT, `${safePath}.html`));
  }

  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    if (resolved.startsWith(DIST_ROOT) && fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      return resolved;
    }
  }

  return null;
}
