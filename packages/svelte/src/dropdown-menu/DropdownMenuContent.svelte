<script lang="ts">
import { DropdownMenu as Primitive } from "bits-ui";

type Props = Primitive.ContentProps;

let { children, class: className, collisionPadding = 8, sideOffset = 4, ...restProps }: Props = $props();
</script>

<Primitive.Portal>
  <Primitive.Content
    {...restProps}
    class={[
      "menu-content min-w-40 max-h-(--bits-dropdown-menu-content-available-height) origin-(--bits-dropdown-menu-content-transform-origin) overflow-y-auto",
      className,
    ]}
    {collisionPadding}
    {sideOffset}
    strategy="fixed"
  >
    {@render children?.()}
  </Primitive.Content>
</Primitive.Portal>
