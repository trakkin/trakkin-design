import { desktop, icon, mobileIcon, symbol } from "./artwork";
import { banner } from "./banner";
import { frames, icns, ico, png } from "./icons";
import { canvas, faviconSizes, markHeight, markWidth, styles, tile, type Style } from "./settings";
import { designSheet } from "./sheet";
import { readMaster, svg, type Master } from "./svg";

export type Files = Record<string, Buffer>;

function validate(variants: Style[]) {
  if (!faviconSizes.length || faviconSizes.some((n) => !Number.isInteger(n) || n < 1 || n > 64)) {
    throw new Error("Favicon sizes must be integers between 1 and 64");
  }
  const names = new Set(variants.map(({ name }) => name.toLowerCase()));
  if (!names.size || names.size !== variants.length) throw new Error("Expected distinct style names");
  for (const { name, foreground, accent = foreground, background } of variants) {
    if (!/^[A-Za-z][\w-]*$/.test(name)) throw new Error(`Invalid style name: ${name}`);
    if (
      ![foreground, accent, background].every((color) => /^#[\da-f]{6}$/i.test(color)) ||
      foreground.toLowerCase() === background.toLowerCase() ||
      accent.toLowerCase() === background.toLowerCase()
    ) {
      throw new Error(`Expected hex colors distinct from the background for ${name}`);
    }
  }
}

async function icons(master: Master, style: Style, kit: Files, assets: Files) {
  const { name } = style;
  const variant = name.toLowerCase();
  const prefix = `trakkin-${variant}-`;
  function add(path: string, data: string | Buffer) {
    const key = `${variant}/${path}`;
    if (key in kit) throw new Error(`Duplicate brand output: ${key}`);
    const bytes = typeof data === "string" ? Buffer.from(data) : data;
    kit[key] = bytes;
    return bytes;
  }

  function pair(path: string, vector: string, raster: Buffer, asset?: string) {
    const svgBytes = add(`${path}.svg`, vector);
    add(`${path}.png`, raster);
    if (asset) {
      const key = `${variant}/${asset}`;
      assets[`${key}.svg`] = svgBytes;
      assets[`${key}.png`] = raster;
    }
  }

  const mark = svg(master, `${name} Mark`, markWidth, markHeight, symbol(master.mark, style));
  pair(`${prefix}mark`, mark, await png(mark, { width: 4 * markWidth }), "mark");

  const square = svg(master, `${name} Icon`, 512, 512, icon(master.mark, style), `0 0 ${tile.size} ${tile.size}`);
  const favicon = frames(square);
  pair(`${prefix}icon`, square, await favicon(512), "icon");
  add("favicon/favicon.svg", square);
  for (const size of faviconSizes) add(`favicon/favicon-${size}.png`, await favicon(size));
  add("favicon/favicon.ico", await ico(favicon, faviconSizes));

  const desk = desktop(master.mark, style);
  const windows = svg(master, `${name} Desktop`, canvas, canvas, desk);
  const mac = svg(master, `${name} Desktop`, canvas, canvas, desk, `-96 -96 ${canvas + 192} ${canvas + 192}`);
  const path = `desktop/${prefix}desktop`;
  pair(path, windows, await png(windows));
  add(`${path}.ico`, await ico(frames(windows)));
  add(`${path}.icns`, await icns(frames(mac)));

  const standard = svg(master, `${name} Mobile`, canvas, canvas, mobileIcon(master.mark, style, "standard"));
  const maskable = svg(master, `${name} Maskable`, canvas, canvas, mobileIcon(master.mark, style, "maskable"));
  pair(`mobile/${prefix}mobile`, standard, await png(standard, { opaque: true }));
  add(`mobile/${prefix}maskable.svg`, maskable);
  add("mobile/apple-touch-icon.png", await png(standard, { width: 180, opaque: true }));
  for (const width of [192, 512]) {
    add(`mobile/icon-${width}.png`, await png(standard, { width, opaque: true }));
    add(`mobile/maskable-${width}.png`, await png(maskable, { width, opaque: true }));
  }
}

export function preview(master = readMaster(), variants = styles) {
  validate(variants);
  return designSheet(master, variants);
}

export async function buildKit(master = readMaster(), variants = styles) {
  const kit: Files = {};
  const assets: Files = {};
  const sheet = preview(master, variants);
  kit["trakkin-design-sheet.svg"] = Buffer.from(sheet);
  kit["trakkin-design-sheet.png"] = await png(sheet, { opaque: true });
  kit["trakkin-banner.png"] = await banner(master, variants[0]);
  assets["banner.png"] = kit["trakkin-banner.png"];
  for (const style of variants) await icons(master, style, kit, assets);
  return { kit, assets };
}
