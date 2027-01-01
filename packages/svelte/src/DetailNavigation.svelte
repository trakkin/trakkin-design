<script lang="ts">
import ChevronLeft from "@lucide/svelte/icons/chevron-left";
import ChevronRight from "@lucide/svelte/icons/chevron-right";
import IconButton from "./button/IconButton.svelte";
import { isShortcut } from "./keyboard";

type Props = {
  /** What is shown, such as "mapping". */
  label: string;
  position?: number;
  total?: number;
  disabled?: boolean;
  /** Left out at the first item. */
  onprevious?: () => void;
  /** Left out at the last item. */
  onnext?: () => void;
};

let { label, position = -1, total = 0, disabled = false, onprevious, onnext }: Props = $props();

let controls = $state<HTMLDivElement>();

function navigate(event: KeyboardEvent) {
  if (!controls || disabled || event.shiftKey || !isShortcut(event)) return;
  const back = event.key === "ArrowLeft" || event.key === "k";
  if (!back && event.key !== "ArrowRight" && event.key !== "j") return;
  if (event.target instanceof Element) {
    if (event.target.closest('[role="tablist"], [role="radiogroup"], [role="slider"], [role="listbox"]')) return;
    const dialog = event.target.closest('[role="dialog"], [role="alertdialog"]');
    if (dialog && !dialog.contains(controls)) return;
  }
  event.preventDefault();
  if (back) onprevious?.();
  else onnext?.();
}
</script>

<svelte:window onkeydown={navigate} />

{#snippet step(name: string, key: string, arrow: string, icon: typeof ChevronLeft, onclick?: () => void)}
  <IconButton
    {icon}
    label={`${name} ${label}`}
    title={`${name} ${label} (${key})`}
    size="sm"
    variant="ghost"
    class="aria-disabled:cursor-default aria-disabled:opacity-45"
    aria-disabled={disabled || !onclick}
    aria-keyshortcuts={`${key} ${arrow}`}
    onclick={disabled ? undefined : onclick}
  />
{/snippet}

{#if onprevious || onnext}
  <div
    bind:this={controls}
    class="control-group rounded-control border border-border-subtle bg-surface-canvas/40 text-meta text-text-secondary"
  >
    {@render step("Previous", "k", "ArrowLeft", ChevronLeft, onprevious)}
    {#if position >= 0}
      <span
        class="min-w-10 text-center whitespace-nowrap tabular-nums"
        aria-live="polite"
      >
        {position + 1} / {total}
      </span>
    {/if}
    {@render step("Next", "j", "ArrowRight", ChevronRight, onnext)}
  </div>
{/if}
