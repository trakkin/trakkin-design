<script lang="ts">
import CircleAlert from "@lucide/svelte/icons/circle-alert";
import CircleCheck from "@lucide/svelte/icons/circle-check";
import TriangleAlert from "@lucide/svelte/icons/triangle-alert";
import X from "@lucide/svelte/icons/x";
import type { Snippet } from "svelte";
import IconButton from "./button/IconButton.svelte";

const tones = {
  danger: { icon: CircleAlert, style: "border-danger/20 bg-danger/5 text-danger" },
  warning: { icon: TriangleAlert, style: "border-warning/20 bg-warning/5 text-warning" },
  success: { icon: CircleCheck, style: "border-success/20 bg-success/5 text-success" },
};

type Props = {
  tone?: keyof typeof tones;
  banner?: boolean;
  dismiss?: { label: string; onclick: () => void };
  actions?: Snippet;
  class?: string;
  children: Snippet;
};

let { tone = "danger", banner = false, dismiss, actions, class: className, children }: Props = $props();

const Icon = $derived(tones[tone].icon);
</script>

<div
  role={tone === "success" ? "status" : "alert"}
  class={[
    "flex min-w-0 shrink-0 items-center gap-2.5 text-label",
    banner ? "page-gutter border-b py-2.5" : "rounded-panel border p-3",
    tones[tone].style,
    className,
  ]}
>
  <Icon
    aria-hidden="true"
    size={15}
    class="shrink-0"
  />
  <div class="min-w-0 flex-1 wrap-anywhere">{@render children()}</div>
  {@render actions?.()}
  {#if dismiss}<IconButton
      {...dismiss}
      icon={X}
      variant="ghost"
      size="sm"
    />{/if}
</div>
