<script lang="ts">
import Check from "@lucide/svelte/icons/check";
import CircleAlert from "@lucide/svelte/icons/circle-alert";
import Info from "@lucide/svelte/icons/info";
import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { IconComponent } from "../icon";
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
  inline: "h-5 gap-1 rounded-control px-1.5 text-meta",
  xs: "h-5.5 gap-1 rounded-control px-1.5 text-meta",
  sm: "h-6 gap-1.5 rounded-control px-2 text-meta",
  md: "h-7 gap-1.5 rounded-control px-2.5 text-label",
  lg: "h-8 gap-2 rounded-lg px-3 text-body",
};

const statusIcons: Partial<Record<ChipTone, IconComponent>> = {
  success: Check,
  info: Info,
  warning: TriangleAlert,
  danger: CircleAlert,
};

let { children, class: className, size = "sm", status = false, tone = "neutral", ...restProps }: Props = $props();

const Icon = $derived(status ? statusIcons[tone] : undefined);
</script>

<span
  {...restProps}
  data-size={size}
  class={[
    "inline-flex shrink-0 items-center bg-white/5 font-medium leading-none whitespace-nowrap ring-1 ring-white/7 ring-inset",
    sizes[size],
    Icon ? "text-text-secondary" : chipTones[tone],
    className,
  ]}
>
  {#if Icon}
    <Icon
      aria-hidden="true"
      size="1.1em"
      strokeWidth={2.2}
      class={chipTones[tone]}
    />
  {/if}
  {@render children()}
</span>
