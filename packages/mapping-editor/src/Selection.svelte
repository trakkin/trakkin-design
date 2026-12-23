<script lang="ts">
import ChevronDown from "@lucide/svelte/icons/chevron-down";
import ChevronUp from "@lucide/svelte/icons/chevron-up";
import Plus from "@lucide/svelte/icons/plus";
import Replace from "@lucide/svelte/icons/replace";
import Search from "@lucide/svelte/icons/search";
import X from "@lucide/svelte/icons/x";
import { Button, Field, IconButton, MediaArtwork, Notice, Select, TextInput } from "@trakkin/svelte";
import { predicate, scope } from "./form";
import { orderedFields } from "./positions";
import Positions from "./Positions.svelte";
import type { MappingDiagnostic, MappingEntry, PredicateForm, SelectionForm } from "./types";

type Props = {
  selection: SelectionForm;
  entry?: MappingEntry;
  diagnostics: MappingDiagnostic[];
  onchoose: () => void;
  onremove?: () => void;
  onmoveup?: () => void;
  onmovedown?: () => void;
};

let { selection = $bindable(), entry, diagnostics, onchoose, onremove, onmoveup, onmovedown }: Props = $props();

const panel = $props.id();
let narrowing = $state(false);
let custom = $state(false);
let field = $state("");
const parts = $derived(entry?.parts ?? []);
const part = $derived(parts.find((item) => item.target === selection.target));
const summary = $derived(scope(selection));
const heading = $derived(entry?.title || selection.reference);
const naming = $derived(custom || (!!selection.target && !part));
const names = $derived([
  ...new Set([
    ...orderedFields(part?.fields ?? []).map(({ name }) => name),
    ...selection.predicates.map((item) => item.name),
  ]),
]);

function choosePart(value: string) {
  custom = value === "*custom";
  const target = value === "*whole" || custom ? "" : value;
  if (target === selection.target && !custom) return;
  selection.target = target;
  selection.predicates = [];
}

function setKind(name: string, kind: string) {
  const index = selection.predicates.findIndex((item) => item.name === name);
  const next = kind === "any" ? [] : [predicate(name, kind as PredicateForm["kind"])];
  if (index === -1) selection.predicates.push(...next);
  else selection.predicates.splice(index, 1, ...next);
}

function addField(event: SubmitEvent) {
  event.preventDefault();
  const name = field.trim();
  if (name && !names.includes(name)) setKind(name, "exact");
  field = "";
}

function slice(start: string, end: string) {
  selection.start = start;
  selection.end = end;
}
</script>

<div class="space-y-1.5">
  {#if !selection.reference}
    <div class="relative">
      <button
        type="button"
        class="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-panel border border-dashed border-border-strong px-10 py-5 text-label font-[520] text-text-secondary transition-colors duration-(--motion-fast) hover:border-accent/50 hover:text-text-primary"
        onclick={onchoose}
      >
        <Search
          size={14}
          aria-hidden="true"
        />Choose an entry
      </button>
      {#if onremove}
        <div class="absolute top-2 right-2.5">
          <IconButton
            size="xs"
            icon={X}
            label="Remove entry"
            onclick={onremove}
          />
        </div>
      {/if}
    </div>
  {:else}
    <div class="overflow-hidden rounded-panel border border-border-strong bg-surface-workspace/60">
      <div class="flex min-w-0">
        <div class="min-h-18 w-12 shrink-0 border-r border-border-subtle">
          <MediaArtwork
            class="size-full"
            frame="bleed"
            images={entry?.image ? [{ src: entry.image, fit: "cover" }] : []}
          />
        </div>
        <div class="min-w-0 grow p-2.5">
          <div class="flex min-w-0 items-center gap-2">
            {#if entry?.link}
              <a
                class="min-w-0 grow truncate font-medium hover:text-accent"
                href={entry.link}
                title={heading}
                target="_blank"
                rel="noopener noreferrer"
              >
                {heading}
              </a>
            {:else}
              <strong
                class="min-w-0 grow truncate font-medium"
                title={heading}
              >
                {heading}
              </strong>
            {/if}
            <div class="control-group -my-0.5 shrink-0">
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
          {#if entry?.detail}
            <p
              class="truncate text-meta text-text-muted"
              title={entry.detail}
            >
              {entry.detail}
            </p>
          {/if}
          {#if entry?.title}
            <code
              class="block truncate text-meta text-text-muted"
              title={selection.reference}
            >
              {selection.reference}
            </code>
          {/if}
        </div>
      </div>
      <button
        type="button"
        aria-expanded={narrowing}
        aria-controls={panel}
        title="Choose which part of this entry the mapping covers"
        class="flex w-full cursor-pointer items-center justify-between gap-2 border-t border-border-subtle px-2.5 py-1.5 text-left text-label transition-colors duration-(--motion-fast) hover:bg-white/3"
        onclick={() => (narrowing = !narrowing)}
      >
        <span class={["min-w-0 truncate", summary ? "font-mono text-meta text-text-primary" : "text-text-secondary"]}>
          {summary || "All of it"}
        </span>
        <ChevronDown
          size={14}
          aria-hidden="true"
          class={["shrink-0 text-text-muted transition-transform duration-(--motion-fast)", narrowing && "rotate-180"]}
        />
      </button>
      {#if narrowing}
        <div
          id={panel}
          class="space-y-3 border-t border-border-subtle p-2.5"
        >
          <Field label="Part">
            <Select
              ariaLabel="Part"
              value={naming ? "*custom" : selection.target || "*whole"}
              items={[
                { value: "*whole", label: "All of it" },
                ...parts.map(({ target, fields }) => ({
                  value: target,
                  label: target.charAt(0).toUpperCase() + target.slice(1),
                  description: fields.length ? "By " + fields.map((item) => item.name).join(", ") : undefined,
                })),
                { value: "*custom", label: "Other part", description: "Type the part and field names yourself" },
              ]}
              onValueChange={choosePart}
            />
          </Field>
          {#if part && !naming}
            {#key selection.target}
              <Positions
                reference={selection.reference}
                {part}
                predicates={selection.predicates}
                onselect={(predicates) => (selection.predicates = predicates)}
              />
            {/key}
          {/if}
          <details open={naming || !!(selection.start || selection.end || selection.weight)}>
            <summary class="cursor-pointer text-label text-text-muted pointer-coarse:py-2">Edit by hand</summary>
            <div class="mt-2 space-y-2">
              {#if naming}
                <div class="grid items-end gap-2 sm:grid-cols-2">
                  <Field label="Part name">
                    <TextInput
                      bind:value={selection.target}
                      class="font-mono"
                      spellcheck={false}
                    />
                  </Field>
                  <form
                    class="control-group"
                    onsubmit={addField}
                  >
                    <TextInput
                      bind:value={field}
                      class="min-w-0 grow font-mono"
                      aria-label="New field name"
                      placeholder="Field name"
                      spellcheck={false}
                    />
                    <IconButton
                      type="submit"
                      icon={Plus}
                      label="Add field"
                      disabled={!field.trim()}
                    />
                  </form>
                </div>
              {/if}
              {#if selection.target}
                {#each names as name (name)}
                  {const current = $derived(selection.predicates.find((item) => item.name === name))}
                  <div class="grid items-end gap-2 sm:grid-cols-[minmax(0,8rem)_minmax(0,9rem)_minmax(0,1fr)]">
                    <Field label={name}>
                      <Select
                        ariaLabel={name + " match"}
                        value={current?.kind ?? "any"}
                        items={[
                          { label: "Any", value: "any" },
                          { label: "Is", value: "exact" },
                          { label: "From \u2026 to", value: "range" },
                          { label: "One of", value: "set" },
                        ]}
                        onValueChange={(kind) => setKind(name, kind)}
                      />
                    </Field>
                    {#if current?.kind === "exact"}
                      <Field label="Value">
                        <TextInput bind:value={current.value} />
                      </Field>
                    {:else if current?.kind === "range"}
                      <div class="control-group">
                        <Field
                          label="From"
                          class="min-w-0 grow"
                        >
                          <TextInput bind:value={current.lower} />
                        </Field>
                        <Field
                          label="To"
                          class="min-w-0 grow"
                        >
                          <TextInput
                            bind:value={current.upper}
                            placeholder="Onwards"
                          />
                        </Field>
                      </div>
                    {:else if current?.kind === "set"}
                      <Field label="Values">
                        <TextInput
                          value={current.values.join(", ")}
                          placeholder="1, 2, 5"
                          oninput={(event) =>
                            (current.values = event.currentTarget.value
                              .split(",")
                              .map((item) => item.trim())
                              .filter(Boolean))}
                        />
                      </Field>
                    {/if}
                  </div>
                {/each}
              {/if}
              <div class="control-group flex-wrap">
                <Button
                  size="xs"
                  variant={!selection.start && !selection.end ? "secondary" : "ghost"}
                  onclick={() => slice("", "")}
                >
                  Whole
                </Button>
                <Button
                  size="xs"
                  variant={selection.start === "0" && selection.end === "1/2" ? "secondary" : "ghost"}
                  onclick={() => slice("0", "1/2")}
                >
                  First half
                </Button>
                <Button
                  size="xs"
                  variant={selection.start === "1/2" && selection.end === "1" ? "secondary" : "ghost"}
                  onclick={() => slice("1/2", "1")}
                >
                  Second half
                </Button>
              </div>
              <div class="grid grid-cols-3 gap-2">
                <Field label="Slice start">
                  <TextInput
                    placeholder="0"
                    maxlength={79}
                    bind:value={selection.start}
                  />
                </Field>
                <Field label="Slice end">
                  <TextInput
                    placeholder="1"
                    maxlength={79}
                    bind:value={selection.end}
                  />
                </Field>
                <Field label="Relative length">
                  <TextInput
                    placeholder="1"
                    inputmode="numeric"
                    maxlength={20}
                    bind:value={selection.weight}
                  />
                </Field>
              </div>
            </div>
          </details>
        </div>
      {/if}
    </div>
  {/if}
  {#each diagnostics as diagnostic, index (index)}
    <Notice tone={diagnostic.severity === "error" ? "danger" : "warning"}>{diagnostic.message}</Notice>
  {/each}
</div>
