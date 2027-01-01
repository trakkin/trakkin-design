import assert from "node:assert/strict";
import { test } from "node:test";
import { Listing } from "../src/listing";
import { choose, chosenView, extent, isChosen, positionGroups, viewOptions, type Group } from "../src/positions";
import type { MappingField, MappingPosition, PredicateForm } from "../src/types";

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

test("selecting a season includes episodes on the next page without loading later seasons", async () => {
  const listing = new Listing({ target: "episode", fields }, null, async (cursor) => {
    if (cursor === null) return { rows: [row({ season: "1", episode: "1" })], nextCursor: "more", complete: false };
    assert.equal(cursor, "more");
    return {
      rows: [row({ season: "1", episode: "2" }), row({ season: "2", episode: "1" })],
      nextCursor: "later",
      complete: false,
    };
  });
  await listing.more();
  const first = listing.page.groups[0];
  const season = await listing.whole(first.key);
  assert.deepEqual(
    season?.positions.map(({ text }) => text),
    ["1", "2"],
  );
  assert.ok(listing.pending);
});

test("a group takes the name its source gives it", () => {
  const rows = [{ ...row({ season: "0", episode: "1" }), within: "Specials" }];
  assert.equal(positionGroups(rows, fields, true)[0].label, "Specials");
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

test("an existing selection opens its own order", () => {
  const views = [
    { context: { order: "official" }, cursor: "7:41" },
    { context: { order: "alternate" }, cursor: "7:0" },
  ];
  assert.deepEqual(viewOptions(views, fields), {
    label: "Order",
    items: [
      { value: "7:41", label: "Official order" },
      { value: "7:0", label: "Alternate order" },
    ],
  });
  assert.equal(chosenView(views, [[]]), undefined);
  assert.equal(chosenView(views, [[{ name: "order", kind: "exact", value: "alternate" }]]), views[1]);
  const [group] = positionGroups([row({ season: "1", episode: "2" }, { order: "official" })], fields, false);
  assert.equal(group.label, "Order official · Season 1");
});

function pick(group: Group, ...at: number[]) {
  return at.map((index) => group.positions[index]);
}

const season = (value: string): PredicateForm => ({ name: "season", kind: "exact", value });

test("numbers that follow one another are written as a range, and others as a set", () => {
  const rows = ["1", "2", "3", "4"].map((episode) => row({ season: "1", episode }));
  const groups = positionGroups([...rows, row({ season: "2", episode: "1" })], fields, true);
  const [first, second] = groups;
  const all = choose([[]], groups, first.key, first.positions);
  assert.deepEqual(all, [[season("1"), { name: "episode", kind: "range", lower: "1", upper: "4" }]]);

  const some = choose(all, groups, first.key, pick(first, 0, 2, 3));
  assert.deepEqual(some, [[season("1"), { name: "episode", kind: "set", values: ["1", "3", "4"] }]]);

  const both = choose(some, groups, second.key, second.positions);
  assert.deepEqual(both, [...some, [season("2"), { name: "episode", kind: "exact", value: "1" }]]);
  assert.deepEqual(choose(both, groups, first.key, []), both.slice(1));
  assert.deepEqual(choose(both.slice(1), groups, second.key, []), [[]]);
});

test("names stand alone so that a selection keeps the order of the list", () => {
  const chapters: MappingField[] = [{ name: "chapter", role: "ordinal" }];
  const listed = ["Prologue", "1", "2", "2.5", "3", "Epilogue"].map((chapter) => row({ chapter }));
  const groups = positionGroups(listed, chapters, false);
  const [group] = groups;
  const exact = (value: string): PredicateForm[] => [{ name: "chapter", kind: "exact", value }];
  const pieces = choose([[]], groups, group.key, group.positions);
  assert.deepEqual(pieces, [
    exact("Prologue"),
    [{ name: "chapter", kind: "range", lower: "1", upper: "2" }],
    exact("2.5"),
    exact("3"),
    exact("Epilogue"),
  ]);
  assert.ok(group.positions.every((position) => isChosen(pieces, position)));
  assert.equal(isChosen([[{ name: "chapter", kind: "range", lower: "1", upper: "3" }]], group.positions[3]), false);
});

test("changing one group keeps what the lists don't show and splits what spans several groups", () => {
  const listed = ["1", "2"].flatMap((season) => ["1", "2"].map((episode) => row({ season, episode })));
  const groups = positionGroups(listed, fields, true);
  const open: PredicateForm[] = [season("2"), { name: "episode", kind: "range", lower: "1", upper: "" }];
  const later: PredicateForm[] = [season("9"), { name: "episode", kind: "exact", value: "1" }];
  const first: PredicateForm[] = [season("1"), { name: "episode", kind: "exact", value: "1" }];
  assert.deepEqual(choose([open, later], groups, groups[0].key, pick(groups[0], 0)), [first, open, later]);

  const spanning: PredicateForm[] = [{ name: "episode", kind: "exact", value: "1" }];
  assert.deepEqual(choose([spanning], groups, groups[1].key, []), [first]);
});

test("a piece says how many positions it names", () => {
  assert.equal(extent([season("1"), { name: "episode", kind: "range", lower: "3", upper: "12" }]), 10);
  assert.equal(extent([season("1"), { name: "episode", kind: "set", values: ["1", "4"] }]), 2);
  assert.equal(extent([{ name: "episode", kind: "range", lower: "3", upper: "" }]), Infinity);
});
