import assert from "node:assert/strict";
import { test } from "node:test";
import { extend } from "../src/form";
import { initialView, positionGroups, viewOptions } from "../src/positions";
import type { MappingField, MappingPosition } from "../src/types";

const fields: MappingField[] = [
  { name: "episode", role: "ordinal" },
  { name: "season", role: "segment" },
  { name: "order", role: "view" },
];

function row(coordinates: MappingPosition["coordinates"], context: MappingPosition["context"] = {}): MappingPosition {
  return { coordinates, context, label: "Unnumbered", detail: "Pilot" };
}

test("season headers and episode buttons follow field roles in both apps", () => {
  const groups = positionGroups(
    [
      row({ episode: "7", season: "2" }, { order: "official" }),
      row({ episode: "1" }, { season: "3", order: "official" }),
      row({ episode: "8" }, { season: "2", order: "official" }),
    ],
    fields,
    true,
  );
  assert.deepEqual(
    groups.map((group) => group.label),
    ["Season 2", "Season 3"],
  );
  assert.deepEqual(
    groups[0].positions.map((position) => position.text),
    ["7", "8"],
  );
  const first = groups[0].positions[0];
  assert.equal(first.label, "order official · season 2 · episode 7");
  assert.equal(first.detail, "Pilot");
  assert.deepEqual(Object.keys(first.values), ["order", "season", "episode"]);
});

test("single axes stay flat and unusual coordinates keep their names", () => {
  const chapters: MappingField[] = [{ name: "chapter", role: "ordinal" }];
  const [group] = positionGroups([row({ chapter: "0" }), row({ chapter: "12.5" })], chapters, false);
  assert.equal(group.label, "");
  assert.deepEqual(
    group.positions.map((item) => item.text),
    ["0", "12.5"],
  );
  const axes: MappingField[] = [
    { name: "x", role: "ordinal" },
    { name: "y", role: "ordinal" },
  ];
  const [fallback] = positionGroups([row({ x: "1", y: "2" }), row({ x: "3", unit: "b" }), row({})], axes, false);
  assert.deepEqual(
    fallback.positions.map((item) => item.text),
    ["x 1 · y 2", "x 3 · unit b", "Unnumbered"],
  );
});

test("an existing selection opens its own order, otherwise the first available order is used", () => {
  const views = [
    { context: { order: "official" }, cursor: "7:41" },
    { context: { order: "alternate" }, cursor: "7:0" },
  ];
  assert.deepEqual(viewOptions(views, fields), {
    label: "Order",
    items: [
      { value: "7:41", label: "Official" },
      { value: "7:0", label: "Alternate" },
    ],
  });
  assert.equal(initialView(views, []), views[0]);
  assert.equal(initialView(views, [{ name: "order", kind: "exact", value: "alternate" }]), views[1]);
  const [group] = positionGroups([row({ season: "1", episode: "2" }, { order: "official" })], fields, false);
  assert.equal(group.label, "Order official · Season 1");
});

test("shift-click extends only the ordinal within the same segment and view", () => {
  const values = { order: "official", season: "1", episode: "7" };
  const selected = extend([], values, "episode");
  for (const change of [{ season: "2" }, { order: "alternate" }]) {
    const next = { ...values, ...change, episode: "1" };
    assert.deepEqual(extend(selected, next, "episode"), extend([], next, "episode"));
  }
  const range = extend(selected, { ...values, episode: "2" }, "episode");
  assert.deepEqual(range.at(-1), { name: "episode", kind: "range", lower: "2", upper: "7" });
  assert.deepEqual(range.slice(0, 2), selected.slice(0, 2));
});
