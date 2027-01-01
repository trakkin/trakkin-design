import { readFileSync } from "node:fs";
import sharp from "sharp";
import { symbol } from "./artwork";
import { png } from "./icons";
import { markHeight, type Style } from "./settings";
import { place, svg, type Master } from "./svg";

const wordmark = readFileSync(new URL("./wordmark.svg", import.meta.url), "utf8");

// Use a snapshot of the docs demo so the kit can build without a running app.
const catalog = readFileSync(new URL("./catalog.webp", import.meta.url));

export async function banner(master: Master, style: Style) {
  // The SVG renderer can't decode embedded WebP images.
  const screenshot = await sharp(catalog).png().toBuffer();
  const content = `<defs>
  <clipPath id="frame"><rect width="1200" height="280" rx="24"/></clipPath>
  <clipPath id="window"><rect width="646" height="424" rx="11"/></clipPath>
  <radialGradient id="glow">
    <stop stop-color="#65AC51" stop-opacity=".49"/>
    <stop offset="1" stop-color="#65AC51" stop-opacity="0"/>
  </radialGradient>
</defs>
<g clip-path="url(#frame)">
  <rect width="1200" height="280" fill="#0D1211"/>
  <ellipse cx="945" cy="91" rx="638" ry="384" fill="url(#glow)"/>
  <g transform="translate(617 58) rotate(-5)">
    <rect x="-6" y="-6" width="658" height="436" rx="16" fill="#D8F1DA" opacity=".2"/>
    <rect x="-3" y="-3" width="652" height="430" rx="14" fill="#111714"/>
    <image width="646" height="424" clip-path="url(#window)" xlink:href="data:image/png;base64,${screenshot.toString("base64")}"/>
  </g>
  ${place(symbol(master.mark, style), 77, 81, 118 / markHeight)}
  <g fill="${style.accent ?? style.foreground}">${place(wordmark, 190, 106, 313 / 3384)}</g>
</g>`;
  return png(svg(master, "Banner", 1920, 448, content, "0 0 1200 280"));
}
