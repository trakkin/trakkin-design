import assert from "node:assert/strict";
import { test } from "node:test";
import { complete, emptyForm, scope, selection } from "../src/form";

test("a form is complete once every selection names an entry", () => {
  const form = emptyForm();
  assert.equal(complete(form), false);
  form.left.selections[0].reference = "a://1";
  form.right.selections[0].reference = "b://1";
  assert.equal(complete(form), true);
});

test("a selection summarises the part it covers in the entry's own terms", () => {
  assert.equal(scope(selection("a://1")), "");
  assert.equal(
    scope({
      ...selection("a://1"),
      target: "chapter",
      predicates: [
        { name: "volume", kind: "exact", value: "3" },
        { name: "chapter", kind: "range", lower: "1", upper: "" },
        { name: "group", kind: "set", values: ["a", "b"] },
      ],
      start: "0",
      end: "1/2",
      weight: "2",
    }),
    "volume 3, chapter 1 onwards, group a, b · slice 0 to 1/2 · counted 2 times",
  );
  assert.equal(scope({ ...selection("a://1"), target: "track" }), "every track");
  assert.equal(
    scope({ ...selection("a://1"), target: "track", predicates: [{ name: "disc", kind: "exact", value: "2" }] }),
    "track · disc 2",
  );
});
