<script lang="ts">
import { AlertDialog as Primitive } from "bits-ui";
import { type ButtonSize, buttonClasses } from "../button/styles";

type Props = Primitive.CancelProps & {
  size?: ButtonSize;
};

let { children, class: className, size = "md", ...restProps }: Props = $props();
</script>

<Primitive.Cancel
  {...restProps}
  data-size={size}
  class={[buttonClasses("secondary", size), className]}
>
  {@render children?.()}
</Primitive.Cancel>
