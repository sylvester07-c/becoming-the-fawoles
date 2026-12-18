// Create the static output directory used by Vercel and other static hosts.
import { cp, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../", import.meta.url)));
const source = path.join(root, "public");
const output = path.join(root, "dist");
if (path.dirname(output) !== root || path.basename(output) !== "dist")
  throw new Error("Unexpected build path.");
await rm(output, { recursive: true, force: true });
await cp(source, output, { recursive: true });
console.log(
  "Static website copied from public/ to dist/. Ready to deploy.",
);
