import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { buildAssets, preview, type Files } from "./assets";

const root = resolve(import.meta.dirname, "..");

function writeFiles(directory: string, files: Files) {
  for (const [name, data] of Object.entries(files)) {
    const path = join(directory, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, data);
  }
}

const { values } = parseArgs({ options: { preview: { type: "boolean" } } });
if (values.preview) {
  writeFiles(join(root, "dist"), { "preview.svg": Buffer.from(preview()) });
  console.log(join(root, "dist/preview.svg"));
} else {
  const directory = join(root, "assets");
  const assets = await buildAssets();
  rmSync(directory, { recursive: true, force: true });
  writeFiles(directory, assets);
}
