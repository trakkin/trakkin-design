<script lang="ts">
import type { Snippet } from "svelte";
import { tabsListClasses, tabsTriggerClasses } from "./styles";

type Props = {
  label: string;
  items: readonly { label: string; href: string }[];
  current: string;
  wrap?: boolean;
  children?: Snippet;
};

let { label, items, current, wrap = false, children }: Props = $props();
</script>

<div class="page-gutter @container flex min-w-0 shrink-0 flex-wrap items-center gap-x-5 border-b border-border-subtle">
  <nav
    aria-label={label}
    class={[tabsListClasses(), "min-w-0 self-stretch", wrap ? "flex-wrap gap-y-0 max-sm:gap-x-2" : "overflow-x-auto"]}
  >
    {#each items as item (item.href)}
      {const active = $derived(current === item.href)}
      <a
        class={tabsTriggerClasses()}
        href={item.href}
        aria-current={active ? "page" : undefined}
        data-state={active ? "active" : "inactive"}
      >
        {item.label}
      </a>
    {/each}
  </nav>
  {#if children}
    <div class="min-w-0 flex-1 py-0.5 @max-xl:basis-full @max-xl:py-(--toolbar-padding)">
      {@render children()}
    </div>
  {/if}
</div>
