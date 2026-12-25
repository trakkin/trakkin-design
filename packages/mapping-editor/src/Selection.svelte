<script lang="ts">
import ChevronDown from "@lucide/svelte/icons/chevron-down";
import ChevronUp from "@lucide/svelte/icons/chevron-up";
import Replace from "@lucide/svelte/icons/replace";
import X from "@lucide/svelte/icons/x";
import { IconButton, Notice } from "@trakkin/svelte";
import type { Block } from "./blocks";
import Coverage from "./Coverage.svelte";
import EntrySummary from "./EntrySummary.svelte";
import type { EntryForm } from "./form";
import type { MappingDiagnostic } from "./types";

type Props = {
  form: EntryForm;
  block: Block;
  diagnostics: MappingDiagnostic[];
  onchoose: () => void;
  onremove?: () => void;
  onmoveup?: () => void;
  onmovedown?: () => void;
};

let { form = $bindable(), block, diagnostics, onchoose, onremove, onmoveup, onmovedown }: Props = $props();
</script>

<div class="overflow-hidden rounded-panel border border-border-strong bg-surface-workspace/60">
  <div class="flex min-w-0 items-start gap-2 p-2.5">
    <EntrySummary
      entry={block.entry}
      linked
    />
    <div class="control-group shrink-0">
      {#if onmoveup || onmovedown}
        <IconButton
          size="xs"
          icon={ChevronUp}
          label="Move up"
          disabled={!onmoveup}
          onclick={onmoveup}
        />
        <IconButton
          size="xs"
          icon={ChevronDown}
          label="Move down"
          disabled={!onmovedown}
          onclick={onmovedown}
        />
      {/if}
      <IconButton
        size="xs"
        icon={Replace}
        label="Change entry"
        onclick={onchoose}
      />
      {#if onremove}
        <IconButton
          size="xs"
          icon={X}
          label="Remove entry"
          onclick={onremove}
        />
      {/if}
    </div>
  </div>
  <Coverage
    bind:form
    {block}
  />
</div>
{#each diagnostics as diagnostic, index (index)}
  <Notice tone={diagnostic.severity === "error" ? "danger" : "warning"}>{diagnostic.message}</Notice>
{/each}
