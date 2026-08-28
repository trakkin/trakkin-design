<script lang="ts">
import Check from "@lucide/svelte/icons/check";
import { Checkbox as Primitive, type WithoutChildrenOrChild } from "bits-ui";

type Props = WithoutChildrenOrChild<Primitive.RootProps>;

let { checked = $bindable(false), class: className, ...restProps }: Props = $props();
</script>

<Primitive.Root
  {...restProps}
  title={restProps.title ?? restProps["aria-label"]}
  class={["toggle-control size-4 justify-center rounded-sm text-accent-contrast", className]}
  bind:checked
>
  {#snippet children({ checked: isChecked })}
    <span
      class={[
        "flex items-center justify-center transition-[opacity,scale] duration-(--motion-standard) ease-kinetic",
        isChecked ? "scale-100 opacity-100" : "scale-50 opacity-0",
      ]}
    >
      <Check
        aria-hidden="true"
        size={12}
        strokeWidth={3}
      />
    </span>
  {/snippet}
</Primitive.Root>
