import type { Composition, Operator, PredicateForm, SelectionForm, StatementForm } from "./types";

export const relations: { value: Operator; label: string; description: string }[] = [
  {
    value: "<=>",
    label: "Equivalent",
    description: "Finishing either side counts for both.",
  },
  {
    value: "=>",
    label: "Implies",
    description: "Finishing the left side also completes the right.",
  },
  {
    value: "!<=>",
    label: "Not equivalent",
    description: "These entries cover different content.",
  },
  {
    value: "!=>",
    label: "Doesn't imply",
    description: "Finishing the left side doesn't count toward the right.",
  },
];

export const modes: { value: Composition; label: string; description?: string }[] = [
  { value: "single", label: "One entry" },
  { value: "ordered", label: "In order", description: "Entries follow one another, top to bottom." },
  { value: "collective", label: "Together", description: "Together the entries cover the same content." },
];

export function selection(reference = ""): SelectionForm {
  return { reference, target: "", predicates: [], start: "", end: "", weight: "" };
}

export function emptyForm(): StatementForm {
  return {
    operator: "<=>",
    left: { mode: "single", selections: [selection()] },
    right: { mode: "single", selections: [selection()] },
  };
}

export function complete(form: StatementForm) {
  return [form.left, form.right].every(({ selections }) => selections.every((item) => item.reference));
}

export function predicate(name: string, kind: PredicateForm["kind"]): PredicateForm {
  if (kind === "exact") return { name, kind, value: "" };
  if (kind === "range") return { name, kind, lower: "", upper: "" };
  return { name, kind, values: [] };
}

function compare(a: string, b: string) {
  const [x, y] = [Number(a), Number(b)];
  return a.trim() && b.trim() && Number.isFinite(x) && Number.isFinite(y) ? x - y : a.localeCompare(b);
}

export function matches(predicates: PredicateForm[], values: Record<string, string>) {
  return predicates.every((item) => {
    const value = values[item.name];
    if (value === undefined) return false;
    if (item.kind === "exact") return !item.value || compare(value, item.value) === 0;
    if (item.kind === "range")
      return (!item.lower || compare(value, item.lower) >= 0) && (!item.upper || compare(value, item.upper) <= 0);
    return !item.values.length || item.values.some((choice) => compare(value, choice) === 0);
  });
}

export function extend(
  predicates: PredicateForm[],
  values: Record<string, string>,
  ordinal: string | undefined,
): PredicateForm[] {
  const sameGroup = predicates.every(
    (item) => item.name === ordinal || (item.kind === "exact" && item.value === values[item.name]),
  );
  const anchor = sameGroup ? predicates.find((item) => item.name === ordinal) : undefined;
  const from = anchor?.kind === "exact" ? anchor.value : anchor?.kind === "range" ? anchor.lower : "";
  return Object.entries(values).map(([name, value]) => {
    if (name !== ordinal || !from || compare(from, value) === 0) return { name, kind: "exact", value };
    const [lower, upper] = compare(from, value) < 0 ? [from, value] : [value, from];
    return { name, kind: "range", lower, upper };
  });
}

function phrase(item: PredicateForm) {
  if (item.kind === "exact") return `${item.name} ${item.value}`;
  if (item.kind === "range")
    return item.upper ? `${item.name} ${item.lower}\u2013${item.upper}` : `${item.name} ${item.lower} onwards`;
  return `${item.name} ${item.values.join(", ")}`;
}

export function scope({ target, predicates, start, end, weight }: SelectionForm) {
  const parts = [];
  const fields = predicates.map(phrase).join(", ");
  if (target && !predicates.length) parts.push(`every ${target}`);
  else if (target) parts.push(predicates.some(({ name }) => name === target) ? fields : `${target} \u00b7 ${fields}`);
  if (start || end) parts.push(`slice ${start || "0"} to ${end || "1"}`);
  if (weight && weight !== "1") parts.push(`counted ${weight} times`);
  return parts.join(" \u00b7 ");
}
