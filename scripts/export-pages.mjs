import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const docs = join(root, "docs");
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const workerUrl = new URL("../dist/server/index.js", import.meta.url);
const { default: worker } = await import(workerUrl.href);
const response = await worker.fetch(
  new Request(`http://localhost${basePath}/`, { headers: { accept: "text/html" } }),
  { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
  { waitUntil() {}, passThroughOnException() {} },
);

if (!response.ok) throw new Error(`Static export failed with ${response.status}`);
await rm(docs, { recursive: true, force: true });
await mkdir(docs, { recursive: true });
await writeFile(join(docs, "index.html"), await response.text());
const client = join(root, "dist", "client");
const scopedDir = basePath.replace(/^\/+/, "").replace(/\/+$/, "");
for (const entry of await readdir(client, { withFileTypes: true })) {
  if (entry.name === scopedDir) continue;
  await cp(join(client, entry.name), join(docs, entry.name), { recursive: true });
}
if (scopedDir) await cp(join(client, scopedDir), docs, { recursive: true });
await writeFile(join(docs, ".nojekyll"), "");
console.log(`GitHub Pages snapshot written to ${docs}`);
