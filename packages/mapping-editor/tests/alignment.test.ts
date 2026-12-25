import assert from "node:assert/strict";
import { test } from "node:test";
import { align, lineUp, type Sequence } from "../src/alignment";

function sequence(ids: string[], { weight = 1, open = false } = {}): Sequence {
  return { units: ids.map((id) => ({ id, weight })), open };
}

test("units pair in order, and what is left over has no match", () => {
  const { pairs, unmatched } = align(sequence(["a", "b", "c"]), sequence(["x", "y"]));
  assert.deepEqual(pairs, [
    ["a", "x"],
    ["b", "y"],
    ["c", undefined],
  ]);
  assert.deepEqual([...unmatched], ["c"]);
  assert.equal(align(sequence(["a", "b"]), sequence(["x"], { open: true })).unmatched.size, 0);
});

test("a heavier unit spans several lighter ones", () => {
  const even = align(sequence(["a", "b"], { weight: 2 }), sequence(["w", "x", "y", "z"]));
  assert.deepEqual(even.pairs, [
    ["a", "w"],
    ["a", "x"],
    ["b", "y"],
    ["b", "z"],
  ]);
  assert.equal(even.unmatched.size, 0);
  const short = align(sequence(["a", "b"], { weight: 2 }), sequence(["w", "x", "y"]));
  assert.equal(short.pairs.length, 3);
  assert.deepEqual([...short.unmatched], ["b"]);
});

test("paired items share a row while everything around them keeps its order", () => {
  const items = (text: string) => text.split(" ").map((id) => ({ id }));
  const rows = lineUp(items("S0 S1 1 2 3 S2"), items("D1 a b D2 c"), [
    ["1", "a"],
    ["2", "b"],
    ["3", "c"],
  ]).map((row) => row.map((item) => item?.id ?? "").join("|"));
  assert.deepEqual(rows, ["S0|", "S1|D1", "1|a", "2|b", "|D2", "3|c", "S2|"]);
});
