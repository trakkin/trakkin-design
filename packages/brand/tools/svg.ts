import { readFileSync } from "node:fs";
import { DOMParser, XMLSerializer, onErrorStopParsing, type Document } from "@xmldom/xmldom";
import { markHeight, markWidth } from "./settings";

export type Master = { defs: string; mark: string };

const parser = new DOMParser({ onError: onErrorStopParsing });
const xml = new XMLSerializer();

export function escape(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

export function readMaster(source = readFileSync(new URL("./mark.svg", import.meta.url), "utf8")): Master {
  const document = parser.parseFromString(source, "image/svg+xml");
  const root = document.documentElement;
  const defs = document.getElementsByTagName("defs").item(0);
  const mark = document.getElementById("mark");
  if (
    root?.tagName !== "svg" ||
    root.getAttribute("viewBox") !== `0 0 ${markWidth} ${markHeight}` ||
    defs?.parentNode !== root ||
    mark?.tagName !== "g" ||
    mark.parentNode !== root
  ) {
    throw new Error(`Expected a ${markWidth} x ${markHeight} master with definitions and a top-level #mark group`);
  }
  for (const element of [mark, ...mark.getElementsByTagName("*")]) {
    element.removeAttribute("stroke");
    const style = element
      .getAttribute("style")
      ?.split(";")
      .filter((item) => item.trim() && !/^\s*stroke\s*:/i.test(item));
    if (style?.length) element.setAttribute("style", style.join(";"));
    else element.removeAttribute("style");
  }
  const right = document.getElementById("right-k");
  if (right?.parentNode !== mark) throw new Error("Expected #right-k inside #mark");
  right.setAttribute("stroke", "currentColor");
  return { defs: xml.serializeToString(defs), mark: xml.serializeToString(mark) };
}

function scopeReferences(document: Document, prefix: string) {
  const ids = new Map<string, string>();
  const elements = [...document.getElementsByTagName("*")];
  for (const element of elements) {
    const id = element.getAttribute("id");
    if (!id) continue;
    if (ids.has(id)) throw new Error(`Duplicate SVG ID: ${id}`);
    const scoped = `${prefix}-${id}`;
    ids.set(id, scoped);
    element.setAttribute("id", scoped);
  }

  function reference(id: string) {
    const scoped = ids.get(id);
    if (!scoped) throw new Error(`Unknown SVG reference: ${id}`);
    return scoped;
  }

  function fragment(value: string) {
    if (!value.startsWith("#")) throw new Error(`Expected a local SVG reference: ${value}`);
    return `#${reference(value.slice(1))}`;
  }

  for (const element of elements) {
    for (const attr of element.attributes) {
      if (attr.localName === "href") {
        if (element.tagName === "image" && attr.value.startsWith("data:image/png;base64,")) continue;
        attr.value = fragment(attr.value);
      } else if (attr.name === "aria-labelledby" || attr.name === "aria-describedby") {
        attr.value = attr.value.trim().split(/\s+/).map(reference).join(" ");
      } else if (/url\(/i.test(attr.value)) {
        attr.value = attr.value.replace(
          /url\(\s*(["']?)(.*?)\1\s*\)/gi,
          (_, _quote, value: string) => `url(${fragment(value)})`,
        );
      }
    }
  }
}

export function svg(
  master: Master,
  title: string,
  width: number,
  height: number,
  content: string,
  viewBox = `0 0 ${width} ${height}`,
) {
  const document = parser.parseFromString(
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="${width}" height="${height}" viewBox="${viewBox}" role="img" aria-labelledby="title">
<title id="title">Trakkin ${escape(title)}</title>
${master.defs}
${content}
</svg>`,
    "image/svg+xml",
  );
  scopeReferences(document, title.toLowerCase().replaceAll(" ", "-"));
  return `${xml.serializeToString(document)}\n`;
}

export function place(content: string, x: number, y: number, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`;
}

export function background(width: number, height: number, fill: string, radius = 0) {
  return `<rect width="${width}" height="${height}" fill="${fill}" rx="${radius}"/>`;
}
