<script
  lang="ts"
  generics="F extends SearchField"
>
import ChevronRight from "@lucide/svelte/icons/chevron-right";
import Tags from "@lucide/svelte/icons/tags";
import type { FilterEditor, FilterHint, SearchField } from "./editor";

type Props = {
  id: string;
  label: string;
  choices: FilterHint<F>[];
  selected: number;
  icon: FilterEditor<F>["icon"];
  onchoose: (hint: FilterHint<F>) => void;
};
let { id, label, choices, selected, icon, onchoose }: Props = $props();

let list: HTMLDivElement;

$effect(() => {
  if (selected < 0) list.scrollTop = 0;
  else list.children[selected]?.scrollIntoView({ block: "nearest" });
});
</script>

<div
  bind:this={list}
  {id}
  role="listbox"
  aria-label={`${label} hints`}
  class="max-h-[min(16rem,36dvh)] overflow-y-auto overscroll-contain"
>
  {#each choices as hint, index}
    <button
      id={`${id}-${index}`}
      type="button"
      role="option"
      aria-label={hint.label}
      aria-selected={index === selected}
      tabindex={-1}
      class="menu-item min-h-(--control-height-md) w-full text-left hover:bg-surface-selected"
      data-highlighted={selected === index ? "" : undefined}
      onmousedown={(event) => event.preventDefault()}
      onclick={() => onchoose(hint)}
    >
      {#if hint.group}
        {const Icon = $derived(icon?.(hint.group) ?? Tags)}
        <Icon
          size={14}
          aria-hidden="true"
          class="shrink-0 text-text-muted"
        />
      {/if}
      <span class="min-w-0 truncate">{hint.label}</span>
      {#if hint.count}
        <span class="ml-auto hidden max-w-1/2 truncate text-meta text-text-muted @sm:block">{hint.detail}</span>
        <span
          class="ml-auto min-w-5 rounded-sm bg-white/5 px-1 text-center text-meta text-text-muted tabular-nums @sm:ml-0"
        >
          {hint.count}
        </span>
      {:else if hint.detail}
        <span class="ml-auto max-w-1/2 truncate text-meta text-text-muted">{hint.detail}</span>
      {/if}
      {#if hint.group}
        <ChevronRight
          size={13}
          class="shrink-0 text-text-muted"
          aria-hidden="true"
        />
      {/if}
    </button>
  {/each}
</div>
