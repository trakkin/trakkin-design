import assert from "node:assert/strict";
import { test } from "node:test";
import { refreshWhileVisible } from "@trakkin/svelte/polling";

test("hidden pages cancel work and stale responses cannot restart polling", async (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const page = Object.assign(new EventTarget(), { hidden: false });
  const network = new EventTarget();
  Object.defineProperty(globalThis, "document", { configurable: true, value: page });
  Object.defineProperty(globalThis, "window", { configurable: true, value: network });
  const lifetime = new AbortController();
  context.after(() => {
    lifetime.abort();
    Reflect.deleteProperty(globalThis, "document");
    Reflect.deleteProperty(globalThis, "window");
  });

  const pending = Promise.withResolvers<void>();
  const requests: AbortSignal[] = [];
  refreshWhileVisible(
    lifetime.signal,
    () => 1000,
    async (signal) => {
      requests.push(signal);
      await pending.promise;
    },
  );
  context.mock.timers.tick(1000);
  network.dispatchEvent(new Event("online"));
  assert.equal(requests.length, 1);
  page.hidden = true;
  page.dispatchEvent(new Event("visibilitychange"));
  assert.ok(requests[0].aborted);
  context.mock.timers.tick(5000);
  assert.equal(requests.length, 1);
  page.hidden = false;
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(requests.length, 2);
  lifetime.abort();
  assert.ok(requests[1].aborted);
  pending.resolve();
  await new Promise<void>((resolve) => setImmediate(resolve));
  network.dispatchEvent(new Event("online"));
  context.mock.timers.tick(5000);
  assert.equal(requests.length, 2);
});
