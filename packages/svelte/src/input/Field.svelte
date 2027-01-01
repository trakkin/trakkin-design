<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLLabelAttributes } from "svelte/elements";

type Props = Omit<HTMLLabelAttributes, "children"> & {
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  compact?: boolean;
  /** Receives the ID of the description or error, for `aria-describedby`. */
  children: Snippet<[string | undefined]>;
};

let {
  label,
  description,
  error,
  required = false,
  compact = false,
  class: className,
  children,
  ...restProps
}: Props = $props();

const id = $props.id();
const help = $derived(error || description);
</script>

<div class={["grid min-w-0 grid-cols-1 content-start", compact ? "gap-1" : "gap-1.5", className]}>
  <label
    {...restProps}
    class={[
      "grid min-w-0 grid-cols-1",
      compact ? "gap-1 text-meta text-text-muted" : "gap-1.5 text-label text-text-secondary",
    ]}
  >
    <span>
      {label}{#if required}<span class="text-danger"> *</span>{/if}
    </span>
    {@render children(help ? id : undefined)}
  </label>
  {#if help}
    <p
      {id}
      class={["text-meta", error ? "text-danger" : "text-text-muted"]}
    >
      {help}
    </p>
  {/if}
</div>
