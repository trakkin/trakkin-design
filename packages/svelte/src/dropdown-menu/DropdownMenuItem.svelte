<script lang="ts">
import { DropdownMenu as Primitive } from "bits-ui";

type Props = Primitive.ItemProps & { tone?: "default" | "danger" };

let { children, class: className, tone = "default", ...restProps }: Props = $props();
</script>

<Primitive.Item
  {...restProps}
  title={restProps.title ?? restProps["aria-label"]}
  class={[
    "menu-item",
    tone === "danger" && "text-danger data-highlighted:bg-danger/8 data-highlighted:text-danger",
    className,
  ]}
>
  {@render children?.()}
</Primitive.Item>
