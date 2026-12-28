import type { FilterField, SearchFilter } from "./editor";

type FilterLimits = { fields: number; values: number; bytes: number };

type Condition = { field: string; op: string; values: string[] };

type Match = "all" | "any";

type Query<F extends FilterField> = { filters: SearchFilter<F>[]; match: Match };

function serialize(filters: Condition[], match: Match) {
  return JSON.stringify({ match: filters.length > 1 ? match : "all", filters });
}

export function filterBy(field: string, op: string, ...values: string[]) {
  return serialize([{ field, op, values }], "all");
}

function withinLimits(raw: string, filters: { values: string[] }[], limits: FilterLimits) {
  return (
    filters.length <= limits.fields &&
    filters.reduce((count, filter) => count + filter.values.length, 0) <= limits.values &&
    new TextEncoder().encode(raw).length <= limits.bytes
  );
}

export function encodeFilters<F extends FilterField>(filters: SearchFilter<F>[], match: Match, limits: FilterLimits) {
  if (!filters.length) return "";
  const raw = serialize(
    filters.map(({ field, operator, values }) => ({ field: field.name, op: operator.name, values })),
    match,
  );
  if (!withinLimits(raw, filters, limits)) throw new Error("Shorten your filters or remove some values.");
  return raw;
}

export function decodeFilters<F extends FilterField>(raw: string, fields: F[], limits: FilterLimits): Query<F> | null {
  if (!raw) return { match: "all", filters: [] };
  try {
    const { match, filters: items } = JSON.parse(raw);
    if (!["all", "any"].includes(match) || !Array.isArray(items) || !items.length || !withinLimits(raw, items, limits))
      return null;
    const filters: SearchFilter<F>[] = [];
    for (const { field: name, op, values } of items) {
      const field = fields.find((item) => item.name === name);
      const operator = field?.operators.find((item) => item.name === op);
      if (!field || !operator || filters.some((filter) => filter.field === field)) return null;
      if (!Array.isArray(values) || values.some((value) => typeof value !== "string" || !value.trim())) return null;
      if (operator.arity === "list" ? !values.length : values.length !== { none: 0, one: 1, pair: 2 }[operator.arity])
        return null;
      filters.push({ field, operator, values });
    }
    return { match, filters };
  } catch {
    return null;
  }
}
