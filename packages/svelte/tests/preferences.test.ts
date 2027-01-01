import assert from "node:assert/strict";
import { test } from "node:test";
import { preference } from "@trakkin/svelte/preferences";

test("separate deployments keep their own view and ignore unreadable settings", (context) => {
  const values = new Map<string, string>();
  const localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  } satisfies Pick<Storage, "getItem" | "setItem">;
  Object.defineProperty(globalThis, "window", { configurable: true, value: { localStorage } });
  context.after(() => {
    Reflect.deleteProperty(globalThis, "window");
  });

  const view = (base: string) =>
    preference({
      storage: "localStorage",
      base,
      name: "view",
      valid: (value) => value === "list" || value === "grid",
    });

  view("/").write("list");
  assert.equal(view("/root/").read(), undefined);
  view("/root/").write("grid");
  assert.equal(view("/").read(), "list");
  assert.equal(view("/root/").read(), "grid");

  for (const raw of ["invalid", JSON.stringify("cards")]) {
    for (const key of values.keys()) values.set(key, raw);
    assert.equal(view("/").read(), undefined);
  }
});
