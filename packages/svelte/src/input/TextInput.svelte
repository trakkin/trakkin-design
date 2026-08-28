<script lang="ts">
import type { HTMLInputAttributes } from "svelte/elements";
import { type ControlSize, controlBase, controlSizes } from "./styles";

type Props = HTMLInputAttributes & {
  controlSize?: ControlSize;
  ref?: HTMLInputElement;
};

let { class: className, controlSize = "md", ref = $bindable(), value = $bindable(), ...restProps }: Props = $props();
</script>

<input
  {...restProps}
  data-size={controlSize}
  class={[controlBase, controlSizes[controlSize], className]}
  bind:this={ref}
  bind:value
/>
