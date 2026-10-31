import type { MappingField, MappingPosition, MappingPositionView, PredicateForm } from "./types";

type Position = {
  values: Record<string, string>;
  ordinal?: string;
  text: string;
  label: string;
  detail: string;
};

type Group = { label: string; positions: Position[] };

const roles = ["view", "segment", "ordinal"];

export function orderedFields(fields: MappingField[]) {
  return fields.toSorted((a, b) => roles.indexOf(a.role) - roles.indexOf(b.role));
}

function title(name: string) {
  return name.charAt(0).toUpperCase() + name.slice(1).replaceAll("_", " ");
}

export function viewOptions(views: MappingPositionView[], fields: MappingField[]) {
  const names = fields.filter(({ role }) => role === "view").map(({ name }) => name);
  const single = names.length === 1 ? names[0] : undefined;
  return {
    label: single ? title(single) : "View",
    items: views.map(({ context, cursor }) => ({
      value: cursor,
      label:
        single && context[single]
          ? title(context[single])
          : Object.entries(context)
              .map(([name, value]) => `${title(name)} ${value}`)
              .join(" \u00b7 "),
    })),
  };
}

export function positionGroups(rows: MappingPosition[], fields: MappingField[], separateView: boolean) {
  const groups = new Map<string, Group>();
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
      const label = segments.map(({ name }) => `${title(name)} ${values[name]}`).join(" \u00b7 ");
      group = { label, positions: [] };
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
    });
  }
  return [...groups.values()];
}

export function initialView(views: MappingPositionView[], predicates: PredicateForm[]) {
  return (
    views.find(({ context }) =>
      Object.entries(context).every(([name, value]) =>
        predicates.some((item) => item.name === name && item.kind === "exact" && item.value === value),
      ),
    ) ?? views[0]
  );
}
