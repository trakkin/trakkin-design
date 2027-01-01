import { sentenceLabel } from "../format";
import type { FilterEditor, FilterField, FilterHint, FilterStep, SearchFilter } from "./editor";

export type { FilterField } from "./editor";
export { decodeFilters, encodeFilters, filterBy } from "./query";

type Options<F extends FilterField> = Pick<FilterEditor<F>, "icon" | "groupLabel"> & {
  parseValue: (type: F["valueType"], input: string) => string;
};

function suggestOptions(operator: FilterField["operators"][number]) {
  return operator.suggest ?? operator.arity === "one";
}

function restricted(field: FilterField) {
  return field.restricted ?? field.options.length > 0;
}

function choiceHint(field: FilterField) {
  return `Choose from ${field.options.map(({ label }) => label).join(", ")}.`;
}

function splitList(input: string) {
  const parts = [""];
  for (let i = 0; i < input.length; i++) {
    const char = input[i];
    if (char === ",") parts.push("");
    else if (char === "\\" && (input[i + 1] === "," || input[i + 1] === "\\")) parts[parts.length - 1] += input[++i];
    else parts[parts.length - 1] += char;
  }
  return parts.map((part) => part.trim());
}

function displayValue(field: FilterField, value: string) {
  return field.options.find((item) => item.value === value)?.label ?? value;
}

function editInput({ field, operator, values }: SearchFilter<FilterField>) {
  if (operator.arity === "list") {
    // Escape separators before joining so reopening a filter preserves each value.
    return values.map((value) => displayValue(field, value).replace(/[\\,]/g, "\\$&")).join(", ");
  }
  return suggestOptions(operator) ? displayValue(field, values[0]) : (values[0] ?? "");
}

function placeholder(step: FilterStep<FilterField>) {
  if (step.kind === "fields") return "Find a field\u2026";
  if (step.kind === "operator") return "Choose an operator\u2026";
  if (step.operator.arity === "list") return "Comma-separated values";
  if (step.operator.arity === "pair") return step.lower ? "Upper bound" : "Lower bound";
  switch (step.field.valueType) {
    case "integer":
      return "Whole number";
    case "decimal":
    case "number":
      return "Number";
    case "timestamp":
      return "Unix milliseconds";
    case "date":
      return "YYYY-MM-DD";
    case "bytes":
      return "Hexadecimal bytes";
    default:
      return "Value";
  }
}

export function filterEditor<F extends FilterField>({
  parseValue,
  icon,
  groupLabel = (group) => group,
}: Options<F>): FilterEditor<F> {
  function parse(field: F, input: string) {
    const text = input.trim();
    if (!text || text.includes("\0")) throw new Error("Enter a value.");
    const option =
      field.options.find((item) => item.value === text) ??
      field.options.find((item) => item.label.toLowerCase() === text.toLowerCase());
    if (option) return option.value;
    if (restricted(field)) throw new Error(choiceHint(field));
    return parseValue(field.valueType, input);
  }

  function valueHints(
    step: Extract<FilterStep<F>, { kind: "value" }>,
    input: string,
    matches: (text: string) => boolean,
  ) {
    const { field, operator, lower } = step;
    const suggest = suggestOptions(operator);
    const options: FilterHint<F>[] = suggest
      ? field.options
          .filter(({ value, label }) => matches(value) || matches(label))
          .map(({ value, label }) => ({ label, choose: () => ({ field, operator, values: [value] }) }))
      : [];
    if (!input.trim() || (suggest && restricted(field)) || options.some((item) => item.label === input)) return options;
    const needsUpper = operator.arity === "pair" && !lower;
    options.unshift({
      label: input,
      detail: needsUpper ? "Next" : "Apply",
      choose() {
        if (operator.arity === "list") {
          return { field, operator, values: splitList(input).map((part) => parse(field, part)) };
        }
        const value = parse(field, input);
        if (needsUpper) return { ...step, lower: value };
        return { field, operator, values: lower ? [lower, value] : [value] };
      },
    });
    return options;
  }

  function suggestions(fields: F[], step: FilterStep<F> | undefined, input: string): FilterHint<F>[] {
    const needle = input.trim().toLowerCase();
    const matches = (text: string) => text.toLowerCase().includes(needle);
    if (step?.kind === "value") return valueHints(step, input, matches);
    if (step?.kind === "operator") {
      const { field } = step;
      return field.operators
        .filter(({ label }) => matches(label))
        .map((operator) => ({
          label: operator.label,
          detail: operator.hint ?? undefined,
          choose: () =>
            operator.arity === "none" ? { field, operator, values: [] } : { kind: "value", field, operator },
        }));
    }
    if (!needle && !step?.group) {
      const groups = Map.groupBy(fields, (field) => field.group);
      return Array.from(groups, ([group, items]) => ({
        group,
        label: groupLabel(group),
        detail: items
          .slice(0, 2)
          .map((item) => item.label)
          .join(", "),
        count: items.length,
        choose: () => ({ kind: "fields", group }),
      }));
    }
    return fields
      .filter((field) => (!step?.group || field.group === step.group) && (matches(field.label) || matches(field.name)))
      .map((field) => ({
        group: field.group,
        label: field.label,
        detail: step?.group ? sentenceLabel(field.valueType) : groupLabel(field.group),
        choose: () => ({ kind: "operator", field }),
      }));
  }

  return {
    icon,
    groupLabel,
    suggestions,
    editInput,
    placeholder,
    inputMode({ valueType }) {
      if (valueType === "integer" || valueType === "timestamp") return "numeric";
      if (valueType === "decimal" || valueType === "number") return "decimal";
      return "text";
    },
    helpText(step) {
      if (step.kind !== "value") return "";
      const choices = step.operator.arity === "list" && restricted(step.field) ? choiceHint(step.field) : "";
      return [step.operator.hint, choices].filter(Boolean).join(" ");
    },
    filterLabel({ field, operator, values }, fields) {
      const ambiguous = fields.some((other) => other.name !== field.name && other.label === field.label);
      const name = ambiguous ? `${groupLabel(field.group)} \u00b7 ${field.label}` : field.label;
      const prefix = `${name} ${operator.label}`;
      if (!values.length) return prefix;
      const names = values.map((value) => displayValue(field, value));
      if (operator.arity !== "list") return `${prefix} ${names.join(" and ")}`;
      return `${prefix} ${names.map((text) => (text.includes(",") ? `"${text}"` : text)).join(", ")}`;
    },
  };
}
