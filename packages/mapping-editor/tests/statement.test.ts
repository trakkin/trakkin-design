import assert from "node:assert/strict";
import { test } from "node:test";
import { editorForm, owner, statementForm } from "../src/statement";
import type { Composition, MappingEntry, MappingField, PredicateForm, SelectionForm } from "../src/types";

const fields: MappingField[] = [
  { name: "order", role: "view" },
  { name: "season", role: "segment" },
  { name: "episode", role: "ordinal" },
];
const entry: MappingEntry = {
  reference: "a://1",
  title: "Northstar",
  detail: "",
  image: null,
  link: null,
  parts: [{ target: "episode", fields }],
};

function part(season: string, episode: string, order = "official"): SelectionForm {
  const [lower, upper] = episode.split("-");
  const chosen: PredicateForm = upper
    ? { name: "episode", kind: "range", lower, upper }
    : { name: "episode", kind: "exact", value: lower };
  const predicates: PredicateForm[] = [
    { name: "order", kind: "exact", value: order },
    { name: "season", kind: "exact", value: season },
    chosen,
  ];
  return { reference: "a://1", target: "episode", predicates, start: "", end: "", weight: "" };
}

function edited(selections: SelectionForm[], mode: Composition = "ordered") {
  const other = { ...part("1", "1"), reference: "b://1", target: "", predicates: [] };
  const statement = {
    operator: "<=>" as const,
    left: { mode: selections.length === 1 ? ("single" as const) : mode, selections },
    right: { mode: "single" as const, selections: [other] },
  };
  const form = editorForm(statement, { "a://1": entry });
  assert.deepEqual(statementForm(form), statement);
  return form.left;
}

test("selections that follow the source's list are edited as one entry", () => {
  const side = edited([part("0", "1"), part("1", "1-12"), part("1", "14"), part("10", "1-3")]);
  assert.equal(side.entries.length, 1);
  assert.equal(side.entries[0].pieces.length, 4);
  assert.equal(edited([part("1", "Prologue"), part("1", "1-9"), part("1", "Epilogue")]).entries.length, 1);
});

test("selections in an order of their own stay apart", () => {
  assert.equal(edited([part("1", "1-5"), part("0", "1"), part("1", "6-12")]).entries.length, 3);
  assert.equal(edited([part("1", "1-5"), part("1", "3-8")]).entries.length, 2);
  assert.equal(edited([part("1", "1"), part("2", "1", "absolute")]).entries.length, 2);
  assert.equal(edited([part("1", "1"), { ...part("1", "2"), weight: "2" }]).entries.length, 2);
  assert.equal(edited([part("1", "1"), { ...part("1", "2"), end: "1/2" }]).entries.length, 2);
});

test("a side remembers how its selections combine and which entry each belongs to", () => {
  const side = edited([part("1", "1-5"), part("2", "1-5"), { ...part("1", "1"), reference: "c://1" }], "collective");
  assert.equal(side.mode, "collective");
  assert.deepEqual(
    [0, 1, 2].map((index) => owner(side, index)),
    [0, 0, 1],
  );
});
