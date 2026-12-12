import { centeredMark, desktop, icon, mobileIcon } from "./artwork";
import { canvas, faviconSizes, tile, type Style } from "./settings";
import { background, place, svg, type Master } from "./svg";

export function designSheet(master: Master, styles: Style[]) {
  const mark = '<use xlink:href="#mark"/>';
  const column = 360;
  const width = column * styles.length;
  const height = 700;
  const gap = 16;
  const strip = faviconSizes.reduce((sum, size) => sum + size, 0) + gap * (faviconSizes.length - 1);
  const drawings = [`<defs>${master.mark}</defs>`, background(width, height, "#F0F1EF")];

  for (const [index, style] of styles.entries()) {
    const left = index * column;
    const center = left + column / 2;
    drawings.push(place(background(column, 320, style.background), left, 0));
    drawings.push(centeredMark(mark, style, center, 160, 220));
    let x = center - strip / 2;
    for (const size of faviconSizes) {
      drawings.push(place(icon(mark, style), x, 400 - size / 2, size / tile.size));
      x += size + gap;
    }
    drawings.push(place(desktop(mark, style), center - 144, 492, 128 / canvas));
    drawings.push(place(mobileIcon(mark, style, "standard"), center + 16, 492, 128 / canvas));
  }
  return svg(master, "Logo sheet", width, height, drawings.join("\n"));
}
