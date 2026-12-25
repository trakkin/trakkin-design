<script lang="ts">
import { Dialog as Primitive } from "bits-ui";
import { fixedSize, provideDialogExpansion } from "./context";
import { backdrop, drawer, widths } from "./styles";

type Props = Primitive.ContentProps & { size?: keyof typeof widths };

let { children, class: className, ref = $bindable(null), size = "xl", ...restProps }: Props = $props();

provideDialogExpansion(fixedSize);
</script>

<!-- Portals stack in mount order, so a dialog that the page mounted first would open behind its drawer. -->
<Primitive.Portal>
  <div class="relative z-40">
    <Primitive.Overlay class={backdrop} />
    <Primitive.Content
      bind:ref
      {...restProps}
      class={[drawer, widths[size], className]}
    >
      {@render children?.()}
    </Primitive.Content>
  </div>
</Primitive.Portal>
