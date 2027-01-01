<script lang="ts">
import { AlertDialog as Primitive } from "bits-ui";
import { type ButtonSize, type ButtonVariant, buttonClasses } from "../button/styles";

type Props = Primitive.CancelProps & {
  size?: ButtonSize;
  variant?: ButtonVariant;
};

let { children, class: className, size = "md", variant = "ghost", ...restProps }: Props = $props();
</script>

<Primitive.Cancel
  {...restProps}
  data-size={size}
  class={[buttonClasses(variant, size), className]}
>
  {@render children?.()}
</Primitive.Cancel>
