import { canvas, markHeight, markWidth, mobile, tile, type Style } from "./settings";
import { background, place } from "./svg";

export function symbol(mark: string, style: Style) {
  return `<g stroke="${style.foreground}" color="${style.accent ?? style.foreground}">${mark}</g>`;
}

export function centeredMark(mark: string, style: Style, x: number, y: number, height: number) {
  const scale = height / markHeight;
  return place(symbol(mark, style), x - (markWidth / 2 - 8) * scale, y - height / 2, scale);
}

export function icon(mark: string, style: Style) {
  return background(tile.size, tile.size, style.background, tile.radius) + place(symbol(mark, style), tile.x, tile.y);
}

export function desktop(mark: string, style: Style) {
  const inset = 22;
  return place(icon(mark, style), inset, inset, (canvas - 2 * inset) / tile.size);
}

export function mobileIcon(mark: string, style: Style, kind: keyof typeof mobile) {
  return background(canvas, canvas, style.background) + centeredMark(mark, style, canvas / 2, canvas / 2, mobile[kind]);
}
