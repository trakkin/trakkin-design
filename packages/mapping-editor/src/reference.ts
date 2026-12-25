import type { MappingEntry } from "./types";

export function pastedReference(value: string) {
  let reference = value.trim();
  if (reference.startsWith('"')) {
    try {
      reference = JSON.parse(reference);
    } catch {
      return null;
    }
  }
  if (typeof reference !== "string") return null;
  const separator = reference.indexOf("://");
  const namespace = reference.slice(0, separator);
  const opaque = reference.slice(separator + 3);
  return separator > 0 &&
    /^[a-z][a-z0-9._-]*$/.test(namespace) &&
    opaque &&
    !/[\p{Cc}\p{Cs}]/u.test(opaque) &&
    new TextEncoder().encode(reference).length <= 4096
    ? reference
    : null;
}

export function unlisted(reference: string): MappingEntry {
  return { reference, title: "", detail: "", image: null, link: null, parts: [] };
}
