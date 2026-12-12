import sharp from "sharp";
import { icon, symbol } from "./artwork";
import { markHeight, markWidth, styles, tile, type Style } from "./settings";
import { designSheet } from "./sheet";
import { readMaster, svg } from "./svg";

export type Files = Record<string, Buffer>;

function validate(variants: Style[]) {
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

function png(source: string, width: number) {
  return sharp(Buffer.from(source), { density: width > 512 ? 288 : 72 })
    .resize(width)
    .png()
    .toBuffer();
}

export function preview(master = readMaster(), variants = styles) {
  validate(variants);
  return designSheet(master, variants);
}

export async function buildAssets(master = readMaster(), variants = styles) {
  validate(variants);
  const assets: Files = {};
  for (const style of variants) {
    const { name } = style;
    const variant = name.toLowerCase();
    const mark = svg(master, `${name} Mark`, markWidth, markHeight, symbol(master.mark, style));
    const square = svg(master, `${name} Icon`, 512, 512, icon(master.mark, style), `0 0 ${tile.size} ${tile.size}`);
    assets[`${variant}/mark.svg`] = Buffer.from(mark);
    assets[`${variant}/mark.png`] = await png(mark, 4 * markWidth);
    assets[`${variant}/icon.svg`] = Buffer.from(square);
    assets[`${variant}/icon.png`] = await png(square, 512);
  }
  return assets;
}
