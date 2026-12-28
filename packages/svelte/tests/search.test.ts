import assert from "node:assert/strict";
import { test } from "node:test";
import type { FilterStep, SearchFilter } from "../src/search/editor";
import { decodeFilters, encodeFilters, filterEditor, type FilterField as Field } from "../src/search/filters";

type Step = FilterStep<Field>;
type Filter = SearchFilter<Field>;
type Operator = Filter["operator"];

const {
  suggestions,
  filterLabel: label,
  editInput: editValue,
} = filterEditor<Field>({ parseValue: (_, input) => input });

const limits = { fields: 32, values: 100, bytes: 4096 };
const is: Operator = { name: "eq", label: "is", arity: "one", suggest: true };
const oneOf: Operator = { name: "il", label: "is one of", arity: "list", suggest: false };
const matches: Operator = { name: "ol", label: "matches", arity: "one", suggest: false, hint: "Use * or ?" };
const missing: Operator = { name: "nl", label: "is missing", arity: "none", suggest: false };
const range: Operator = { name: "bt", label: "between", arity: "pair", suggest: false };
const title: Field = {
  group: "Catalog",
  name: "title",
  label: "Title",
  valueType: "text",
  operators: [is, matches, missing],
  options: [],
  restricted: false,
};
const native = { ...title, name: "org.example.title", group: "org.example" };
const count: Field = {
  ...native,
  name: "org.example.episodes",
  label: "Episodes",
  valueType: "number",
  operators: [range, oneOf],
};
const fields = [title, native, count];

function choose(step: Step | undefined, value: string) {
  const choices = suggestions(fields, step, value);
  assert.equal(choices.length, 1);
  return choices[0].choose();
}

function next(result: Step | Filter) {
  assert.ok("kind" in result);
  return result;
}

function apply(step: Step | Filter, value: string) {
  const result = choose(next(step), value);
  assert.ok("values" in result);
  return result;
}

test("progressive groups support namespace and field lookup without a query language", () => {
  const hints = suggestions(fields, undefined, "");
  assert.deepEqual(
    hints.map((hint) => [hint.label, hint.count]),
    [
      ["Catalog", 1],
      ["org.example", 2],
    ],
  );
  const group = next(hints[1].choose());
  const operator = next(choose(group, "tit"));
  assert.deepEqual(operator, { kind: "operator", field: native });
  assert.deepEqual(choose(undefined, "org.example.tit"), operator);
  const chip = apply(operator, "missing");
  assert.equal(label(chip, fields), "org.example \u00b7 Title is missing");
  assert.deepEqual(chip.values, []);
});

test("patterns and match mode survive query links with reserved characters", () => {
  const pattern = String.raw`A&B+?%_\*`;
  const chip = apply({ kind: "value", field: native, operator: matches }, pattern);
  const filters = [chip, apply({ kind: "value", field: count, operator: oneOf }, "1, 2, 3")];
  const url = new URL("https://example.test/");
  url.searchParams.set("filter", encodeFilters(filters, "any", limits));
  const raw = new URL(url).searchParams.get("filter");
  assert.ok(raw);
  assert.deepEqual(decodeFilters(raw, fields, limits), { match: "any", filters });
  assert.equal(editValue(chip), pattern);
  assert.equal(decodeFilters(raw, [title, count], limits), null);
  assert.equal(decodeFilters("not JSON", fields, limits), null);
  assert.equal(decodeFilters(encodeFilters([chip, chip], "all", limits), fields, limits), null);
  assert.equal(decodeFilters(encodeFilters([{ ...chip, values: [] }], "all", limits), fields, limits), null);
  assert.equal(encodeFilters([], "any", limits), "");
  assert.throws(() => encodeFilters([{ ...chip, values: ["é".repeat(2048)] }], "all", limits), /Shorten/);
});

test("mapping operator choices show descriptions but submit native values", () => {
  const field: Field = {
    ...title,
    name: "operator",
    label: "Mapping operator",
    restricted: true,
    options: [
      { value: "<=>", label: "Bidirectional match" },
      { value: "=>", label: "Left-to-right match" },
    ],
  };
  const chip = apply({ kind: "value", field, operator: is }, "bidirectional");
  assert.deepEqual(chip.values, ["<=>"]);
  assert.equal(label(chip, [field]), "Mapping operator is Bidirectional match");
  assert.equal(editValue(chip), "Bidirectional match");
  const step = { kind: "value", field, operator: oneOf } as const;
  const list = apply(step, "Bidirectional match, =>");
  assert.deepEqual(list.values, ["<=>", "=>"]);
  assert.deepEqual(apply(step, editValue(list)), list);
  assert.throws(() => choose(step, "invalid"), /Choose from/);
});

test("editing lists preserves commas, backslashes and literal wildcards", () => {
  const step: Step = { kind: "value", field: title, operator: oneOf };
  const chip = apply(step, String.raw`Drama, Comedy\, musical, C:\\, Science * Fiction?`);
  assert.deepEqual(chip.values, ["Drama", "Comedy, musical", "C:\\", "Science * Fiction?"]);
  assert.deepEqual(apply(step, editValue(chip)), chip);
  assert.throws(() => choose(step, "Drama, ,Comedy"));
});
