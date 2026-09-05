<script lang="ts">
import { Tabs as Primitive } from "bits-ui";

type Props = Primitive.ContentProps & { flush?: boolean };

let { children, class: className, flush = false, ...restProps }: Props = $props();
</script>

<Primitive.Content
  {...restProps}
  class={[
    "min-w-0 outline-none",
    !flush && "pt-3 data-[orientation=vertical]:pt-0 data-[orientation=vertical]:pl-3",
    className,
  ]}
>
  {@render children?.()}
</Primitive.Content>
