<script lang="ts">
import type { LucideIcon } from "@lucide/svelte";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

type Props = Omit<HTMLAttributes<HTMLHeadingElement>, "children"> & {
  level?: 2 | 3 | 4 | 5 | 6;
  icon?: LucideIcon;
  children: Snippet;
};

let { level = 2, icon: Icon, children, class: className, ...attributes }: Props = $props();
</script>

<svelte:element
  this={`h${level}`}
  {...attributes}
  class={["flex items-center gap-3 text-label font-semibold text-text-secondary", className]}
>
  <span class="flex min-w-0 items-center gap-2 wrap-anywhere">
    {#if Icon}<Icon
        size={15}
        class="shrink-0 text-text-muted"
        aria-hidden="true"
      />{/if}
    {@render children()}
  </span>
  <span
    class="h-px min-w-4 flex-1 bg-border-subtle"
    aria-hidden="true"
  ></span>
</svelte:element>
