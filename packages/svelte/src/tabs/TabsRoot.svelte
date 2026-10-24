<script lang="ts">
import { Tabs as Primitive } from "bits-ui";
import { provideTabsVariant } from "./context";
import type { TabsVariant } from "./styles";

type Props = Primitive.RootProps & {
  variant?: TabsVariant;
};

let { value = $bindable(), children, class: className, variant = "underline", ...restProps }: Props = $props();

provideTabsVariant(() => variant);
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
