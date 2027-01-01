<script lang="ts">
import type { ComponentProps, Snippet } from "svelte";
import Checkbox from "./Checkbox.svelte";

type Props = Omit<ComponentProps<typeof Checkbox>, "class"> & {
  label: string;
  description?: string;
  class?: string;
  /** Shown below the description. */
  children?: Snippet;
};

let { label, description, class: className, checked = $bindable(false), children, ...restProps }: Props = $props();

const id = $props.id();
</script>

<label class={["flex min-w-0 items-start gap-2.5 text-label has-disabled:cursor-not-allowed", className]}>
  <Checkbox
    {...restProps}
    class="mt-0.5"
    aria-label={label}
    aria-describedby={description ? id : undefined}
    bind:checked
  />
  <span class="min-w-0">
    <span class={["block", description && "font-medium"]}>{label}</span>
    {#if description}
      <span
        {id}
        class="block text-meta text-text-muted"
      >
        {description}
      </span>
    {/if}
    {@render children?.()}
  </span>
</label>
