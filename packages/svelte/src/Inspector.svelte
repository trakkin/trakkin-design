<script lang="ts">
import X from "@lucide/svelte/icons/x";
import type { Snippet } from "svelte";
import { MediaQuery } from "svelte/reactivity";
import IconButton from "./button/IconButton.svelte";
import * as Dialog from "./dialog";

type Props = {
  title: string;
  closeLabel?: string;
  onclose: () => void;
  flush?: boolean;
  ref?: HTMLElement;
  children: Snippet;
  actions?: Snippet;
  footer?: Snippet;
};

let {
  title,
  closeLabel = "Close details",
  onclose,
  flush = false,
  ref = $bindable(),
  children,
  actions,
  footer,
}: Props = $props();

const wide = new MediaQuery("min-width: 80rem");

function escape(event: KeyboardEvent) {
  if (!wide.current || event.defaultPrevented || event.isComposing || event.key !== "Escape") return;
  if (
    event.target instanceof HTMLElement &&
    (event.target.isContentEditable || event.target.closest("input, textarea, select, [role=combobox]"))
  )
    return;
  event.preventDefault();
  onclose();
}
</script>

<svelte:window onkeydown={escape} />

{#snippet content()}
  <Dialog.Body
    {flush}
    class={flush ? "@container" : "@container space-y-(--section-gap) [scrollbar-gutter:stable]"}
  >
    {@render children()}
  </Dialog.Body>
  {#if footer}
    <Dialog.Footer>{@render footer()}</Dialog.Footer>
  {/if}
{/snippet}

{#if wide.current}
  <aside
    aria-label={title}
    bind:this={ref}
    tabindex="-1"
    class="inspector absolute inset-y-0 right-0 flex w-(--inspector-width) flex-col border-l border-border-strong bg-surface-panel outline-none"
  >
    <header
      class="flex shrink-0 items-center justify-between gap-3 border-b border-border-subtle px-(--dialog-padding) py-(--toolbar-padding)"
    >
      <h2
        class="min-w-0 truncate text-heading font-semibold"
        {title}
      >
        {title}
      </h2>
      <div class="control-group min-h-(--control-height-md) shrink-0">
        {@render actions?.()}
        <IconButton
          size="sm"
          label={closeLabel}
          onclick={onclose}
          icon={X}
        />
      </div>
    </header>
    {@render content()}
  </aside>
{:else}
  <Dialog.Root
    open
    onOpenChange={(open) => {
      if (!open) onclose();
    }}
  >
    <Dialog.Drawer aria-describedby={undefined}>
      <Dialog.Header
        {title}
        {closeLabel}
        {onclose}
        {actions}
      />
      {@render content()}
    </Dialog.Drawer>
  </Dialog.Root>
{/if}
