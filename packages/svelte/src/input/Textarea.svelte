<script lang="ts">
import type { HTMLTextareaAttributes } from "svelte/elements";
import { type ControlSize, controlBase, textareaSizes } from "./styles";

type Props = HTMLTextareaAttributes & {
  controlSize?: ControlSize;
  ref?: HTMLTextAreaElement;
};

let {
  class: className,
  controlSize = "md",
  ref = $bindable(),
  rows = 4,
  value = $bindable(),
  ...restProps
}: Props = $props();
</script>

<textarea
  {...restProps}
  data-size={controlSize}
  class={[controlBase, "resize-y", textareaSizes[controlSize], className]}
  {rows}
  bind:this={ref}
  bind:value></textarea>
