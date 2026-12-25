<script lang="ts">
import { Dialog, LoadingState, Notice, SectionHeading, Select, TextInput } from "@trakkin/svelte";
import { useEditorSource } from "./context";
import EntrySummary from "./EntrySummary.svelte";
import { pastedReference, splitReference, unlisted } from "./reference";
import type { MappingEntry } from "./types";

type Props = { recent: MappingEntry[]; onpick: (entry: MappingEntry) => void; onclose: () => void };

let { recent, onpick, onclose }: Props = $props();

const source = useEditorSource();
const id = $props.id();
let query = $state(source().query ?? "");
let picked = $state<string>();
let entries = $state<MappingEntry[]>([]);
let loading = $state(false);
let failure = $state("");
let input = $state<HTMLInputElement>();
let active = $state(0);
let chosen = $state<Record<string, string>>({});
const sources = $derived(source().sources);
const origins = $derived([...(sources?.all ? [{ value: "", label: sources.all }] : []), ...(sources?.items ?? [])]);
const origin = $derived(picked ?? origins[0]?.value);
const pasted = $derived(pastedReference(query));
const term = $derived(pasted ?? query.trim());
const choices = $derived.by(() => {
  if (!term) return recent;
  return pasted && !entries.some((item) => item.reference === pasted) ? [...entries, unlisted(pasted)] : entries;
});

$effect(() => {
  const controller = new AbortController();
  const from = pasted ? undefined : origin || undefined;
  active = 0;
  chosen = {};
  entries = [];
  failure = "";
  loading = !!term;
  if (!term) return;
  const timer = setTimeout(async () => {
    try {
      const results = await source().search(term, controller.signal, from);
      if (!controller.signal.aborted) entries = results;
    } catch (cause) {
      if (!controller.signal.aborted) failure = cause instanceof Error ? cause.message : "Search failed.";
    } finally {
      if (!controller.signal.aborted) loading = false;
    }
  }, 180);
  return () => {
    clearTimeout(timer);
    controller.abort();
  };
});

function pick(entry: MappingEntry) {
  const identifier = entry.identifiers?.find((item) => item.reference === chosen[entry.reference]);
  onpick(identifier ? { ...entry, reference: identifier.reference, parts: identifier.parts } : entry);
}

function identifiers(entry: MappingEntry) {
  const all = entry.identifiers ?? [];
  const namespace = (reference: string) => splitReference(reference).namespace;
  return all.map(({ reference }) => {
    const shared = all.filter((other) => namespace(other.reference) === namespace(reference)).length > 1;
    return { value: reference, label: "via " + (shared ? reference : namespace(reference)) };
  });
}

function keys(event: KeyboardEvent) {
  if (!choices.length || event.isComposing) return;
  if (event.key === "Enter") {
    event.preventDefault();
    const choice = choices[active];
    if (choice) pick(choice);
  } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    active = (active + (event.key === "ArrowUp" ? -1 : 1) + choices.length) % choices.length;
    document.getElementById(id + "-" + active)?.scrollIntoView({ block: "nearest" });
  }
}
</script>

<Dialog.Root
  open
  onOpenChange={(open) => {
    if (!open) onclose();
  }}
>
  <Dialog.Content
    aria-describedby={undefined}
    onOpenAutoFocus={(event) => {
      event.preventDefault();
      input?.focus();
      input?.select();
    }}
  >
    <Dialog.Header
      title="Choose an entry"
      closeLabel="Close picker"
      {onclose}
    />
    <Dialog.Body class="space-y-(--section-gap)">
      <div class="control-group">
        {#if sources && sources.items.length > 1}
          <Select
            class="w-32 shrink-0 sm:w-40"
            ariaLabel={sources.label}
            bind:value={() => origin, (value) => (picked = value)}
            items={origins}
          />
        {/if}
        <TextInput
          bind:ref={input}
          bind:value={query}
          type="search"
          aria-label="Search catalog"
          placeholder="Search or paste a reference"
          onkeydown={keys}
          role="combobox"
          aria-controls={id}
          aria-expanded={!!choices.length}
          aria-activedescendant={choices.length ? id + "-" + active : undefined}
        />
      </div>
      {#if pasted && query.trimEnd() !== query && !query.trimStart().startsWith('"')}
        <p class="text-label text-text-muted">Use double quotes to keep spaces at the end of a reference.</p>
      {/if}
      {#if failure}
        <Notice>{failure}</Notice>
      {:else if loading}
        <LoadingState
          inline
          label="Searching"
        />
      {:else if term && !choices.length}
        <p class="text-label text-text-muted">No entries found.</p>
      {/if}
      {#if !term && recent.length}
        <SectionHeading level={3}>Recent entries</SectionHeading>
      {/if}
      <div
        role="listbox"
        aria-label={term ? "Catalog matches" : "Recent entries"}
        {id}
      >
        {#each choices as entry, index (entry.reference)}
          {const via = $derived(identifiers(entry))}
          <div
            role="none"
            class="flex items-center gap-1"
          >
            <button
              id={id + "-" + index}
              type="button"
              tabindex="-1"
              role="option"
              aria-selected={index === active}
              class="interactive-row flex h-18 min-w-0 flex-1 items-center rounded-control px-2 text-left aria-selected:bg-surface-selected"
              onclick={() => pick(entry)}
            >
              <EntrySummary entry={{ ...entry, reference: chosen[entry.reference] ?? entry.reference }} />
            </button>
            {#if via.length > 1}
              <Select
                ariaLabel="Identifier to map"
                controlSize="xs"
                class="max-w-40 shrink-0"
                value={chosen[entry.reference] ?? entry.reference}
                items={via}
                onValueChange={(value) => (chosen[entry.reference] = value)}
              />
            {/if}
          </div>
        {/each}
      </div>
    </Dialog.Body>
  </Dialog.Content>
</Dialog.Root>
