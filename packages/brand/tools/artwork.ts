import { tile, type Style } from "./settings";
import { background, place } from "./svg";

export function symbol(mark: string, style: Style) {
  return `<g stroke="${style.foreground}" color="${style.accent ?? style.foreground}">${mark}</g>`;
}

export function icon(mark: string, style: Style) {
  return background(tile.size, tile.size, style.background, tile.radius) + place(symbol(mark, style), tile.x, tile.y);
}
