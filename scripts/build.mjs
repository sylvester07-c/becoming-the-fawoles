// An optional convenience copy; the source files already run as a static site.
import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../", import.meta.url)));
const output = path.join(root, "dist");
if (path.dirname(output) !== root || path.basename(output) !== "dist")
  throw new Error("Unexpected build path.");
await rm(output, { recursive: true, force: true });
await mkdir(output);
for (const entry of [
  "index.html",
  "styles.css",
  "script.js",
  "wedding-config.js",
  "assets",
]) {
  await cp(path.join(root, entry), path.join(output, entry), {
    recursive: true,
  });
}
console.log(
  "Static website copied to dist/. No compilation or framework required.",
);
