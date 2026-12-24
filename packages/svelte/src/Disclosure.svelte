<script lang="ts">
import ChevronRight from "@lucide/svelte/icons/chevron-right";
import type { Snippet } from "svelte";
import type { IconComponent } from "./icon";

type Props = {
  label: string;
  open?: boolean;
  icon?: IconComponent;
  compact?: boolean;
  class?: string;
  children: Snippet;
};

let { label, open = $bindable(false), icon: Icon, compact = false, class: className, children }: Props = $props();
</script>

<details
  bind:open
  class={["group/disclosure min-w-0", className]}
>
  <summary
    class={[
      "flex cursor-pointer list-none items-center gap-1.5 rounded-control font-medium text-text-secondary transition-colors hover:text-text-primary [&::-webkit-details-marker]:hidden",
      compact ? "text-meta" : "text-label",
    ]}
  >
    {#if Icon}<Icon
        size={14}
        aria-hidden="true"
      />{/if}
    <ChevronRight
      size={14}
      aria-hidden="true"
      class={[
        "shrink-0 text-text-muted transition-transform group-open/disclosure:rotate-90",
        Icon && "order-last ml-auto",
      ]}
    />
    {label}
  </summary>
  {@render children()}
</details>
