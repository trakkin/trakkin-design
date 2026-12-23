<script lang="ts">
import Check from "@lucide/svelte/icons/check";
import Minus from "@lucide/svelte/icons/minus";
import { Checkbox as Primitive, type WithoutChildrenOrChild } from "bits-ui";

type Props = WithoutChildrenOrChild<Primitive.RootProps>;

let { checked = $bindable(false), indeterminate = $bindable(false), class: className, ...restProps }: Props = $props();
</script>

<Primitive.Root
  {...restProps}
  title={restProps.title ?? restProps["aria-label"]}
  class={[
    "toggle-control size-4 justify-center rounded-sm text-accent-contrast data-[state=indeterminate]:border-accent/50 data-[state=indeterminate]:bg-accent/85",
    className,
  ]}
  bind:checked
  bind:indeterminate
>
  {#snippet children({ checked: isChecked, indeterminate: isIndeterminate })}
    {const Icon = $derived(isIndeterminate ? Minus : Check)}
    <span
      class={[
        "flex items-center justify-center transition-[opacity,scale] duration-(--motion-standard) ease-kinetic",
        isChecked || isIndeterminate ? "scale-100 opacity-100" : "scale-50 opacity-0",
      ]}
    >
      <Icon
        aria-hidden="true"
        size={12}
        strokeWidth={3}
      />
    </span>
  {/snippet}
</Primitive.Root>
