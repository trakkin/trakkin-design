<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { ControlSize } from "../input/styles";
import { type ChipTone, chipTones } from "./styles";

type ChipSize = ControlSize | "inline";

type Props = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  children: Snippet;
  size?: ChipSize;
  status?: boolean;
  tone?: ChipTone;
};

const sizes: Record<ChipSize, string> = {
  inline: "h-[1lh] gap-1 rounded-sm px-1.5 text-[11px]",
  xs: "gap-1 rounded-[5px] px-1.5 text-meta",
  sm: "gap-1 rounded-control px-1.5 text-[12px]",
  md: "gap-1.5 rounded-control px-2 text-label",
  lg: "gap-1.5 rounded-lg px-2.5 text-body",
};

let { children, class: className, size = "sm", status = false, tone = "neutral", ...restProps }: Props = $props();
</script>

<span
  {...restProps}
  data-size={size}
  class={[
    "inline-flex shrink-0 items-center whitespace-nowrap",
    status
      ? "gap-1.5 text-meta font-medium"
      : ["bg-white/5 font-medium", sizes[size], size !== "inline" && "control-size leading-none"],
    status && tone !== "warning" && tone !== "danger" ? "text-text-secondary" : chipTones[tone],
    className,
  ]}
>
  {#if status}<span
      aria-hidden="true"
      class={["size-1.5 shrink-0 rounded-full bg-current", chipTones[tone]]}
    ></span>{/if}
  {@render children()}
</span>
