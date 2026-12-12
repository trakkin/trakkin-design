import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { buildAssets, preview } from "../tools/assets";
import { styles } from "../tools/settings";
import { readMaster } from "../tools/svg";

test("the sheet links to one master", () => {
  const sheet = preview();
  assert.equal(sheet.match(/id="logo-sheet-mark"/g)?.length, 1);
  assert.match(sheet, /xlink:href="#logo-sheet-mark"/);
  assert.match(sheet, /<defs><g [^>]*id="logo-sheet-mark"/);
  assert.doesNotMatch(sheet, /<text|@font-face/);
});

test("bad references, duplicate IDs and invalid styles fail before rendering", () => {
  const master = readMaster();
  assert.throws(() => preview({ ...master, mark: master.mark.replace("url(#over)", "url(#missing)") }), /Unknown SVG/);
  assert.throws(() => preview({ ...master, mark: master.mark + master.mark }), /Duplicate SVG/);
  const clip = (reference: string) => preview({ ...master, mark: master.mark.replace("url(#over)", reference) });
  assert.match(clip("url( '#over' )"), /url\(#logo-sheet-over\)/);
  assert.throws(() => clip("url(https://example.invalid/clip)"), /local SVG reference/);
  assert.throws(() => preview(master, [styles[0], styles[0]]), /distinct style names/);
  assert.throws(() => preview(master, [{ ...styles[0], name: "../other" }]), /Invalid style/);
});

test("master edits propagate to all drawings without lettering or fonts", async () => {
  const source = readFileSync(new URL("../tools/mark.svg", import.meta.url), "utf8");
  const master = readMaster(source.replace('id="left-k"', 'id="left-k" transform="translate(1 0)"'));
  const variants = styles.map((style) => ({ ...style, foreground: "#6C40DC" }));
  for (const [name, data] of Object.entries(await buildAssets(master, variants))) {
    if (!name.endsWith(".svg")) continue;
    const svg = data.toString();
    assert.equal(svg.match(/transform="translate\(1 0\)"/g)?.length, 1, name);
    assert.match(svg, /stroke="#6C40DC"/, name);
    assert.doesNotMatch(svg, /<text|@font-face/, name);
  }
});

test("the importable brand files are in sync with the master and palette", async () => {
  const assets = await buildAssets();
  const root = fileURLToPath(new URL("../assets/", import.meta.url));
  const paths = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(root, join(entry.parentPath, entry.name)).split(sep).join("/"));
  assert.deepEqual(paths.sort(), Object.keys(assets).sort());
  for (const [name, data] of Object.entries(assets)) {
    const shipped = readFileSync(new URL(import.meta.resolve(`@trakkin/brand/${name}`)));
    assert.ok(shipped.equals(data), `Run pnpm generate to refresh ${name}`);
  }
});
