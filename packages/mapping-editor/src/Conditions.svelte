<script lang="ts">
import Plus from "@lucide/svelte/icons/plus";
import { IconButton, Select, TextInput } from "@trakkin/svelte";
import { sentenceLabel } from "@trakkin/svelte/format";
import { portion, portions, predicate, type EntryForm } from "./form";
import { orderedFields } from "./positions";
import type { MappingField, PredicateForm } from "./types";

type Props = { form: EntryForm; fields: MappingField[]; naming: boolean };

let { form = $bindable(), fields, naming }: Props = $props();

const row = "grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-2 text-label text-text-secondary";
let field = $state("");
let slicing = $state(false);
const names = $derived([...new Set([...orderedFields(fields), ...form.pieces.flat()].map(({ name }) => name))]);
const slice = $derived(slicing ? undefined : portion(form));

function setKind(piece: PredicateForm[], name: string, kind: string) {
  const index = piece.findIndex((item) => item.name === name);
  const next = kind === "any" ? [] : [predicate(name, kind as PredicateForm["kind"])];
  if (index === -1) piece.push(...next);
  else piece.splice(index, 1, ...next);
}

function addField(event: SubmitEvent) {
  event.preventDefault();
  const name = field.trim();
  if (name && !names.includes(name)) setKind(form.pieces[0], name, "exact");
  field = "";
}

function setPortion(value: string) {
  const next = portions.find((item) => item.value === value);
  slicing = !next;
  if (next) [form.start, form.end] = [next.start, next.end];
}
</script>

<div class="space-y-2">
  {#if naming}
    <label class={row}>
      Part name
      <TextInput
        bind:value={form.target}
        class="font-mono"
        spellcheck={false}
      />
    </label>
  {/if}
  {#if form.target}
    {#each form.pieces as piece, index (index)}
      <div class="space-y-2 border-border-subtle not-first:border-t not-first:pt-2">
        {#each names as name (name)}
          {const current = $derived(piece.find((item) => item.name === name))}
          <div class={row}>
            <span class="truncate">{sentenceLabel(name)}</span>
            <div class="control-group">
              <Select
                class={current ? "w-24 shrink-0" : "grow"}
                ariaLabel={`${sentenceLabel(name)} match`}
                value={current?.kind ?? "any"}
                items={[
                  { label: "Any", value: "any" },
                  { label: "Is", value: "exact" },
                  { label: "From", value: "range" },
                  { label: "One of", value: "set" },
                ]}
                onValueChange={(kind) => setKind(piece, name, kind)}
              />
              {#if current?.kind === "exact"}
                <TextInput
                  aria-label={sentenceLabel(name)}
                  bind:value={current.value}
                />
              {:else if current?.kind === "range"}
                <TextInput
                  aria-label={`First ${name}`}
                  bind:value={current.lower}
                />
                <span class="shrink-0">to</span>
                <TextInput
                  aria-label={`Last ${name}`}
                  placeholder="Onwards"
                  bind:value={current.upper}
                />
              {:else if current?.kind === "set"}
                <TextInput
                  aria-label={sentenceLabel(name)}
                  placeholder="1, 2, 5"
                  value={current.values.join(", ")}
                  oninput={(event) =>
                    (current.values = event.currentTarget.value
                      .split(",")
                      .map((item) => item.trim())
                      .filter(Boolean))}
                />
              {/if}
            </div>
          </div>
        {/each}
      </div>
    {/each}
    {#if naming}
      <form
        class={row}
        onsubmit={addField}
      >
        <span>Another field</span>
        <div class="control-group">
          <TextInput
            bind:value={field}
            class="font-mono"
            aria-label="Field name"
            placeholder="Field name"
            spellcheck={false}
          />
          <IconButton
            type="submit"
            icon={Plus}
            label="Add field"
            disabled={!field.trim()}
          />
        </div>
      </form>
    {/if}
  {/if}
  <div class={row}>
    <span>Portion</span>
    <div class="control-group">
      <Select
        class={slice ? "grow" : "w-24 shrink-0"}
        ariaLabel="Portion"
        value={slice?.value ?? "other"}
        items={[...portions, { value: "other", label: "Other" }]}
        onValueChange={setPortion}
      />
      {#if !slice}
        <TextInput
          aria-label="Start of the portion"
          placeholder="0"
          maxlength={79}
          bind:value={form.start}
        />
        <span class="shrink-0">to</span>
        <TextInput
          aria-label="End of the portion"
          placeholder="1"
          maxlength={79}
          bind:value={form.end}
        />
      {/if}
    </div>
  </div>
  <label class={row}>
    Relative length
    <TextInput
      placeholder="1"
      inputmode="numeric"
      maxlength={20}
      bind:value={form.weight}
    />
  </label>
</div>
