<script lang="ts">
import { Button, Notice, Select, Spinner } from "@trakkin/svelte";
import { onDestroy, onMount } from "svelte";
import { useEditorSource } from "./context";
import { extend, matches } from "./form";
import { initialView, positionGroups, viewOptions } from "./positions";
import type { MappingPart, MappingPosition, MappingPositionView, PredicateForm } from "./types";

type Props = {
  reference: string;
  part: MappingPart;
  predicates: PredicateForm[];
  onselect: (predicates: PredicateForm[]) => void;
};

let { reference, part, predicates, onselect }: Props = $props();

const source = useEditorSource();
const controller = new AbortController();
let rows = $state<MappingPosition[]>([]);
let views = $state<MappingPositionView[]>([]);
let view = $state("");
let next = $state<string | null>(null);
let complete = $state(false);
let failure = $state("");
let loading = $state(true);
const options = $derived(viewOptions(views, part.fields));
const groups = $derived(positionGroups(rows, part.fields, views.length > 0));
const canExtend = $derived(groups.some((group) => group.positions.some((position) => position.ordinal)));
const fields = $derived(new Set([...part.fields, ...predicates].map(({ name }) => name)));
const selected = $derived(
  predicates.length ? rows.filter((row) => matches(predicates, { ...row.context, ...row.coordinates })).length : 0,
);

onMount(() => void load());
onDestroy(() => controller.abort());

async function load(cursor: string | null = null, append = false) {
  loading = true;
  failure = "";
  if (!append) rows = [];
  try {
    const fetchPage = (offset: string | null) => source().positions(reference, part.target, offset, controller.signal);
    let page = await fetchPage(cursor);
    if (controller.signal.aborted) return;
    if (!cursor) {
      views = page.views ?? [];
      view = initialView(views, predicates)?.cursor ?? "";
      if (view && view !== views[0].cursor) page = await fetchPage(view);
    }
    if (controller.signal.aborted) return;
    rows.push(...page.rows);
    next = page.next;
    complete = page.complete;
  } catch (cause) {
    if (!controller.signal.aborted) failure = cause instanceof Error ? cause.message : "Positions are unavailable.";
  } finally {
    loading = false;
  }
}
</script>

<div class="space-y-2">
  {#if views.length > 1}
    <div class="flex items-center gap-2">
      <span class="text-label text-text-secondary">{options.label}</span>
      <Select
        class="min-w-0 grow"
        controlSize="sm"
        ariaLabel={options.label}
        disabled={loading}
        bind:value={view}
        items={options.items}
        onValueChange={(cursor) => void load(cursor)}
      />
    </div>
  {:else if views.length}
    <p class="text-meta text-text-muted">{options.label} &middot; {options.items[0].label}</p>
  {/if}
  {#if groups.length}
    <div class="max-h-60 space-y-3 overflow-y-auto overscroll-contain">
      {#each groups as group, groupIndex (groupIndex)}
        <fieldset class="min-w-0">
          {#if group.label}
            <legend class="mb-1.5 text-label font-medium text-text-secondary">{group.label}</legend>
          {/if}
          <div class="flex flex-wrap gap-1">
            {#each group.positions as position, rowIndex (rowIndex)}
              {const chosen = $derived(predicates.length > 0 && matches(predicates, position.values))}
              <button
                type="button"
                aria-label={position.label}
                aria-pressed={chosen}
                title={position.detail ? `${position.label}: ${position.detail}` : position.label}
                disabled={!Object.keys(position.values).every((key) => fields.has(key))}
                class={[
                  "min-h-7 min-w-7 max-w-full cursor-pointer rounded-control select-none border px-1.5 py-1 text-label tabular-nums wrap-anywhere transition-colors duration-(--motion-fast) disabled:pointer-events-none disabled:opacity-35",
                  chosen
                    ? "border-accent/45 bg-accent/15 text-text-primary"
                    : "border-border-subtle text-text-muted hover:border-border-strong hover:text-text-primary",
                ]}
                onclick={(event) =>
                  onselect(extend(event.shiftKey ? predicates : [], position.values, position.ordinal))}
              >
                {position.text}
              </button>
            {/each}
          </div>
        </fieldset>
      {/each}
    </div>
  {/if}
  {#if failure}
    <Notice>{failure}</Notice>
  {:else if loading && !rows.length}
    <p class="flex items-center gap-2 text-label text-text-muted"><Spinner size={12} />Loading positions</p>
  {:else}
    <p class="text-meta text-text-muted">
      {#if !rows.length}
        No positions are listed for this part. Use Edit by hand to enter them.
      {:else if selected}
        {next || !complete ? "At least" : ""}
        {selected} selected
      {:else}
        Click a position to select it
      {/if}
      {#if canExtend}
        &middot; shift-click selects a range{/if}
    </p>
  {/if}
  {#if failure || (next && rows.length)}
    <Button
      size="xs"
      {loading}
      onclick={() => (failure ? load() : load(next, true))}
    >
      {failure ? "Retry" : "Load more"}
    </Button>
  {/if}
</div>
