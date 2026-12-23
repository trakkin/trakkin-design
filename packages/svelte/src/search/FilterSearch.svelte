<script
  lang="ts"
  generics="F extends SearchField"
>
import ArrowLeft from "@lucide/svelte/icons/arrow-left";
import FunnelX from "@lucide/svelte/icons/funnel-x";
import ListFilterPlus from "@lucide/svelte/icons/list-filter-plus";
import RefreshCw from "@lucide/svelte/icons/refresh-cw";
import Search from "@lucide/svelte/icons/search";
import Tags from "@lucide/svelte/icons/tags";
import X from "@lucide/svelte/icons/x";
import { tick } from "svelte";
import IconButton from "../button/IconButton.svelte";
import Chip from "../chip/Chip.svelte";
import Select from "../select/Select.svelte";
import {
  previousStep,
  type FilterEditor,
  type FilterHint,
  type FilterStep,
  type SearchField,
  type SearchFilter,
} from "./editor";
import FilterOptions from "./FilterOptions.svelte";

type Props = {
  label: string;
  placeholder: string;
  submitLabel?: string;
  class?: string;
  text: string;
  maxlength?: number;
  fields?: F[];
  filters: SearchFilter<F>[] | null;
  match?: "all" | "any";
  editor: FilterEditor<F>;
  error?: string;
  onrequest?: () => void;
  oninput: (text: string) => void;
  onsubmit: () => void;
  onfilter: (filters: SearchFilter<F>[], match: "all" | "any") => void;
};

let {
  label,
  placeholder,
  submitLabel,
  class: className,
  text,
  maxlength,
  fields,
  filters,
  match,
  editor,
  error,
  onrequest,
  oninput,
  onsubmit,
  onfilter,
}: Props = $props();
const id = $props.id();
let row: HTMLDivElement;
let input: HTMLInputElement;
let open = $state(false);
let active = $state(-1);
let step = $state.raw<FilterStep<F>>();
let editing: SearchFilter<F> | undefined;
let replaceTitle = false;
let term = $state("");
let problem = $state("");
let filterError = $state("");
const applied = $derived(filters ?? []);
const disabled = $derived(!!fields && filters === null);
const value = $derived(step ? term : text);
const prompt = $derived(step ? editor.placeholder(step) : placeholder);
const inputMode = $derived(
  step?.kind === "value" && step.operator.arity !== "list" ? editor.inputMode?.(step.field) : undefined,
);
const help = $derived(step && (editor.helpText?.(step) ?? (step.kind === "value" ? step.operator.hint : undefined)));
const prefix = $derived.by(() => {
  if (!step) return "";
  if (step.kind === "fields") return step.group ? groupLabel(step.group) : "Filter by";
  if (step.kind === "operator") return step.field.label;
  return [step.field.label, step.operator.label, step.lower && step.lower + " and"].filter(Boolean).join(" ");
});
const choices = $derived(open && fields && !disabled ? editor.suggestions(fields, step, value) : []);
const visible = $derived(open && !disabled && (!!step || !text || choices.length > 0));
const selected = $derived(active < 0 && step && term && choices.length ? 0 : active);
const groupLabel = (group: F["group"]) => editor.groupLabel?.(group) ?? group;
const fieldId = (field: F) => editor.fieldId?.(field) ?? field.name;

$effect(() => {
  void applied;
  void step;
  void value;
  if (document.activeElement === input) revealInput();
});

function revealInput() {
  row.scrollLeft = row.scrollWidth;
}

function scrollFilters(event: WheelEvent) {
  if (event.ctrlKey || event.shiftKey || event.deltaX) return;
  const left = row.scrollLeft;
  row.scrollLeft += event.deltaY * (event.deltaMode === WheelEvent.DOM_DELTA_LINE ? row.clientHeight : 1);
  if (row.scrollLeft !== left) event.preventDefault();
}

function shortcut(event: KeyboardEvent) {
  if (
    event.key !== "/" ||
    event.isComposing ||
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey
  )
    return;
  if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
  if (
    event.target instanceof HTMLElement &&
    (event.target.isContentEditable || event.target.closest("input, textarea, select, [role=combobox], [role=textbox]"))
  )
    return;
  event.preventDefault();
  input.focus();
}

function move(next: FilterStep<F>, initial = "") {
  step = next;
  term = initial;
  problem = "";
  active = -1;
  open = true;
  input.focus();
  if (initial) void tick().then(() => input.select());
}

function close() {
  open = false;
  active = -1;
  step = undefined;
  editing = undefined;
  replaceTitle = false;
  problem = "";
}

function back() {
  const previous = step && previousStep(step, !!editing, editor.flat);
  if (previous) move(previous.step, previous.value);
  else close();
  input.focus();
}

function edit(condition: SearchFilter<F>) {
  close();
  editing = condition;
  const { field, operator } = condition;
  if (operator.arity === "none") return move({ kind: "operator", field });
  move({ kind: "value", field, operator }, editor.editInput(condition));
}

function commit(next: SearchFilter<F>[], mode = match ?? "all") {
  try {
    filterError = "";
    onfilter(next, mode);
  } catch (cause) {
    filterError = cause instanceof Error ? cause.message : "Cannot combine these filters.";
  }
}

function choose(hint: FilterHint<F>) {
  try {
    const next = hint.choose();
    if ("values" in next) {
      const updated = new Map(applied.map((item) => [fieldId(item.field), item]));
      updated.set(fieldId(next.field), next);
      if (replaceTitle) oninput("");
      commit([...updated.values()]);
      close();
      return;
    }
    if (!step) replaceTitle = !!text;
    move(next, next.kind === "value" && next.lower ? editing?.values[1] : undefined);
  } catch (cause) {
    problem = cause instanceof Error ? cause.message : "Invalid filter.";
  }
}

function change(next: string) {
  problem = "";
  active = -1;
  open = true;
  if (step) term = next;
  else if (!disabled && next.startsWith("/")) {
    input.value = next.slice(1);
    move({ kind: "fields" }, input.value);
  } else oninput(next);
}

function highlight(delta: number) {
  open = true;
  const length = choices.length;
  if (!length) return;
  active = selected < 0 && delta < 0 ? length - 1 : (selected + delta + length) % length;
}

function keys(event: KeyboardEvent) {
  if (event.isComposing) return;
  if (event.key === "Escape" && open) {
    event.preventDefault();
    close();
  } else if (event.key === "Backspace" && step && !term) {
    event.preventDefault();
    back();
  } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    highlight(event.key === "ArrowDown" ? 1 : -1);
  } else if (event.key === "Enter" || (event.key === "Tab" && !event.shiftKey && active >= 0)) {
    event.preventDefault();
    if (choices[selected]) choose(choices[selected]);
    else if (!step) {
      close();
      onsubmit();
    } else if (choices.length === 1) choose(choices[0]);
  }
}
</script>

<svelte:window onkeydown={shortcut} />

<div
  role="search"
  aria-label={`${label} search`}
  class={["relative min-w-0", className]}
>
  <div class="control-group">
    <div
      bind:this={row}
      onwheel={scrollFilters}
      class="flex min-h-(--control-height-md) min-w-0 flex-1 scroll-px-1.5 items-center gap-1.5 overflow-x-auto overscroll-x-contain rounded-control border border-border-subtle bg-white/3 px-1.5 py-0.5 text-label [scrollbar-width:none] hover:border-border-strong focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20"
    >
      <Search
        size={14}
        aria-hidden="true"
        class="ml-1 shrink-0 text-text-muted"
      />
      {#if match && applied.length > 1}
        <Select
          class="shrink-0"
          ariaLabel="Combine filters"
          controlSize="xs"
          value={match}
          items={[
            { label: "Match all", value: "all" },
            { label: "Match any", value: "any" },
          ]}
          onValueChange={(mode) => commit(applied, mode === "any" ? "any" : "all")}
        />
      {/if}
      {#each applied as condition (fieldId(condition.field))}
        {const name = $derived(editor.filterLabel(condition, fields ?? []))}
        {const Icon = $derived(editor.icon?.(condition.field.group) ?? Tags)}
        <Chip
          class="max-w-full gap-0! pr-0!"
          tone="accent"
          size="xs"
        >
          <button
            type="button"
            class="flex min-w-0 items-center gap-1.5 text-left hover:underline"
            title={name}
            aria-label={`Edit ${name}`}
            onclick={() => edit(condition)}
          >
            <Icon
              size={12}
              aria-hidden="true"
              class="shrink-0"
            />
            <span class="truncate">{name}</span>
          </button>
          <IconButton
            variant="ghost"
            size="xs"
            icon={X}
            label={`Remove ${name}`}
            onclick={() => commit(applied.filter((item) => item !== condition))}
          />
        </Chip>
      {/each}
      {#if filters === null}<span class="shrink-0 text-meta text-text-muted">
          {fields ? "Unavailable filter" : "Filters"}
        </span>{/if}
      <div
        class={[
          "flex min-h-[calc(var(--control-height-md)-6px)] min-w-0 max-w-full grow shrink-0 items-center gap-1.5",
          step ? "basis-64" : "basis-44",
        ]}
        onfocusout={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close();
        }}
      >
        {#if step}
          <IconButton
            size="xs"
            variant="ghost"
            icon={ArrowLeft}
            label="Back one hint"
            onclick={back}
          />
          <span
            class="max-w-[45%] truncate font-medium text-accent"
            title={prefix}
          >
            {prefix}
          </span>
        {/if}
        <input
          bind:this={input}
          class="min-w-0 flex-1 bg-transparent text-text-primary outline-none! placeholder:text-text-muted"
          aria-label={step ? `${prefix}: ${prompt}` : `Search ${label.toLowerCase()}`}
          role="combobox"
          aria-autocomplete="list"
          aria-keyshortcuts="/"
          aria-expanded={visible}
          aria-controls={visible ? id : undefined}
          aria-activedescendant={choices[selected] ? `${id}-${selected}` : undefined}
          aria-invalid={!!problem}
          aria-describedby={visible && (problem || error) ? `${id}-error` : visible && help ? `${id}-help` : undefined}
          {maxlength}
          autocomplete="off"
          spellcheck={false}
          enterkeyhint={step ? "done" : "search"}
          inputmode={inputMode}
          placeholder={prompt}
          {value}
          onfocus={() => {
            revealInput();
            onrequest?.();
            open = true;
          }}
          onclick={() => (open = true)}
          oninput={(event) => change(event.currentTarget.value)}
          onkeydown={keys}
        />
        {#if step || text}
          <IconButton
            size="xs"
            variant="ghost"
            label={step ? "Cancel filter" : `Clear ${label.toLowerCase()} search`}
            icon={X}
            onclick={() => {
              input.focus();
              if (step) close();
              else oninput("");
            }}
          />
        {/if}
        {#if !step}
          <IconButton
            size="xs"
            variant="ghost"
            icon={ListFilterPlus}
            label="Add filter"
            title="Add filter (/)"
            {disabled}
            onclick={() => {
              close();
              move({ kind: "fields" });
            }}
          />
          {#if filters === null || applied.length > 1}
            <IconButton
              label="Clear filters"
              size="xs"
              variant="ghost"
              icon={FunnelX}
              onclick={() => commit([])}
            />
          {/if}
        {/if}
      </div>
    </div>
    {#if submitLabel}
      <IconButton
        class="h-auto min-w-7.5 self-stretch"
        icon={Search}
        label={submitLabel}
        onclick={() => onsubmit()}
      />
    {/if}
  </div>
  {#if visible}
    <div class="menu-content @container absolute top-full left-0 mt-1.5 w-full max-w-lg">
      <div class="flex items-center gap-2 truncate px-2 py-1.5 text-meta text-text-muted">
        {#if !step}
          Filter by
          <span class="ml-auto">
            Type <kbd class="rounded-sm border border-border-subtle px-1 font-mono">/</kbd> to find a field
          </span>
        {:else if step.kind === "fields"}{step.group || editor.flat ? "Choose a field" : "Choose a group"}
        {:else if editor.flat}{step.field.label}{:else}{groupLabel(step.field.group)} &gt; {step.field.label}{/if}
      </div>
      <FilterOptions
        {id}
        {label}
        {choices}
        {selected}
        icon={editor.icon}
        onchoose={choose}
      />
      {#if problem || error}
        <p
          id={`${id}-error`}
          role="alert"
          class="flex items-center gap-2 px-2 py-2 text-meta text-danger"
        >
          {problem || error}
          {#if error && onrequest}
            <IconButton
              size="xs"
              class="ml-auto"
              label="Retry filter hints"
              icon={RefreshCw}
              onpointerdown={(event: PointerEvent) => event.preventDefault()}
              onclick={onrequest}
            />
          {/if}
        </p>
      {:else if help}
        <p
          id={`${id}-help`}
          class="px-2 py-2 text-meta text-text-muted"
        >
          {help}
        </p>
      {:else if !choices.length}
        <p
          role="status"
          class="px-2 py-2 text-meta text-text-muted"
        >
          {!fields
            ? "Loading filters\u2026"
            : value
              ? "No matching hints."
              : step?.kind === "value"
                ? "Enter a value to continue."
                : "No filters available."}
        </p>
      {/if}
    </div>
  {/if}
  {#if filterError}<p
      role="alert"
      class="mt-1 text-meta text-danger"
    >
      {filterError}
    </p>{/if}
</div>
