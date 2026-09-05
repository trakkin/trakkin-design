<script lang="ts">
import { Tabs as Primitive } from "bits-ui";

type Props = Primitive.RootProps;

let { value = $bindable(), children, class: className, ...restProps }: Props = $props();
</script>

<Primitive.Root
  {...restProps}
  class={[
    "min-w-0 data-[orientation=vertical]:grid data-[orientation=vertical]:grid-cols-[auto_minmax(0,1fr)]",
    className,
  ]}
  bind:value
>
  {@render children?.()}
</Primitive.Root>
