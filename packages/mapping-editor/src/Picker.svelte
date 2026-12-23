<script lang="ts">
import { Dialog, LoadingState, MediaArtwork, Notice, Select, TextInput } from "@trakkin/svelte";
import { useEditorSource } from "./context";
import { pastedReference } from "./reference";
import type { MappingEntry } from "./types";

type Props = { onpick: (entry: MappingEntry) => void; onclose: () => void };

let { onpick, onclose }: Props = $props();

const source = useEditorSource();
const id = $props.id();
let query = $state("");
let entries = $state<MappingEntry[]>([]);
let loading = $state(false);
let failure = $state("");
let input = $state<HTMLInputElement>();
let active = $state(0);
let chosen = $state<Record<string, string>>({});
const pasted = $derived(pastedReference(query));
const term = $derived(pasted ?? query.trim());
const choices = $derived(
  pasted && !entries.some((item) => item.reference === pasted)
    ? [...entries, { reference: pasted, title: "", detail: "", image: null, link: null, parts: [] }]
    : entries,
);

$effect(() => {
  const controller = new AbortController();
  active = 0;
  chosen = {};
  entries = [];
  failure = "";
  loading = !!term;
  if (!term) return;
  const timer = setTimeout(async () => {
    try {
      const results = await source().search(term, controller.signal);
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
  const namespace = (reference: string) => reference.split("://")[0] ?? reference;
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
    }}
  >
    <Dialog.Header
      title="Choose an entry"
      closeLabel="Close picker"
      {onclose}
    />
    <Dialog.Body class="space-y-(--section-gap)">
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
      <div
        role="listbox"
        aria-label="Catalog matches"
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
              class="interactive-row flex min-w-0 flex-1 items-center gap-2 rounded-control px-2 py-1.5 text-left aria-selected:bg-surface-selected"
              onclick={() => pick(entry)}
            >
              {#if entry.image}
                <MediaArtwork
                  frame="thumbnail"
                  class="w-(--thumbnail-width) shrink-0"
                  images={[{ src: entry.image, fit: "cover" }]}
                />
              {/if}
              <span class="min-w-0 wrap-anywhere">
                <strong>{entry.title || (entry.detail ? "Untitled" : "Use reference")}</strong><span
                  class="block text-meta text-text-muted"
                >
                  {entry.detail}
                </span><code class="text-meta">{chosen[entry.reference] ?? entry.reference}</code>
              </span>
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
