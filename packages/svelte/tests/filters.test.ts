import assert from "node:assert/strict";
import { test } from "node:test";
import { previousStep, type FilterStep } from "../src/search/editor";

test("backtracking an edited range retains the lower bound and stops at its field", () => {
  const operator = { label: "between", arity: "pair" } as const;
  const field = { name: "episodes", group: "Catalog", label: "Episodes", operators: [operator] };
  const start: FilterStep<typeof field> = { kind: "value", field, operator };
  assert.deepEqual(previousStep({ ...start, lower: "0" }, true), { step: start, value: "0" });
  const previous = previousStep(start, true)?.step;
  assert.ok(previous);
  assert.equal(previousStep(previous, true), null);
  assert.deepEqual(previousStep(previous, false)?.step, { kind: "fields", group: field.group });
});

test("flat filters go straight back to the fields unless editing an existing chip", () => {
  const operator = { label: "is", arity: "one" } as const;
  const field = { name: "source", group: "source", label: "Source", operators: [operator] };
  const value: FilterStep<typeof field> = { kind: "value", field, operator };
  assert.deepEqual(previousStep(value, false, true)?.step, { kind: "fields" });
  assert.equal(previousStep(value, true, true), null);
});
