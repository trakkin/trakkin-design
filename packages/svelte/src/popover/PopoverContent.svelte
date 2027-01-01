<script lang="ts">
import { Popover as Primitive } from "bits-ui";

type Props = Primitive.ContentProps & { flush?: boolean };

let {
  children,
  class: className,
  ref = $bindable(null),
  flush = false,
  collisionPadding = 8,
  sideOffset = 6,
  ...restProps
}: Props = $props();
</script>

<Primitive.Portal>
  <Primitive.Content
    bind:ref
    {...restProps}
    {collisionPadding}
    {sideOffset}
    class={["popover-content", flush ? "flex flex-col overflow-hidden" : "overflow-y-auto p-3", className]}
  >
    {@render children?.()}
  </Primitive.Content>
</Primitive.Portal>
