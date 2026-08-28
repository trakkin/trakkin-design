<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLLabelAttributes } from "svelte/elements";

type Props = HTMLLabelAttributes & {
  label: string;
  compact?: boolean;
  children: Snippet;
};

let { label, class: className, compact = false, children, ...restProps }: Props = $props();
</script>

<label
  {...restProps}
  class={[
    "grid min-w-0 content-start",
    compact ? "gap-1 text-meta text-text-muted" : "gap-1.5 text-label text-text-secondary",
    className,
  ]}
>
  <span>{label}</span>
  {@render children()}
</label>
