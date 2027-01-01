import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, sep } from "node:path";
import { test, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { unzipSync } from "fflate";
import sharp from "sharp";
import { generate } from "../tools/generate";
import { buildKit, preview } from "../tools/kit";
import { faviconSizes, styles } from "../tools/settings";
import { readMaster } from "../tools/svg";

function output(context: TestContext) {
  const out = mkdtempSync(join(tmpdir(), "brand kit-"));
  context.after(() => rmSync(out, { recursive: true, force: true }));
  return out;
}

test("the editable preview links to one master and does not write a kit", async (context) => {
  const out = output(context);
  const sheet = readFileSync(await generate({ out, preview: true }), "utf8");
  assert.equal(sheet.match(/id="logo-sheet-mark"/g)?.length, 1);
  assert.match(sheet, /xlink:href="#logo-sheet-mark"/);
  assert.match(sheet, /<defs><g [^>]*id="logo-sheet-mark"/);
  assert.doesNotMatch(sheet, /<text|@font-face/);
  assert.deepEqual(readdirSync(out), ["preview.svg"]);
});

test("previews can replace their own output but not another drawing or a symlink", async (context) => {
  const out = output(context);
  const path = await generate({ out, preview: true });
  assert.equal(await generate({ out, preview: true }), path);
  writeFileSync(path, "my drawing");
  await assert.rejects(generate({ out, preview: true }), /unmanaged preview/);
  assert.equal(readFileSync(path, "utf8"), "my drawing");
  const target = join(out, "original.svg");
  writeFileSync(target, "keep");
  rmSync(path);
  symlinkSync(target, path);
  await assert.rejects(generate({ out, preview: true }), /symlink/);
  assert.equal(readFileSync(target, "utf8"), "keep");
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
  const { kit } = await buildKit(master, variants);
  for (const [name, data] of Object.entries(kit)) {
    if (!name.endsWith(".svg")) continue;
    const svg = data.toString();
    assert.equal(svg.match(/transform="translate\(1 0\)"/g)?.length, 1, name);
    assert.match(svg, /stroke="#6C40DC"/, name);
    assert.doesNotMatch(svg, /<text|@font-face/, name);
  }
});

test("the importable brand files are in sync with the master and palette", async () => {
  const { assets } = await buildKit();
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

test("the kit contains complete, reproducible archives and platform icon sizes", async (context) => {
  const out = output(context);
  const archive = readFileSync(await generate({ out }));
  const files = unzipSync(archive);
  for (const path of Object.keys(files)) {
    assert.equal(path, path.toLowerCase());
  }
  const directory = join(out, "trakkin-assets");
  const paths = readdirSync(directory, { recursive: true, withFileTypes: true }).filter((file) => file.isFile());
  assert.equal(paths.length, Object.keys(files).length);
  for (const [path, bytes] of Object.entries(files)) assert.ok(readFileSync(join(out, path)).equals(bytes), path);

  const banner = sharp(join(directory, "trakkin-banner.png"));
  const { width, height } = await banner.metadata();
  assert.deepEqual([width, height], [1920, 448]);
  // A missing screenshot still renders a valid PNG with an empty dark window.
  const window = await banner.extract({ left: 1100, top: 160, width: 800, height: 280 }).greyscale().raw().toBuffer();
  assert.ok(
    window.some((value) => value > 200),
    "Expected the catalog in the banner",
  );

  for (const { name } of styles) {
    const style = join(directory, name.toLowerCase());
    assert.deepEqual(readdirSync(join(style, "favicon")).sort(), [
      ...[16, 24, 32, 48, 64].map((size) => `favicon-${size}.png`),
      "favicon.ico",
      "favicon.svg",
    ]);
    for (const size of faviconSizes) {
      const info = await sharp(join(style, `favicon/favicon-${size}.png`)).metadata();
      assert.deepEqual([info.width, info.height], [size, size]);
    }
    const mobile = await sharp(join(style, "mobile/maskable-512.png")).metadata();
    assert.deepEqual([mobile.width, mobile.height, mobile.hasAlpha], [512, 512, false]);
    const desktop = join(style, `desktop/trakkin-${name.toLowerCase()}-desktop`);
    await checkIco(readFileSync(`${desktop}.ico`), [16, 24, 32, 48, 64, 128, 256]);
    await checkIco(readFileSync(join(style, "favicon/favicon.ico")), faviconSizes);
    await checkIcns(readFileSync(`${desktop}.icns`));
  }
  assert.ok(archive.equals(readFileSync(await generate({ out }))));
});

async function checkIco(file: Buffer, sizes: number[]) {
  assert.equal(file.readUInt16LE(2), 1);
  assert.equal(file.readUInt16LE(4), sizes.length);
  let offset = 6 + 16 * sizes.length;
  for (const [index, size] of sizes.entries()) {
    const entry = 6 + 16 * index;
    assert.equal(file[entry] || 256, size);
    assert.equal(file[entry + 1] || 256, size);
    assert.equal(file.readUInt32LE(entry + 12), offset);
    const end = offset + file.readUInt32LE(entry + 8);
    const frame = await sharp(file.subarray(offset, end)).metadata();
    assert.deepEqual([frame.format, frame.width, frame.height], ["png", size, size]);
    offset = end;
  }
  assert.equal(offset, file.length);
}

async function checkIcns(file: Buffer) {
  assert.equal(file.toString("ascii", 0, 4), "icns");
  assert.equal(file.readUInt32BE(4), file.length);
  const sizes = new Map<string, number>();
  let offset = 8;
  while (offset < file.length) {
    const tag = file.toString("ascii", offset, offset + 4);
    const end = offset + file.readUInt32BE(offset + 4);
    assert.ok(!sizes.has(tag) && end > offset + 8 && end <= file.length, tag);
    const frame = await sharp(file.subarray(offset + 8, end)).metadata();
    assert.equal(frame.format, "png");
    assert.equal(frame.width, frame.height);
    sizes.set(tag, frame.width);
    offset = end;
  }
  assert.deepEqual(Object.fromEntries(sizes), {
    icp4: 16,
    icp5: 32,
    icp6: 64,
    ic07: 128,
    ic08: 256,
    ic09: 512,
    ic10: 1024,
    ic11: 32,
    ic12: 64,
    ic13: 256,
    ic14: 512,
  });
}

test("regeneration preserves extra files in an existing kit", async (context) => {
  const out = output(context);
  const archive = await generate({ out });
  const previous = readFileSync(archive);
  const extra = join(out, "trakkin-assets/main/notes.txt");
  writeFileSync(extra, "keep");
  await assert.rejects(generate({ out }), /unexpected file/);
  assert.equal(readFileSync(extra, "utf8"), "keep");
  assert.ok(readFileSync(archive).equals(previous));
  assert.ok(!readdirSync(out).some((name) => name.startsWith(".trakkin-") && name !== ".trakkin-generated"));
});

test("generation never replaces an unmanaged export", async (context) => {
  const out = output(context);
  const directory = join(out, "trakkin-assets");
  mkdirSync(directory);
  const sentinel = join(directory, "keep.txt");
  writeFileSync(sentinel, "keep");
  await assert.rejects(generate({ out }), /unmanaged/);
  assert.equal(readFileSync(sentinel, "utf8"), "keep");
  assert.ok(!existsSync(join(out, "trakkin-assets.zip")));
  writeFileSync(join(out, ".trakkin-generated"), "not a marker");
  await assert.rejects(generate({ out }), /unmanaged/);
  assert.equal(readFileSync(sentinel, "utf8"), "keep");
});
