import { sentenceLabel } from "@trakkin/svelte/format";
import { matches, whole } from "./form";
import type { MappingField, MappingPosition, MappingPositionView, PredicateForm } from "./types";

export type Position = {
  values: Record<string, string>;
  ordinal?: string;
  text: string;
  label: string;
  detail: string;
  note: string;
};

export type Group = { key: string; label: string; positions: Position[] };

const roles = ["view", "segment", "ordinal"];

export function orderedFields(fields: MappingField[]) {
  return fields.toSorted((a, b) => roles.indexOf(a.role) - roles.indexOf(b.role));
}

export function viewOptions(views: MappingPositionView[], fields: MappingField[]) {
  const names = fields.filter(({ role }) => role === "view").map(({ name }) => name);
  const single = names.length === 1 ? names[0] : undefined;
  return {
    label: single ? sentenceLabel(single) : "View",
    items: views.map(({ context, cursor }) => ({
      value: cursor,
      label:
        single && context[single]
          ? `${sentenceLabel(context[single])} ${single}`
          : Object.entries(context)
              .map(([name, value]) => `${sentenceLabel(name)} ${value}`)
              .join(" \u00b7 "),
    })),
  };
}

export function positionGroups(
  rows: MappingPosition[],
  fields: MappingField[],
  separateView: boolean,
  groups = new Map<string, Group>(),
) {
  const ordered = orderedFields(fields);
  const names = ordered.map((field) => field.name);
  for (const row of rows) {
    const values = { ...row.context, ...row.coordinates };
    const keys = Object.keys(values);
    const present = ordered.filter(({ name }) => Object.hasOwn(values, name));
    const ordinals = present.filter(({ role }) => role === "ordinal");
    const compact = present.length === keys.length && ordinals.length === 1;
    const ordinal = compact ? ordinals[0].name : undefined;
    const segments = compact
      ? present.filter(({ role }) => role === "segment" || (!separateView && role === "view"))
      : [];
    const key = JSON.stringify(segments.map(({ name }) => [name, values[name]]));
    let group = groups.get(key);
    if (!group) {
      const label = segments.map(({ name }) => `${sentenceLabel(name)} ${values[name]}`).join(" \u00b7 ");
      group = { key, label: (compact && row.within) || label, positions: [] };
      groups.set(key, group);
    }
    const entries = present.map(({ name }) => [name, values[name]]);
    if (present.length !== keys.length) {
      entries.push(...Object.entries(values).filter(([name]) => !names.includes(name)));
    }
    const label = entries.map(([name, value]) => `${name} ${value}`).join(" \u00b7 ") || row.label;
    group.positions.push({
      values: Object.fromEntries(entries),
      ordinal,
      text: ordinal ? values[ordinal] : label,
      label,
      detail: row.detail,
      note: row.note ?? "",
    });
  }
  return [...groups.values()];
}

export function isChosen(pieces: PredicateForm[][], { values }: Position) {
  return pieces.some((piece) => piece.length > 0 && matches(piece, values));
}

export function choose(pieces: PredicateForm[][], groups: Group[], key: string, positions: Position[]) {
  const held = pieces.map((piece) =>
    groups.filter((group) => group.positions.some((position) => isChosen([piece], position))),
  );
  // A predicate can span groups. Split it before replacing one group so the other selections survive.
  const shared = pieces.filter((_, index) => held[index].length > 1);
  const next = groups.flatMap((group) => {
    if (group.key === key) return write(positions);
    const own = pieces.filter((_, index) => held[index].length === 1 && held[index][0] === group);
    return [...own, ...write(group.positions.filter((position) => isChosen(shared, position)))];
  });
  next.push(...pieces.filter((piece, index) => piece.length && !held[index].length));
  return next.length ? next : [[]];
}

function write(positions: Position[]) {
  const runs: Position[][] = [];
  for (const position of positions) {
    const run = runs.at(-1);
    if (run && number(position) > number(run.at(-1)!)) run.push(position);
    else runs.push([position]);
  }
  return runs.map((run) => {
    const [{ values, ordinal }] = run;
    return Object.entries(values).map(([name, value]): PredicateForm => {
      if (name !== ordinal || run.length === 1) return { name, kind: "exact", value };
      const chosen = run.map((position) => position.values[name]);
      const consecutive = run.every((position, index) => number(position) === number(run[0]) + index);
      return consecutive
        ? { name, kind: "range", lower: value, upper: chosen.at(-1)! }
        : { name, kind: "set", values: chosen };
    });
  });
}

function number({ values, ordinal }: Position) {
  return whole(ordinal ? values[ordinal] : "");
}

export function extent(piece: PredicateForm[]) {
  return piece.reduce((total, item) => {
    if (item.kind === "exact") return total;
    if (item.kind === "set") return total * item.values.length;
    return total * (item.upper ? whole(item.upper) - whole(item.lower) + 1 : Infinity);
  }, 1);
}

export function chosenView(views: MappingPositionView[], pieces: PredicateForm[][]) {
  return views.find(({ context }) =>
    Object.entries(context).every(([name, value]) =>
      pieces[0].some((item) => item.name === name && item.kind === "exact" && item.value === value),
    ),
  );
}
