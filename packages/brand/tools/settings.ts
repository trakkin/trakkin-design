import { readFileSync } from "node:fs";
import postcss from "postcss";

export type Style = { name: string; foreground: string; accent?: string; background: string };

const tokens = postcss.parse(readFileSync(new URL(import.meta.resolve("@trakkin/tokens")), "utf8"));

function color(name: string) {
  const property = `--tk-${name}`;
  const values: string[] = [];
  tokens.walkDecls(property, (declaration) => {
    if (declaration.parent?.type === "rule" && declaration.parent.selector === ":root") {
      values.push(declaration.value);
    }
  });
  if (values.length !== 1 || !/^#[\da-f]{6}$/i.test(values[0])) {
    throw new Error(`Expected one six-digit hex color for ${property} in @trakkin/tokens`);
  }
  return values[0].toUpperCase();
}

export const palette = {
  lime: color("lime"),
  graphite: color("graphite"),
  ink: color("ink"),
  black: "#000000",
  white: "#FFFFFF",
};

export const styles: Style[] = [
  { name: "Main", foreground: palette.lime, accent: palette.white, background: palette.graphite },
  { name: "Alternate", foreground: palette.ink, background: palette.lime },
  { name: "Monochrome", foreground: palette.black, background: palette.white },
];

export const markWidth = 214;
export const markHeight = 282;
export const canvas = 1024;
export const tile = { size: 388, radius: 92, x: 102.2, y: 55.32 };
export const mobile = { standard: 628, maskable: 562 };
export const faviconSizes = [16, 24, 32, 48, 64];
