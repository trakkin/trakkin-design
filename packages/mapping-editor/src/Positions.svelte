<script lang="ts">
import ChevronDown from "@lucide/svelte/icons/chevron-down";
import { Button, Checkbox, Notice, SectionHeading, Spinner, Tabs } from "@trakkin/svelte";
import { countLabel, joined, sentenceLabel } from "@trakkin/svelte/format";
import { tick } from "svelte";
import { lineUp, type Alignment } from "./alignment";
import type { Block, Cell, Section } from "./blocks";
import { every, isSet, scope } from "./form";
import { choose, isChosen, type Position } from "./positions";
import { entryItself } from "./reference";
import type { PredicateForm } from "./types";

export type Layout = "grid" | "list";

type Props = {
  left: Block[];
  right: Block[];
  alignment?: Alignment;
  layout: Layout;
  onchoose: (block: Block, pieces: PredicateForm[][]) => void;
  onretry: () => void;
};

type Item = { id: string; block: Block; section?: Section; index?: number; heading?: boolean };

let { left, right, alignment, layout = $bindable(), onchoose, onretry }: Props = $props();

let opened = $state<Record<string, boolean>>({});
let pointed = $state("");
let anchor: { section: string; index: number } | undefined;
let drag: { section: string; from: number; on: boolean; pieces: PredicateForm[][]; held: boolean; moved: boolean };
const sides = $derived([
  { name: "Left side", id: "left", blocks: left },
  { name: "Right side", id: "right", blocks: right },
]);
const blocks = $derived([...left, ...right]);
const cells = $derived(
  new Map(
    blocks.flatMap(({ sections }) => sections.flatMap((section) => section.cells.map((cell) => [cell.id, cell]))),
  ),
);
const lit = $derived(new Set(alignment?.pairs.filter((pair) => pair.includes(pointed)).flat()).add(pointed));
const pairs = $derived(alignment?.pairs.filter((pair) => pair.every(Boolean)).length ?? 0);
const loading = $derived(blocks.some(({ listing }) => listing?.page.loading));
const rows = $derived.by(() => {
  const lined = lineUp(items(left), items(right), alignment?.pairs ?? []);
  return [0, 1].flatMap((side) =>
    lined.flatMap((row, index) => (row[side] ? [{ item: row[side], area: `${index + 1} / ${side + 1}` }] : [])),
  );
});

$effect(() => {
  for (const { listing, beyond } of blocks) if (beyond.length) void listing?.more();
});

function reveal(list: HTMLElement) {
  let done = false;
  $effect(() => {
    if (loading || done) return;
    done = true;
    void tick().then(() => {
      const first = list.querySelector<HTMLElement>("[aria-pressed=true]");
      if (first && first.offsetTop > list.clientHeight) list.scrollTop = first.offsetTop - list.clientHeight / 2;
    });
  });
}

function name({ form }: Block, { group }: Section) {
  return JSON.stringify([form.reference, form.target, group.key]);
}

function isOpen(block: Block, section: Section) {
  const only = block.sections.length === 1 && !block.listing?.pending;
  return opened[name(block, section)] ?? (section.chosen > 0 || only);
}

function flip(block: Block, section: Section) {
  const open = !isOpen(block, section);
  opened[name(block, section)] = open;
  if (open) void block.listing?.whole(section.group.key);
}

function label({ name, form }: Block, { group }: Section) {
  return group.label || name || every(form.target);
}

function isTitled({ name, part, sections }: Block) {
  return !!name && !!part && (sections.length !== 1 || !!sections[0].group.label);
}

function items(blocks: Block[]) {
  return blocks.flatMap((block): Item[] => [
    ...(isTitled(block) ? [{ id: `${block.id}-heading`, block, heading: true }] : []),
    ...block.sections.flatMap((section) => [
      { id: section.id, block, section },
      ...(isOpen(block, section) ? section.cells.map(({ id }, index) => ({ id, block, section, index })) : []),
    ]),
    ...(block.listing?.pending || notes(block).length ? [{ id: block.id, block }] : []),
  ]);
}

function notes(block: Block) {
  const { name, form, part, listing, beyond } = block;
  if (!form.reference) return ["No entry chosen."];
  if (!listing || !part) return [joined(name, sentenceLabel(form.target) || entryItself)];
  if (listing.pending) return [];
  const extra = beyond.map((piece) => `${scope(piece, part.fields)} goes beyond this list.`);
  if (!listing.page.groups.length) return ["No positions are listed. Use Edit by hand to enter them.", ...extra];
  return listing.page.complete ? extra : [...extra, "This list may be incomplete."];
}

function isDisabled({ part }: Block, { values }: Position) {
  const names = Object.keys(values);
  return !names.length || !names.every((name) => part?.fields.some((field) => field.name === name));
}

async function mark(block: Block, section: Section, range: [number, number], on: boolean, pieces = block.form.pieces) {
  const [first, last] = range.toSorted((a, b) => a - b);
  const { listing } = block;
  const group = await listing?.whole(section.group.key);
  if (!listing || !group) return;
  opened[name(block, section)] = true;
  const positions = group.positions.filter((position, index) =>
    index >= first && index <= last ? on && !isDisabled(block, position) : isChosen(pieces, position),
  );
  onchoose(block, choose(block.form.pieces, listing.page.groups, group.key, positions));
}

function handlers(block: Block, section: Section, index: number) {
  const { id, position, chosen } = section.cells[index];
  return {
    type: "button",
    "aria-pressed": chosen,
    "aria-label": joined(position.label, position.detail, position.note),
    disabled: isDisabled(block, position),
    onfocus: () => (pointed = id),
    onclick: (event: MouseEvent) => {
      if (event.detail && drag?.moved) return;
      const from = event.shiftKey && anchor?.section === section.id ? anchor.index : undefined;
      if (from === undefined) anchor = { section: section.id, index };
      void mark(block, section, [from ?? index, index], from === undefined ? !chosen : section.cells[from].chosen);
    },
    onpointerdown: ({ button, pointerType }: PointerEvent) => {
      const held = pointerType !== "touch" && !button;
      drag = { section: section.id, from: index, on: !chosen, pieces: block.form.pieces, held, moved: false };
    },
    onpointerenter: () => {
      pointed = id;
      if (!drag?.held || drag.section !== section.id || (index === drag.from && !drag.moved)) return;
      drag.moved = true;
      void mark(block, section, [drag.from, index], drag.on, drag.pieces);
    },
  } as const;
}

function tile({ id, chosen }: Cell) {
  const [shown, alone] = [lit.has(id), alignment?.unmatched.has(id)];
  return [
    "inline-flex max-w-full min-w-8 items-center justify-center rounded-control border px-1.5 text-label tabular-nums transition-colors duration-(--motion-fast)",
    !chosen && "border-border-subtle text-text-muted group-hover:border-border-strong group-hover:text-text-primary",
    chosen && !alone && (shown ? "border-accent bg-accent text-accent-contrast" : "border-accent/45 bg-accent/15"),
    chosen && alone && (shown ? "border-warning bg-warning text-accent-contrast" : "border-warning/50 bg-warning/15"),
    chosen && !shown && "text-text-primary",
  ];
}

function more(block: Block) {
  return (node: HTMLElement) => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void block.listing?.more();
    });
    observer.observe(node);
    return () => observer.disconnect();
  };
}
</script>

<svelte:window
  onpointerup={() => {
    if (drag) drag.held = false;
  }}
/>

<section
  class="space-y-2"
  aria-label="Positions"
>
  <div class="control-group min-h-(--control-height-md)">
    <SectionHeading class="grow">Positions</SectionHeading>
    <Tabs.Root
      variant="segmented"
      bind:value={layout}
    >
      <Tabs.List aria-label="Position layout">
        <Tabs.Trigger value="grid">Grid</Tabs.Trigger>
        <Tabs.Trigger value="list">List</Tabs.Trigger>
      </Tabs.List>
    </Tabs.Root>
  </div>
  <div
    role="presentation"
    class="overflow-hidden rounded-panel border border-border-strong bg-surface-workspace/60"
    onpointerleave={({ pointerType }) => {
      if (pointerType !== "touch") pointed = "";
    }}
  >
    <div
      class="relative max-h-100 overflow-y-auto overscroll-contain"
      {@attach reveal}
    >
      {#if layout === "grid"}
        <div class="grid @xl:grid-cols-2">
          {#each sides as side (side.id)}
            <div
              class="min-w-0 border-border-subtle not-first:border-t @xl:not-first:border-t-0 @xl:not-first:border-l"
              role="group"
              aria-label={`${side.name} positions`}
            >
              <p class="px-2.5 pt-2 pb-1 text-meta text-text-muted @xl:hidden">{side.name}</p>
              {#each side.blocks as block (block.id)}
                <div class="border-border-subtle not-first:border-t">
                  {#if isTitled(block)}{@render heading(block)}{/if}
                  {#each block.sections as section (section.id)}
                    <div
                      class="border-border-subtle not-first:border-t"
                      role="group"
                      aria-label={label(block, section)}
                    >
                      {@render head(block, section)}
                      {#if isOpen(block, section)}
                        <div class="flex flex-wrap gap-1 px-2.5 pt-0.5 pb-2.5">
                          {#each section.cells as cell, index (cell.id)}
                            <button
                              {...handlers(block, section, index)}
                              class={[
                                "group h-7 cursor-pointer select-none disabled:pointer-events-none disabled:opacity-35 pointer-coarse:h-9 pointer-coarse:min-w-9",
                                tile(cell),
                              ]}
                            >
                              <span class="truncate">{cell.position.text}</span>
                            </button>
                          {/each}
                        </div>
                      {/if}
                    </div>
                  {/each}
                  {@render about(block)}
                </div>
              {/each}
            </div>
          {/each}
        </div>
      {:else}
        <div
          class="relative grid auto-rows-[minmax(2rem,auto)] grid-cols-2 before:absolute before:inset-y-0 before:left-1/2 before:border-l before:border-border-subtle"
        >
          {#each rows as { item: { id, block, section, index, heading: titled }, area } (id)}
            <div
              class="min-w-0 border-b border-border-subtle"
              style:grid-area={area}
            >
              {#if titled}
                {@render heading(block)}
              {:else if !section}
                {@render about(block)}
              {:else if index === undefined}
                {@render head(block, section)}
              {:else}
                {const cell = $derived(section.cells[index])}
                <button
                  {...handlers(block, section, index)}
                  title={cell.position.detail}
                  class={[
                    "group flex h-8 w-full cursor-pointer items-center gap-2.5 px-2.5 text-left text-label -outline-offset-2 select-none disabled:pointer-events-none disabled:opacity-35 pointer-coarse:h-10",
                    lit.has(id) && "bg-white/4",
                    cell.chosen ? "text-text-primary" : "text-text-muted",
                  ]}
                >
                  <span class={["h-6 shrink-0", tile(cell)]}>
                    <span class="truncate">{cell.position.text}</span>
                  </span>
                  <span class="min-w-0 truncate">{cell.position.detail || cell.position.note}</span>
                  {#if cell.position.detail && cell.position.note}
                    <span class="ml-auto shrink-0 text-meta text-text-muted tabular-nums @max-xl:hidden">
                      {cell.position.note}
                    </span>
                  {/if}
                </button>
              {/if}
            </div>
          {/each}
        </div>
      {/if}
    </div>
    <div class="flex h-8 items-center border-t border-border-subtle bg-white/2 text-meta text-text-secondary">
      {#if layout === "grid" && cells.has(pointed)}
        {#each sides as side (side.id)}{@render caption(side.id)}{/each}
      {:else}
        <p class="flex gap-2 px-2.5">
          {#if alignment}
            <span>{countLabel(pairs, "pair")}</span>
            {#if alignment.unmatched.size}
              <span class="text-warning">{alignment.unmatched.size} without a match</span>
            {/if}
          {:else if !blocks.every(({ form }) => isSet(form))}
            <span class="text-text-muted">Choose what matches on each side.</span>
          {/if}
        </p>
      {/if}
    </div>
  </div>
</section>

{#snippet heading(block: Block)}
  <p class="truncate px-2.5 pt-2 pb-1 text-meta text-text-muted">{block.name}</p>
{/snippet}

{#snippet head(block: Block, section: Section)}
  {const open = $derived(isOpen(block, section))}
  {const size = $derived(section.cells.length)}
  <div
    role="presentation"
    class="flex h-8 items-center gap-2.5 pl-2.5 pointer-coarse:h-10"
    onpointerenter={() => (pointed = "")}
  >
    <Checkbox
      aria-label={label(block, section)}
      bind:checked={
        () => section.chosen === size, (checked) => void mark(block, section, [0, Infinity], checked === true)
      }
      indeterminate={section.chosen > 0 && section.chosen < size}
    />
    <button
      type="button"
      aria-expanded={open}
      class={[
        "flex h-full min-w-0 grow cursor-pointer items-center gap-2 pr-2.5 text-left text-label font-medium -outline-offset-2 hover:text-text-primary",
        section.chosen ? "text-text-primary" : "text-text-secondary",
      ]}
      onclick={() => flip(block, section)}
    >
      <span class="min-w-0 grow truncate">{label(block, section)}</span>
      {#if !block.listing?.pending || section !== block.sections.at(-1)}
        <span class="shrink-0 text-meta font-normal text-text-muted tabular-nums">
          {section.chosen > 0 && section.chosen < size ? `${section.chosen} of ${size}` : size}
        </span>
      {/if}
      <ChevronDown
        size={14}
        aria-hidden="true"
        class={["shrink-0 text-text-muted transition-transform duration-(--motion-fast)", open && "rotate-180"]}
      />
    </button>
  </div>
{/snippet}

{#snippet about(block: Block)}
  {#each notes(block) as note, index (index)}
    <p class="px-2.5 py-2 text-meta text-text-muted">{note}</p>
  {/each}
  {#if block.listing?.page.error}
    <Notice class="m-2.5">
      {block.listing.page.error}
      {#snippet actions()}
        <Button
          size="sm"
          onclick={onretry}
        >
          Retry
        </Button>
      {/snippet}
    </Notice>
  {:else if block.listing?.pending}
    {#key block.listing.page.nextCursor}
      <p
        class="flex h-8 items-center gap-2 px-2.5 text-meta text-text-muted"
        {@attach more(block)}
      >
        <Spinner size={12} />Loading positions&hellip;
      </p>
    {/key}
  {/if}
{/snippet}

{#snippet caption(side: string)}
  {const id = $derived([...lit].find((item) => item?.startsWith(side)) ?? "")}
  {const position = $derived(cells.get(id)?.position)}
  <p class="flex w-1/2 min-w-0 items-center gap-2 border-border-subtle px-2.5 not-first:border-l">
    {#if position}
      <span class="max-w-1/2 shrink-0 truncate text-text-muted tabular-nums">{position.text}</span>
      <span class="min-w-0 truncate text-text-primary">{position.detail || position.note}</span>
      {#if position.detail && position.note}
        <span class="ml-auto shrink-0 text-text-muted tabular-nums @max-xl:hidden">{position.note}</span>
      {/if}
    {:else if id}
      {entryItself}
    {:else if alignment?.unmatched.has(pointed)}
      <span class="text-warning">No match</span>
    {/if}
  </p>
{/snippet}
