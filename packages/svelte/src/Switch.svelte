<script lang="ts">
import { Switch as Primitive, type WithoutChildrenOrChild } from "bits-ui";
import type { ControlSize } from "./input/styles";

type Props = WithoutChildrenOrChild<Primitive.RootProps> & { size?: ControlSize };

let { checked = $bindable(false), size = "sm", class: className, ...restProps }: Props = $props();
</script>

<Primitive.Root
  {...restProps}
  title={restProps.title ?? restProps["aria-label"]}
  data-size={size}
  class={[
    "group/switch control-size inline-flex w-[calc(var(--control-height)+0.25rem)] shrink-0 cursor-pointer items-center outline-none data-disabled:cursor-not-allowed data-disabled:opacity-45 data-readonly:cursor-default",
    className,
  ]}
  bind:checked
>
  <span
    aria-hidden="true"
    class="h-[calc(var(--control-height)/2+0.25rem)] w-full rounded-full border border-border-strong bg-white/6 p-px transition-[background-color,border-color,box-shadow] duration-(--motion-standard) group-hover/switch:border-text-muted group-focus-visible/switch:ring-2 group-focus-visible/switch:ring-accent/60 group-focus-visible/switch:ring-offset-2 group-focus-visible/switch:ring-offset-surface-panel group-data-[state=checked]/switch:border-accent/40 group-data-[state=checked]/switch:bg-accent/20"
  >
    <Primitive.Thumb
      class="block aspect-square h-full rounded-full bg-text-secondary shadow-sm transition-[background-color,translate,scale] duration-(--motion-standard) ease-kinetic group-active/switch:scale-90 data-[state=checked]:translate-x-full data-[state=checked]:bg-accent"
    />
  </span>
</Primitive.Root>
