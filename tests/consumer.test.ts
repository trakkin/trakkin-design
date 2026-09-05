import assert from "node:assert/strict";
import { test } from "node:test";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { build, createServer } from "vite";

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

test("server rendering identifies the current view and disables a busy action", async (t) => {
  const server = await createServer({
    plugins: [svelte(), tailwindcss()],
    server: { middlewareMode: true, watch: null, hmr: false },
    optimizeDeps: { noDiscovery: true },
    logLevel: "error",
  });
  t.after(() => server.close());
  const { default: component } = await server.ssrLoadModule("/tests/Consumer.svelte");
  const { render } = await server.ssrLoadModule("svelte/server");
  const { head, body } = render(component);
  assert.match(head, /<title>Trakkin · Library<\/title>/);
  const current = body.match(/<a\b[^>]*aria-current="page"[^>]*>/g);
  assert.equal(current?.length, 1);
  assert.match(current[0], /href="\/details"/);
  const refresh = body.match(/<button\b[^>]*aria-label="Refresh"[^>]*>/)?.[0];
  assert.ok(refresh);
  assert.match(refresh, /aria-busy="true"/);
  assert.match(refresh, /\bdisabled\b/);
});
