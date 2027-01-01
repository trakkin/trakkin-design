<script lang="ts">
import type { Snippet } from "svelte";

type Props = {
  title: string;
  description?: string;
  actions?: Snippet;
  below?: Snippet;
};

let { title, description, actions, below }: Props = $props();
</script>

<header class="page-gutter shrink-0 border-b border-border-subtle py-(--page-header-padding)">
  <div class="flex min-h-(--control-height-lg) min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-3">
    <div class="min-w-0 flex-[1_1_var(--page-title-basis)]">
      <h1 class="text-title font-semibold wrap-anywhere text-text-primary">{title}</h1>
      {#if description}
        <p class="mt-0.5 text-label wrap-anywhere text-text-muted">{description}</p>
      {/if}
    </div>
    {#if actions}
      <div class="ml-auto flex max-w-full shrink-0 flex-wrap items-center justify-end gap-2 empty:hidden">
        {@render actions()}
      </div>
    {/if}
  </div>
  {#if below}
    <div class="mt-3">{@render below()}</div>
  {/if}
</header>
