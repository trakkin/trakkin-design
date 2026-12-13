import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { zipSync } from "fflate";
import { buildKit, preview, type Files } from "./kit";

type Options = { out?: string; preview?: boolean };

const root = resolve(import.meta.dirname, "..");
const kitName = "trakkin-assets";

function writeFiles(directory: string, files: Files) {
  for (const [name, data] of Object.entries(files)) {
    const path = join(directory, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, data);
  }
}

function archive(kit: Files) {
  const entries = Object.keys(kit)
    .sort()
    .map((name) => [`${kitName}/${name}`, kit[name]]);
  return zipSync(Object.fromEntries(entries), { mtime: new Date(1980, 0, 1), level: 9 });
}

function replaceFiles(directory: string, files: Files) {
  rmSync(directory, { recursive: true, force: true });
  writeFiles(directory, files);
}

export async function generate({ out, preview: previewOnly }: Options = {}) {
  const directory = out === undefined ? join(root, "dist") : resolve(out);
  if (previewOnly) {
    writeFiles(directory, { "preview.svg": Buffer.from(preview()) });
    return join(directory, "preview.svg");
  }
  const { kit, assets } = await buildKit();
  replaceFiles(join(directory, kitName), kit);
  const zip = join(directory, `${kitName}.zip`);
  writeFileSync(zip, archive(kit));
  if (out === undefined) replaceFiles(join(root, "assets"), assets);
  return zip;
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { out: { type: "string" }, preview: { type: "boolean" } } });
  console.log(await generate(values));
}
