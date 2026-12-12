import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { buildAssets } from "./assets";

const directory = resolve(import.meta.dirname, "../assets");

const assets = await buildAssets();
rmSync(directory, { recursive: true, force: true });
for (const [name, data] of Object.entries(assets)) {
  const path = join(directory, name);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
}
