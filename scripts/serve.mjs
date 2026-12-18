// Optional local preview server. Opening public/index.html directly also works.
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const args = process.argv.slice(2);
const value = (name, fallback) =>
  args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const port = Number(value("--port", "4180"));
const directory = value("--directory", "public");
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("Choose a valid port.");
if (!["public", "dist"].includes(directory))
  throw new Error("Preview either the public or dist folder.");
const root = path.resolve(project, directory);
const entryFiles = new Set([
  "index.html",
  "styles.css",
  "script.js",
  "wedding-config.js",
]);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

const server = createServer(async (request, response) => {
  try {
    if (!["GET", "HEAD"].includes(request.method)) {
      response.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    const pathname = decodeURIComponent(
      new URL(request.url, "http://127.0.0.1").pathname,
    );
    if (pathname === "/favicon.ico") {
      response.writeHead(302, { Location: "/assets/favicon.svg" }).end();
      return;
    }
    const relative = pathname === "/" ? "index.html" : pathname.slice(1);
    const target = path.resolve(root, relative);
    if (
      !target.startsWith(root + path.sep) ||
      (!entryFiles.has(relative) && !relative.startsWith("assets/"))
    ) {
      response.writeHead(404).end("Not found");
      return;
    }
    const info = await stat(target);
    if (!info.isFile()) throw new Error("Not a file");
    response.writeHead(200, {
      "Content-Type": types[path.extname(target)] || "application/octet-stream",
      "Content-Length": info.size,
      "Cache-Control": relative.startsWith("assets/")
        ? "public, max-age=3600"
        : "no-cache",
      "X-Content-Type-Options": "nosniff",
    });
    if (request.method === "HEAD") response.end();
    else createReadStream(target).pipe(response);
  } catch {
    response.writeHead(404).end("Not found");
  }
});

server.listen(port, "127.0.0.1", () =>
  console.log(`Wedding website: http://127.0.0.1:${port}/`),
);
server.on("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
process.on("SIGINT", () => server.close(() => process.exit(0)));
process.on("SIGTERM", () => server.close(() => process.exit(0)));
