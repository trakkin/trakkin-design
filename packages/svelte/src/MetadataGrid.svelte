<script lang="ts">
import type { Snippet } from "svelte";

type Props = {
  items: readonly (readonly [label: string, value: string | Snippet, mono?: boolean])[];
  bordered?: boolean;
};

let { items, bordered = false }: Props = $props();
</script>

<dl
  class={[
    "grid min-w-0 text-meta",
    bordered
      ? "grid-cols-2 overflow-hidden rounded-panel border border-border-subtle @2xl:grid-cols-4"
      : "gap-x-4 gap-y-3 @sm:grid-cols-2 @2xl:grid-cols-3",
  ]}
>
  {#each items as [label, value, mono]}
    <div class={["min-w-0", bordered && "px-3 py-2.5 shadow-[1px_0_var(--border-subtle),0_1px_var(--border-subtle)]"]}>
      <dt class="text-text-muted">{label}</dt>
      <dd class={["mt-0.5 wrap-anywhere text-text-secondary", bordered && "text-label", mono && "font-mono"]}>
        {#if typeof value === "string"}{value}{:else}{@render value()}{/if}
      </dd>
    </div>
  {/each}
</dl>
