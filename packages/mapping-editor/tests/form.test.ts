import assert from "node:assert/strict";
import { test } from "node:test";
import { complete, coverage, emptyForm, matches, scope } from "../src/form";
import type { MappingField, PredicateForm, SelectionForm } from "../src/types";

test("a form is complete once every entry is chosen, and so are the positions of its part", () => {
  const form = emptyForm();
  assert.equal(complete(form), false);
  form.left.entries[0].reference = "a://1";
  form.right.entries[0].reference = "b://1";
  assert.equal(complete(form), true);
  form.right.entries[0].target = "episode";
  assert.equal(complete(form), false);
  form.right.entries[0].pieces = [[{ name: "episode", kind: "exact", value: "1" }]];
  assert.equal(complete(form), true);
});

test("ranges cover whole numbers, and a name only matches itself", () => {
  const range: PredicateForm[] = [
    { name: "volume", kind: "exact", value: "1" },
    { name: "chapter", kind: "range", lower: "2", upper: "10" },
  ];
  assert.equal(matches(range, { volume: "1", chapter: "9" }), true);
  for (const chapter of ["1", "11", "2.5", "Interlude"]) assert.equal(matches(range, { volume: "1", chapter }), false);
  assert.equal(matches(range, { chapter: "9" }), false);
  const open: PredicateForm[] = [{ name: "chapter", kind: "range", lower: "2", upper: "" }];
  assert.equal(matches(open, { chapter: "300" }), true);
  assert.equal(matches(open, { chapter: "Epilogue" }), false);
  assert.equal(matches([{ name: "chapter", kind: "exact", value: "Epilogue" }], { chapter: "Epilogue" }), true);
  assert.equal(matches([{ name: "chapter", kind: "exact", value: "" }], { chapter: "1" }), false);
});

test("a selection is described in the order of the entry's fields, views last", () => {
  const fields: MappingField[] = [
    { name: "order", role: "view" },
    { name: "volume", role: "segment" },
    { name: "chapter", role: "ordinal" },
  ];
  assert.equal(
    scope(
      [
        { name: "chapter", kind: "range", lower: "1", upper: "" },
        { name: "group", kind: "set", values: ["a", "b"] },
        { name: "order", kind: "exact", value: "official" },
        { name: "volume", kind: "exact", value: "3" },
      ],
      fields,
    ),
    "Volume 3 \u00b7 Chapter 1+ \u00b7 Group a, b \u00b7 Official order",
  );
});

test("a selection without conditions covers the entry itself or every position of its part", () => {
  const selection: SelectionForm = { reference: "a://1", target: "", predicates: [], start: "", end: "", weight: "" };
  const chapter = { ...selection, target: "chapter" };
  assert.equal(coverage(selection), "The entry itself");
  assert.equal(coverage(chapter), "Every chapter");
  assert.equal(
    coverage({ ...chapter, predicates: [{ name: "chapter", kind: "exact", value: "4" }], end: "1/2", start: "0" }),
    "Chapter 4 \u00b7 First half",
  );
  assert.equal(coverage({ ...selection, start: "1/3" }), "The entry itself \u00b7 1/3\u20131");
});
