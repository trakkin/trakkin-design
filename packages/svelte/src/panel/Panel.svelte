<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import { type PanelTone, panelTones } from "./styles";

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  children: Snippet;
  element?: "div" | "section";
  tone?: PanelTone;
};

let { children, class: className, element = "div", tone = "default", ...restProps }: Props = $props();
</script>

<svelte:element
  this={element}
  {...restProps}
  class={["rounded-panel border", panelTones[tone], className]}
>
  {@render children()}
</svelte:element>
