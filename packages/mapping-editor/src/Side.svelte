<script lang="ts">
import Plus from "@lucide/svelte/icons/plus";
import { Button, SectionHeading, Tabs } from "@trakkin/svelte";
import { modes, selection } from "./form";
import Picker from "./Picker.svelte";
import Selection from "./Selection.svelte";
import type { Composition, ExpressionForm, MappingDiagnostic, MappingEntry, Side } from "./types";

type Props = {
  side: Side;
  expression: ExpressionForm;
  entries: Record<string, MappingEntry>;
  diagnostics: MappingDiagnostic[];
};

let { side, expression = $bindable(), entries = $bindable(), diagnostics }: Props = $props();

let picking = $state<number>();
const title = $derived(side === "left" ? "Left side" : "Right side");
const chosen = $derived(expression.selections.filter((item) => item.reference).length);

function compose(mode: Composition) {
  if (mode === "single")
    expression.selections = [expression.selections.find((item) => item.reference) ?? expression.selections[0]];
  else if (expression.selections.length < 2) expression.selections.push(selection());
  expression.mode = mode;
}

function move(index: number, to: number) {
  const [item] = expression.selections.splice(index, 1);
  expression.selections.splice(to, 0, item);
}

function remove(index: number) {
  expression.selections.splice(index, 1);
  if (expression.selections.length === 1) expression.mode = "single";
}
</script>

<section
  class="min-w-0 space-y-2"
  aria-label={title}
>
  <div class="control-group flex-wrap">
    <SectionHeading class="grow">{title}</SectionHeading>
    <Tabs.Root
      variant="segmented"
      value={expression.mode}
      onValueChange={(mode) => compose(mode as Composition)}
    >
      <Tabs.List aria-label={title + " grouping"}>
        {#each modes as mode (mode.value)}
          <Tabs.Trigger
            value={mode.value}
            title={mode.description}
            disabled={mode.value === "single" && chosen > 1}
          >
            {mode.label}
          </Tabs.Trigger>
        {/each}
      </Tabs.List>
    </Tabs.Root>
  </div>
  {#each expression.selections as item, index (item)}
    <Selection
      bind:selection={expression.selections[index]}
      entry={entries[item.reference]}
      diagnostics={diagnostics.filter(({ location }) => location?.index === index)}
      onchoose={() => (picking = index)}
      onremove={expression.selections.length > 1 ? () => remove(index) : undefined}
      onmoveup={expression.mode === "ordered" && index > 0 ? () => move(index, index - 1) : undefined}
      onmovedown={expression.mode === "ordered" && index < expression.selections.length - 1
        ? () => move(index, index + 1)
        : undefined}
    />
  {/each}
  {#if expression.mode !== "single"}
    <Button
      size="sm"
      variant="ghost"
      icon={Plus}
      onclick={() => (picking = expression.selections.length)}
    >
      Add another entry
    </Button>
  {/if}
</section>
{#if picking !== undefined}
  <Picker
    onclose={() => (picking = undefined)}
    onpick={(entry) => {
      if (picking === undefined) return;
      entries[entry.reference] = entry;
      expression.selections[picking] = selection(entry.reference);
      picking = undefined;
    }}
  />
{/if}
