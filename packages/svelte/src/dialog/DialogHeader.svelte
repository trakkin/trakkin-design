<script lang="ts">
import X from "@lucide/svelte/icons/x";
import { Dialog } from "bits-ui";
import type { Snippet } from "svelte";
import IconButton from "../button/IconButton.svelte";

type Props = {
  title: string;
  closeLabel: string;
  onclose: () => void;
  disabled?: boolean;
  description?: Snippet;
  actions?: Snippet;
};

let { title, closeLabel, onclose, disabled, description, actions }: Props = $props();
</script>

<header
  class="flex shrink-0 items-start justify-between gap-3 border-b border-border-subtle px-(--dialog-padding) py-(--toolbar-padding)"
>
  <div class="min-w-0">
    <Dialog.Title class="flex min-h-7 items-center text-heading font-semibold wrap-anywhere text-text-primary"
      >{title}</Dialog.Title
    >
    {#if description}
      <Dialog.Description
        class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-meta wrap-anywhere text-text-muted"
        >{@render description()}</Dialog.Description
      >
    {/if}
  </div>
  <div class="control-group shrink-0">
    {@render actions?.()}
    <IconButton
      size="sm"
      {disabled}
      label={closeLabel}
      onclick={onclose}
      icon={X}
    />
  </div>
</header>
