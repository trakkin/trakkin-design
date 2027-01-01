<script lang="ts">
import Plus from "@lucide/svelte/icons/plus";
import Search from "@lucide/svelte/icons/search";
import { Button, SectionHeading, Tabs } from "@trakkin/svelte";
import type { Block } from "./blocks";
import { emptyEntry, groupings, type SideForm } from "./form";
import Picker from "./Picker.svelte";
import Selection from "./Selection.svelte";
import type { MappingDiagnostic, MappingEntry } from "./types";

type Props = {
  title: string;
  form: SideForm;
  entries: Record<string, MappingEntry>;
  blocks: Block[];
  diagnostics: MappingDiagnostic[][];
};

let { title, form = $bindable(), entries = $bindable(), blocks, diagnostics }: Props = $props();

let picking = $state<number>();
const several = $derived(form.entries.length > 1);
const ordered = $derived(form.mode === "ordered");

function pick(entry: MappingEntry) {
  if (picking === undefined) return;
  entries[entry.reference] = entry;
  form.entries[picking] = emptyEntry(entry.reference);
  picking = undefined;
}

function move(index: number, to: number) {
  const [item] = form.entries.splice(index, 1);
  form.entries.splice(to, 0, item);
}

function remove(index: number) {
  form.entries.splice(index, 1);
  if (!several) form.mode = "ordered";
}
</script>

<section
  class="min-w-0 space-y-2"
  aria-label={title}
>
  <div class="control-group min-h-(--control-height-md)">
    <SectionHeading class="grow">{title}</SectionHeading>
    {#if several || !ordered}
      <Tabs.Root
        variant="segmented"
        value={form.mode}
        onValueChange={(mode) => (form.mode = mode as SideForm["mode"])}
      >
        <Tabs.List aria-label={`${title} grouping`}>
          {#each groupings as grouping (grouping.value)}
            <Tabs.Trigger
              value={grouping.value}
              title={grouping.description}
            >
              {grouping.label}
            </Tabs.Trigger>
          {/each}
        </Tabs.List>
      </Tabs.Root>
    {/if}
  </div>
  {#if form.entries[0].reference}
    {#each form.entries as item, index (item)}
      <Selection
        bind:form={form.entries[index]}
        block={blocks[index]}
        diagnostics={diagnostics[index]}
        onchoose={() => (picking = index)}
        onremove={several ? () => remove(index) : undefined}
        onmoveup={ordered && index > 0 ? () => move(index, index - 1) : undefined}
        onmovedown={ordered && index < form.entries.length - 1 ? () => move(index, index + 1) : undefined}
      />
    {/each}
    <Button
      size="sm"
      variant="ghost"
      icon={Plus}
      onclick={() => (picking = form.entries.length)}
    >
      Add another entry
    </Button>
  {:else}
    <button
      type="button"
      class="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-panel border border-dashed border-border-strong py-9 text-label font-medium text-text-secondary transition-colors duration-(--motion-fast) hover:border-accent/50 hover:text-text-primary"
      onclick={() => (picking = 0)}
    >
      <Search
        size={14}
        aria-hidden="true"
      />Choose an entry
    </button>
  {/if}
</section>
{#if picking !== undefined}
  <Picker
    recent={Object.values(entries)}
    onclose={() => (picking = undefined)}
    onpick={pick}
  />
{/if}
