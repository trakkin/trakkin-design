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
