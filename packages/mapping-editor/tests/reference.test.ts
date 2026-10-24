import assert from "node:assert/strict";
import { test } from "node:test";
import { pastedReference } from "../src/reference";

test("the picker accepts opaque native references outside published catalogs", () => {
  assert.equal(
    pastedReference(" reader.private://entry/第一版 #2?print=true "),
    "reader.private://entry/第一版 #2?print=true",
  );
  assert.equal(pastedReference("reader.private://item://42"), "reader.private://item://42");
  assert.equal(pastedReference("co.anilist://media/123 "), "co.anilist://media/123");
  assert.equal(pastedReference("reader.private://book one"), "reader.private://book one");
});

test("quoting a reference preserves meaningful trailing spaces", () => {
  for (const opaque of [" ends in spaces  ", " \u00a0", 'item/1#é "quoted" ']) {
    const value = `reader.private://${opaque}`;
    assert.equal(pastedReference(` ${JSON.stringify(value)} `), value);
  }
  assert.equal(pastedReference('"reader.private://unfinished'), null);
  assert.equal(pastedReference('"reader.private://bad\\t"'), null);
});

test("the picker rejects malformed references without treating titles as IDs", () => {
  for (const value of ["Glass Harbor", "Reader://42", "9reader://42", "reader://", "reader://42\u000041"]) {
    assert.equal(pastedReference(value), null, value);
  }
});

test("the reference limit counts UTF-8 bytes, not characters", () => {
  const reference = "a://" + "é".repeat(2046);
  assert.equal(pastedReference(reference), reference);
  assert.equal(pastedReference(reference + "x"), null);
});
