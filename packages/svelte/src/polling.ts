import { onMount } from "svelte";

export function refreshWhileVisible<T = void>(
  lifetime: AbortSignal,
  interval: () => number,
  load: (signal: AbortSignal, value?: T) => Promise<void>,
  onerror?: (cause: unknown) => void,
) {
  let timer: ReturnType<typeof setTimeout>;
  let request: AbortController | undefined;
  let backoff = 0;

  function stop() {
    clearTimeout(timer);
    request?.abort();
    request = undefined;
  }

  function schedule() {
    if (lifetime.aborted || document.hidden) return;
    timer = setTimeout(tick, Math.max(interval(), backoff));
  }

  function tick() {
    if (!request) void refresh();
  }

  async function refresh(value?: T) {
    stop();
    if (lifetime.aborted || document.hidden) return;
    request = new AbortController();
    const { signal } = request;
    try {
      await load(signal, value);
      if (!signal.aborted) backoff = 0;
    } catch (cause) {
      if (signal.aborted) return;
      backoff = Math.min(60_000, backoff ? backoff * 2 : 2_000);
      onerror?.(cause);
    } finally {
      // A manual refresh may already own the next request and its timer.
      if (!signal.aborted) {
        request = undefined;
        schedule();
      }
    }
  }

  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : tick()), { signal: lifetime });
  window.addEventListener("online", tick, { signal: lifetime });
  lifetime.addEventListener("abort", stop, { once: true });
  schedule();
  return refresh;
}

/** Refreshes while the component is mounted and the page is visible. Call the result to refresh now. */
export function poll<T = void>(
  load: (signal: AbortSignal, value?: T) => Promise<void>,
  interval: () => number,
  { immediate = true, onerror }: { immediate?: boolean; onerror?: (cause: unknown) => void } = {},
) {
  let refresh: ((value?: T) => Promise<void>) | undefined;

  onMount(() => {
    const lifetime = new AbortController();
    refresh = refreshWhileVisible(lifetime.signal, interval, load, onerror);
    if (immediate) void refresh();
    return () => lifetime.abort();
  });

  return (value?: T) => refresh?.(value);
}
