<script lang="ts">
import { AlertDialog as Primitive } from "bits-ui";
import type { Snippet } from "svelte";
import DialogBody from "../dialog/DialogBody.svelte";
import DialogFooter from "../dialog/DialogFooter.svelte";
import { backdrop, centered, widths } from "../dialog/styles";

type Props = Primitive.ContentProps & { header?: Snippet; footer?: Snippet };

let { children, header, footer, class: className, ref = $bindable(null), ...restProps }: Props = $props();
</script>

<Primitive.Portal>
  <Primitive.Overlay class={backdrop} />
  <Primitive.Content
    bind:ref
    {...restProps}
    class={[centered, widths.md, className]}
  >
    <DialogBody class="space-y-3">
      {#if header}<header>{@render header()}</header>{/if}
      {@render children?.()}
    </DialogBody>
    {#if footer}<DialogFooter>{@render footer()}</DialogFooter>{/if}
  </Primitive.Content>
</Primitive.Portal>
