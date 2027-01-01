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
  const selected = Map.groupBy(
    pieces.filter((piece) => piece.length),
    (piece) => selectionGroup(piece, groups),
  );
  const shared = selected.get("shared") ?? [];
  const next = groups.flatMap((group) => {
    if (group.key === key) return predicatesFor(positions);
    const own = selected.get(group) ?? [];
    if (!shared.length) return own;
    // Split a selection that spans groups so editing one group preserves the others.
    return [...own, ...predicatesFor(group.positions.filter((position) => isChosen(shared, position)))];
  });

  // An unloaded page or a different view can still own a selection.
  next.push(...(selected.get("unseen") ?? []));
  return next.length ? next : [[]];
}

function selectionGroup(piece: PredicateForm[], groups: Group[]) {
  let owner: Group | undefined;
  for (const group of groups) {
    if (!group.positions.some(({ values }) => matches(piece, values))) continue;
    if (owner) return "shared";
    owner = group;
  }
  return owner ?? "unseen";
}

function predicatesFor(positions: Position[]) {
  const runs: Position[][] = [];
  for (const position of positions) {
    const run = runs.at(-1);
    if (run && ordinalNumber(position) > ordinalNumber(run.at(-1)!)) run.push(position);
    else runs.push([position]);
  }
  return runs.map((run) => {
    const [{ values, ordinal }] = run;
    return Object.entries(values).map(([name, value]): PredicateForm => {
      if (name !== ordinal || run.length === 1) return { name, kind: "exact", value };
      const chosen = run.map((position) => position.values[name]);
      const consecutive = run.every((position, index) => ordinalNumber(position) === ordinalNumber(run[0]) + index);
      return consecutive
        ? { name, kind: "range", lower: value, upper: chosen.at(-1)! }
        : { name, kind: "set", values: chosen };
    });
  });
}

function ordinalNumber({ values, ordinal }: Position) {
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
