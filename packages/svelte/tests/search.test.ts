import assert from "node:assert/strict";
import { test } from "node:test";
import { previousStep, type FilterStep, type SearchFilter } from "../src/search/editor";
import { decodeFilters, encodeFilters, filterBy, filterEditor, type FilterField as Field } from "../src/search/filters";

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
});

test("links reject malformed filters and enforce field, value and byte limits", () => {
  const chip = apply({ kind: "value", field: title, operator: is }, "A&B");
  const raw = filterBy("title", "eq", "A&B");
  assert.deepEqual(decodeFilters(raw, fields, limits), { match: "all", filters: [chip] });
  assert.equal(decodeFilters(raw, fields, { ...limits, values: 0 }), null);
  assert.throws(() => encodeFilters([chip], "all", { ...limits, fields: 0 }));
  assert.equal(decodeFilters("not JSON", fields, limits), null);
  assert.equal(decodeFilters(encodeFilters([chip, chip], "all", limits), fields, limits), null);
  assert.equal(decodeFilters(encodeFilters([{ ...chip, values: [] }], "all", limits), fields, limits), null);
  assert.equal(encodeFilters([], "any", limits), "");
  assert.throws(() => encodeFilters([{ ...chip, values: ["é".repeat(2048)] }], "all", limits));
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
  assert.throws(() => choose(step, "invalid"));
});

test("editing lists preserves commas, backslashes and literal wildcards", () => {
  const step: Step = { kind: "value", field: title, operator: oneOf };
  const chip = apply(step, String.raw`Drama, Comedy\, musical, C:\\, Science * Fiction?`);
  assert.deepEqual(chip.values, ["Drama", "Comedy, musical", "C:\\", "Science * Fiction?"]);
  assert.deepEqual(apply(step, editValue(chip)), chip);
  assert.throws(() => choose(step, "Drama, ,Comedy"));
});

test("a range keeps its first bound when applying or editing the second", () => {
  const start: Step = { kind: "value", field: count, operator: range };
  const upper = next(choose(start, "0"));
  assert.deepEqual(apply(upper, "12").values, ["0", "12"]);
  assert.deepEqual(previousStep(upper, true), { step: start, value: "0" });
  const previous = previousStep(start, true)?.step;
  assert.ok(previous);
  assert.equal(previousStep(previous, true), null);
  assert.deepEqual(previousStep(previous, false)?.step, { kind: "fields", group: count.group });
});

test("flat filters go straight back to the fields unless editing an existing chip", () => {
  const operator = { label: "is", arity: "one" } as const;
  const field = { name: "source", group: "source", label: "Source", operators: [operator] };
  const value: FilterStep<typeof field> = { kind: "value", field, operator };
  assert.deepEqual(previousStep(value, false, true)?.step, { kind: "fields" });
  assert.equal(previousStep(value, true, true), null);
});
