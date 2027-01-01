<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { IconComponent } from "./icon";

type Props = Omit<HTMLAttributes<HTMLHeadingElement>, "children"> & {
  level?: 2 | 3 | 4 | 5 | 6;
  icon?: IconComponent;
  children: Snippet;
  actions?: Snippet;
};

let { level = 2, icon: Icon, class: className, children, actions, ...restProps }: Props = $props();
</script>

<div class={["flex min-w-0 items-center gap-3", className]}>
  <svelte:element
    this={`h${level}`}
    {...restProps}
    class="flex min-w-0 items-center gap-2 text-label font-semibold wrap-anywhere text-text-secondary"
  >
    {#if Icon}
      <Icon
        size={15}
        class="shrink-0 text-text-muted"
        aria-hidden="true"
      />
    {/if}
    {@render children()}
  </svelte:element>
  <span
    class="h-px min-w-4 flex-1 bg-border-subtle"
    aria-hidden="true"
  ></span>
  {@render actions?.()}
</div>
