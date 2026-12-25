import type { Composition, MappingField, Operator, PredicateForm, SelectionForm } from "./types";

/** An entry on one side. Its pieces are selections of the same part that follow one another. */
export type EntryForm = Omit<SelectionForm, "predicates"> & { pieces: PredicateForm[][] };

export type SideForm = { mode: Exclude<Composition, "single">; entries: EntryForm[] };

export type EditorForm = { operator: Operator; left: SideForm; right: SideForm };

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

export function relationLabel(operator: string) {
  return relations.find(({ value }) => value === operator)?.label ?? operator;
}

export const groupings: { value: SideForm["mode"]; label: string; description: string }[] = [
  { value: "ordered", label: "In order", description: "Entries follow one another, top to bottom." },
  { value: "collective", label: "Together", description: "Together the entries cover the same content." },
];

export const portions: { value: string; label: string; start: string; end: string }[] = [
  { value: "all", label: "All of it", start: "", end: "" },
  { value: "first", label: "First half", start: "0", end: "1/2" },
  { value: "second", label: "Second half", start: "1/2", end: "1" },
];

export function emptyEntry(reference = ""): EntryForm {
  return { reference, target: "", pieces: [[]], start: "", end: "", weight: "" };
}

export function emptyForm(): EditorForm {
  return {
    operator: "<=>",
    left: { mode: "ordered", entries: [emptyEntry()] },
    right: { mode: "ordered", entries: [emptyEntry()] },
  };
}

export function complete({ left, right }: EditorForm) {
  return [...left.entries, ...right.entries].every(isSet);
}

export function isSet({ reference, target, pieces }: EntryForm) {
  return !!reference && (!target || pieces.every((piece) => piece.length));
}

export function predicate(name: string, kind: PredicateForm["kind"]): PredicateForm {
  if (kind === "exact") return { name, kind, value: "" };
  if (kind === "range") return { name, kind, lower: "", upper: "" };
  return { name, kind, values: [] };
}

/** The number that a value stands for, unless it is a name. */
export function whole(value: string) {
  return /^(0|-?[1-9]\d*)$/.test(value) ? Number(value) : NaN;
}

export function matches(predicates: PredicateForm[], values: Record<string, string>) {
  return predicates.every((item) => {
    const value = values[item.name];
    if (value === undefined) return false;
    if (item.kind === "exact") return value === item.value;
    if (item.kind === "set") return item.values.includes(value);
    return whole(value) >= whole(item.lower) && (!item.upper || whole(value) <= whole(item.upper));
  });
}

export function portion({ start, end }: Pick<SelectionForm, "start" | "end">) {
  return portions.find((item) => item.start === start && item.end === end);
}

/** Says what a selection covers in the words of the entry's fields. */
export function scope(predicates: PredicateForm[], fields: MappingField[] = []) {
  const names = fields.map(({ name }) => name);
  const views = fields.filter(({ role }) => role === "view").map(({ name }) => name);
  const place = ({ name }: PredicateForm) =>
    views.includes(name) || !names.includes(name) ? names.length : names.indexOf(name);
  return predicates
    .toSorted((a, b) => place(a) - place(b))
    .map((item) =>
      views.includes(item.name) ? `${title(values(item))} ${item.name}` : `${title(item.name)} ${values(item)}`,
    )
    .join(" \u00b7 ");
}

/** Says what a selection covers when only the statement is known. */
export function coverage(selection: SelectionForm) {
  const { target, predicates, start, end } = selection;
  const covered = scope(predicates) || (target ? every(target) : "The entry itself");
  if (!start && !end) return covered;
  return `${covered} \u00b7 ${portion(selection)?.label ?? `${start || 0}\u2013${end || 1}`}`;
}

export function every(target: string) {
  return `Every ${target.replaceAll("_", " ")}`;
}

export function title(name: string) {
  return name.charAt(0).toUpperCase() + name.slice(1).replaceAll("_", " ");
}

function values(item: PredicateForm) {
  if (item.kind === "exact") return item.value;
  if (item.kind === "range") return item.upper ? `${item.lower}\u2013${item.upper}` : `${item.lower}+`;
  return item.values.join(", ");
}
