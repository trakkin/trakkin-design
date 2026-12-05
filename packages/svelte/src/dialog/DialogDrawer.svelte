<script lang="ts">
import { Dialog as Primitive } from "bits-ui";
import { fixedSize, provideDialogExpansion } from "./context";
import { backdrop, drawer, widths } from "./styles";

type Props = Primitive.ContentProps & { size?: keyof typeof widths };

let { children, class: className, ref = $bindable(null), size = "xl", ...restProps }: Props = $props();

provideDialogExpansion(fixedSize);
</script>

<Primitive.Portal>
  <Primitive.Overlay class={backdrop} />
  <Primitive.Content
    bind:ref
    {...restProps}
    class={[drawer, widths[size], className]}
  >
    {@render children?.()}
  </Primitive.Content>
</Primitive.Portal>
