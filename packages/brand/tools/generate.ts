import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { zipSync } from "fflate";
import { buildKit, preview, type Files } from "./kit";

type Options = { out?: string; preview?: boolean };

const root = resolve(import.meta.dirname, "..");
const kitName = "trakkin-assets";
const archiveName = `${kitName}.zip`;
const marker = ".trakkin-generated";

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

function existing(path: string) {
  const info = lstatSync(path, { throwIfNoEntry: false });
  if (info?.isSymbolicLink()) throw new Error(`Refusing to replace a symlink: ${path}`);
  return info;
}

function checkContents(directory: string, files: Files, prefix = "") {
  if (!existing(directory)) return;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const key = prefix + entry.name;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      checkContents(path, files, `${key}/`);
    } else if (!entry.isFile() || !Object.hasOwn(files, key)) {
      throw new Error(`Refusing to remove an unexpected file: ${path}`);
    }
  }
}

function checkKit(directory: string) {
  const folder = existing(join(directory, kitName));
  const zip = existing(join(directory, archiveName));
  const stamp = existing(join(directory, marker));
  if (!folder && !zip && !stamp) return;
  if (!stamp?.isFile() || stamp.size !== 0 || (folder && !folder.isDirectory()) || (zip && !zip.isFile())) {
    throw new Error(`Refusing to replace an unmanaged kit in ${directory}`);
  }
}

function writePreview(directory: string, stage: string) {
  const path = join(directory, "preview.svg");
  const prior = existing(path);
  const generated = /^<svg [^>]*aria-labelledby="logo-sheet-title">\s*<title id="logo-sheet-title">/;
  if (prior && (!prior.isFile() || !generated.test(readFileSync(path, "utf8")))) {
    throw new Error(`Refusing to replace an unmanaged preview in ${directory}`);
  }
  const file = join(stage, "preview.svg");
  writeFileSync(file, preview());
  renameSync(file, path);
  return path;
}

function replaceOutputs(stage: string, destinations: string[]) {
  const undo: Array<() => void> = [];
  try {
    for (const destination of destinations) {
      const name = basename(destination);
      const source = join(stage, name);
      const backup = join(stage, `previous-${name}`);
      if (existing(destination)) {
        renameSync(destination, backup);
        undo.push(() => renameSync(backup, destination));
      }
      renameSync(source, destination);
      undo.push(() => renameSync(destination, source));
    }
  } catch (error) {
    const errors = [error];
    for (const restore of undo.reverse()) {
      try {
        restore();
      } catch (cause) {
        errors.push(cause);
      }
    }
    if (errors.length > 1) {
      throw new AggregateError(errors, `Could not restore all outputs. Backups remain in ${stage}`);
    }
    throw error;
  }
}

export async function generate({ out, preview: previewOnly }: Options = {}) {
  const directory = out === undefined ? join(root, "dist") : resolve(out);
  existing(directory);
  mkdirSync(directory, { recursive: true });
  if (!previewOnly) checkKit(directory);
  const output = previewOnly ? undefined : await buildKit();
  const stage = mkdtempSync(join(directory, ".trakkin-"));
  let committed = false;
  try {
    if (!output) return writePreview(directory, stage);
    const { kit, assets } = output;
    writeFiles(join(stage, kitName), kit);
    writeFileSync(join(stage, archiveName), archive(kit));
    writeFileSync(join(stage, marker), "");
    const zip = join(directory, archiveName);
    const folder = join(directory, kitName);
    const destinations = [folder, zip];
    if (out === undefined) {
      const shipped = join(root, "assets");
      checkContents(shipped, assets);
      writeFiles(join(stage, "assets"), assets);
      destinations.push(shipped);
    }
    destinations.push(join(directory, marker));
    checkKit(directory);
    checkContents(folder, kit);
    replaceOutputs(stage, destinations);
    committed = true;
    return zip;
  } finally {
    if (committed || !readdirSync(stage).some((name) => name.startsWith("previous-"))) {
      rmSync(stage, { recursive: true, force: true });
    }
  }
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { out: { type: "string" }, preview: { type: "boolean" } } });
  console.log(await generate(values));
}
