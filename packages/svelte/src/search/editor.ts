import type { IconComponent } from "../icon";

export type SearchField = {
  group: string;
  label: string;
  name: string;
  operators: { label: string; arity: "none" | "one" | "pair" | "list"; hint?: string | null }[];
};

export type FilterField = Omit<SearchField, "operators"> & {
  valueType: string;
  options: { label: string; value: string }[];
  restricted?: boolean;
  operators: (SearchField["operators"][number] & { name: string; suggest?: boolean })[];
};

export type SearchFilter<F extends SearchField> = { field: F; operator: F["operators"][number]; values: string[] };

export type FilterStep<F extends SearchField> =
  | { kind: "fields"; group?: F["group"] }
  | { kind: "operator"; field: F }
  | { kind: "value"; field: F; operator: F["operators"][number]; lower?: string };

export type FilterHint<F extends SearchField> = {
  label: string;
  detail?: string;
  count?: number;
  group?: F["group"];
  choose: () => FilterStep<F> | SearchFilter<F>;
};

export type FilterEditor<F extends SearchField> = {
  flat?: boolean;
  suggestions: (fields: F[], step: FilterStep<F> | undefined, input: string) => FilterHint<F>[];
  filterLabel: (condition: SearchFilter<F>, fields: F[]) => string;
  editInput: (condition: SearchFilter<F>) => string;
  placeholder: (step: FilterStep<F>) => string;
  icon?: (group: F["group"]) => IconComponent;
  groupLabel?: (group: F["group"]) => string;
  helpText?: (step: FilterStep<F>) => string;
  inputMode?: (field: F) => "numeric" | "decimal" | "text";
};

export function previousStep<F extends SearchField>(
  step: FilterStep<F>,
  editing: boolean,
  flat = false,
): { step: FilterStep<F>; value?: string } | null {
  if (step.kind === "value" && step.lower)
    return { step: { kind: "value", field: step.field, operator: step.operator }, value: step.lower };
  if (flat) return step.kind === "value" && !editing ? { step: { kind: "fields" } } : null;
  if (step.kind === "value") return { step: { kind: "operator", field: step.field } };
  if (step.kind === "operator" && !editing) return { step: { kind: "fields", group: step.field.group } };
  if (step.kind === "fields" && step.group) return { step: { kind: "fields" } };
  return null;
}
