<script lang="ts">
import { Dialog as Primitive } from "bits-ui";
import { backdrop, centered, widths } from "./styles";

type Props = Primitive.ContentProps & { size?: keyof typeof widths };

let { children, class: className, ref = $bindable(null), size = "md", ...restProps }: Props = $props();
</script>

<Primitive.Portal>
  <Primitive.Overlay class={backdrop} />
  <Primitive.Content
    bind:ref
    {...restProps}
    class={[centered, widths[size], className]}
  >
    {@render children?.()}
  </Primitive.Content>
</Primitive.Portal>
