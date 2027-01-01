import assert from "node:assert/strict";
import { test } from "node:test";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { build } from "vite";

test("an app can bundle the components and theme without scanning its own files", async () => {
  const result = await build({
    plugins: [svelte(), tailwindcss()],
    build: {
      lib: { entry: "tests/Consumer.svelte", formats: ["es"] },
      write: false,
    },
  });
  assert.ok(Array.isArray(result));
  const css = result.flatMap((bundle) => bundle.output).find((file) => file.fileName.endsWith(".css"));
  assert.ok(css?.type === "asset");
  const styles = css.source.toString();
  assert.match(styles, /--accent:/);
  assert.match(styles, /\.text-accent\b/);
});
