<script lang="ts">
import SlidersHorizontal from "@lucide/svelte/icons/sliders-horizontal";
import { IconButton, Select } from "@trakkin/svelte";
import { sentenceLabel } from "@trakkin/svelte/format";
import type { Block } from "./blocks";
import Conditions from "./Conditions.svelte";
import { portion, type EntryForm } from "./form";
import { viewOptions } from "./positions";
import { entryItself } from "./reference";

type Props = { form: EntryForm; block: Block };

let { form = $bindable(), block }: Props = $props();

const { entry, part, base, view } = $derived(block);
const fields = $derived(part?.fields ?? []);
const views = $derived(viewOptions(base?.page.views ?? [], fields));
let other = $state(false);
let writing = $state(!!form.weight || portion(form)?.value !== "all");
const naming = $derived(other || (!!form.target && !part));

function choosePart(value: string) {
  other = value === "*other";
  const target = value === "*entry" || other ? "" : value;
  if (target !== form.target) form.pieces = [[]];
  form.target = target;
}

function chooseView(cursor: string) {
  form.pieces = [[]];
  base?.show(cursor);
}
</script>

<div class="border-t border-border-subtle p-2.5">
  <div class="control-group">
    <Select
      class="min-w-0 grow basis-0"
      ariaLabel="Part"
      value={naming ? "*other" : form.target || "*entry"}
      items={[
        { value: "*entry", label: entryItself },
        ...entry.parts.map(({ target }) => ({ value: target, label: sentenceLabel(target) })),
        { value: "*other", label: "Other part" },
      ]}
      onValueChange={choosePart}
    />
    {#if views.items.length > 1}
      <Select
        class="min-w-0 grow basis-0"
        ariaLabel={views.label}
        value={view?.cursor}
        items={views.items}
        onValueChange={chooseView}
      />
    {/if}
    <IconButton
      icon={SlidersHorizontal}
      label="Edit by hand"
      aria-expanded={naming || writing}
      disabled={naming}
      onclick={() => (writing = !writing)}
    />
  </div>
  {#if naming || writing}
    <div class="mt-2.5 border-t border-border-subtle pt-2.5">
      <Conditions
        bind:form
        {fields}
        {naming}
      />
    </div>
  {/if}
</div>
