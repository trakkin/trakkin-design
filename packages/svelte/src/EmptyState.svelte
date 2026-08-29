<script lang="ts">
import type { LucideIcon } from "@lucide/svelte";
import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

type Props = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  title: string;
  description?: string;
  icon: LucideIcon;
  compact?: boolean;
  fill?: boolean;
  actions?: Snippet;
};

let {
  title,
  description,
  icon: Icon,
  compact = false,
  fill = false,
  actions,
  class: className,
  ...restProps
}: Props = $props();
</script>

<section
  {...restProps}
  class={[
    "grid w-full place-items-center px-4 text-center",
    compact ? "py-4" : "py-8",
    fill ? "min-h-0 flex-1 overflow-y-auto" : !compact && "min-h-48",
    className,
  ]}
>
  <div class="flex w-full min-w-0 max-w-sm flex-col items-center">
    <div
      aria-hidden="true"
      class={["relative grid w-full place-items-center", compact ? "h-14" : "h-22"]}
    >
      <span class={["dot-field absolute h-full max-w-full text-text-secondary/30", compact ? "w-32" : "w-60"]}></span>
      <span
        class={[
          "relative grid place-items-center border border-border-strong bg-surface-raised text-text-secondary shadow-[0_4px_16px_rgb(0_0_0/28%),inset_0_1px_rgb(255_255_255/5%)]",
          compact ? "size-8 rounded-panel" : "size-12 rounded-overlay",
        ]}
      >
        <Icon
          size={compact ? 16 : 22}
          strokeWidth={1.7}
        />
      </span>
    </div>
    <h2
      class={[
        "font-semibold wrap-anywhere",
        compact ? "text-label text-text-secondary" : "text-heading text-text-primary",
      ]}
    >
      {title}
    </h2>
    {#if description}
      <p class="mt-1 text-label leading-5 text-pretty wrap-anywhere text-text-muted">{description}</p>
    {/if}
    {#if actions}
      <div class="mt-4 flex flex-wrap justify-center gap-2 empty:hidden">{@render actions()}</div>
    {/if}
  </div>
</section>
