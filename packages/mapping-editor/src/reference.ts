import type { MappingEntry } from "./types";

export const entryItself = "The entry itself";

export function splitReference(reference: string) {
  const separator = reference.indexOf("://");
  return separator < 0
    ? { namespace: "", id: reference }
    : { namespace: reference.slice(0, separator), id: reference.slice(separator + 3) };
}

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
  const { namespace, id } = splitReference(reference);
  return /^[a-z][a-z0-9._-]*$/.test(namespace) &&
    id &&
    !/[\p{Cc}\p{Cs}]/u.test(id) &&
    new TextEncoder().encode(reference).length <= 4096
    ? reference
    : null;
}

export function unlisted(reference: string): MappingEntry {
  return { reference, title: "", detail: "", image: null, link: null, parts: [] };
}
