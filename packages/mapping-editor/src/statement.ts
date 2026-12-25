import type { EditorForm, SideForm } from "./form";
import type { ExpressionForm, MappingEntry, MappingField, PredicateForm, SelectionForm, StatementForm } from "./types";

export function editorForm(
  { operator, left, right }: StatementForm,
  entries: Record<string, MappingEntry>,
): EditorForm {
  return { operator, left: gather(left, entries), right: gather(right, entries) };
}

export function statementForm({ operator, left, right }: EditorForm): StatementForm {
  return { operator, left: spread(left), right: spread(right) };
}

/** Which of a side's entries a selection of the statement belongs to. */
export function owner({ entries }: SideForm, selection: number) {
  return entries.flatMap(({ pieces }, index) => pieces.map(() => index))[selection];
}

function spread({ mode, entries }: SideForm): ExpressionForm {
  const selections = entries.flatMap(({ pieces, ...entry }) => pieces.map((predicates) => ({ ...entry, predicates })));
  return { mode: selections.length === 1 ? "single" : mode, selections };
}

function gather({ mode, selections }: ExpressionForm, entries: Record<string, MappingEntry>): SideForm {
  const runs: SelectionForm[][] = [];
  const fieldsOf = ({ reference, target }: SelectionForm) =>
    entries[reference]?.parts.find((part) => part.target === target)?.fields ?? [];
  for (const selection of selections) {
    const run = runs.at(-1);
    if (run && related(run[0], selection, fieldsOf(selection))) run.push(selection);
    else runs.push([selection]);
  }
  return {
    mode: mode === "collective" ? mode : "ordered",
    entries: runs.flatMap((run) => {
      const fields = fieldsOf(run[0]);
      const listed = run.every((item, index) => !index || follows(run[index - 1], item, fields));
      return (listed ? [run] : run.map((item) => [item])).map((items) => {
        const [{ predicates: _, ...entry }] = items;
        return { ...entry, pieces: items.map(({ predicates }) => predicates) };
      });
    }),
  };
}

/** Whether two selections choose from the same list of positions, so that one grid can show both. */
function related(a: SelectionForm, b: SelectionForm, fields: MappingField[]) {
  const whole = [a, b].every(({ start, end }) => !start && !end);
  const views = fields.filter(({ role }) => role === "view");
  return (
    fields.length > 0 &&
    whole &&
    a.reference === b.reference &&
    a.target === b.target &&
    a.weight === b.weight &&
    views.every(({ name }) => JSON.stringify(find(a, name)) === JSON.stringify(find(b, name)))
  );
}

/** Whether a selection comes after another in the source's order. Only numbers can tell that it doesn't. */
function follows(before: SelectionForm, after: SelectionForm, fields: MappingField[]) {
  for (const role of ["segment", "ordinal"]) {
    for (const { name } of fields.filter((field) => field.role === role)) {
      const [a, b] = [find(before, name), find(after, name)];
      if (!a || !b) return true;
      if (role === "segment" && (a.kind !== "exact" || b.kind !== "exact")) return false;
      const [last, first] = [end(a), start(b)];
      if (last !== first) return !(Number(last) > Number(first));
    }
  }
  return false;
}

function find({ predicates }: SelectionForm, name: string) {
  return predicates.find((item) => item.name === name);
}

function start(item: PredicateForm) {
  if (item.kind === "exact") return item.value;
  return item.kind === "range" ? item.lower : item.values[0];
}

function end(item: PredicateForm) {
  if (item.kind === "exact") return item.value;
  return item.kind === "range" ? item.upper || "Infinity" : item.values.at(-1);
}
