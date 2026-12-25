<script
  lang="ts"
  module
>
export type Crumb = { label: string; href?: string; onclick?: () => void };
</script>

<script lang="ts">
import ArrowLeft from "@lucide/svelte/icons/arrow-left";
import ChevronRight from "@lucide/svelte/icons/chevron-right";
import Ellipsis from "@lucide/svelte/icons/ellipsis";
import IconButton from "./button/IconButton.svelte";
import * as DropdownMenu from "./dropdown-menu";

type Props = { label: string; crumbs: Crumb[]; class?: string };

let { label, crumbs, class: className }: Props = $props();

const parents = $derived(crumbs.slice(0, -1));
const current = $derived(crumbs.at(-1));
const parent = $derived(parents.at(-1));
const inline = $derived(parents.length <= 3);
</script>

{#snippet separator()}
  <ChevronRight
    size={12}
    class="shrink-0 text-text-disabled"
    aria-hidden="true"
  />
{/snippet}

<div class={["@container flex-1", className]}>
  <nav
    aria-label={label}
    class="control-group min-w-0"
  >
    {#if parent}
      <IconButton
        size="sm"
        label="Back one level"
        icon={ArrowLeft}
        href={parent.href}
        onclick={parent.onclick}
      />
      <div class={inline ? "@lg:hidden" : undefined}>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger>
            {#snippet child({ props })}
              <IconButton
                {...props}
                size="sm"
                icon={Ellipsis}
                label="Parent locations"
                variant="ghost"
              />
            {/snippet}
          </DropdownMenu.Trigger>
          <DropdownMenu.Content
            align="start"
            class="max-w-72"
          >
            {#each parents as crumb}
              <DropdownMenu.Item onSelect={crumb.onclick}>
                {#snippet child({ props })}
                  <svelte:element
                    this={crumb.href ? "a" : "div"}
                    {...props}
                    href={crumb.href}
                  >
                    <span
                      class="truncate"
                      title={crumb.label}
                    >
                      {crumb.label}
                    </span>
                  </svelte:element>
                {/snippet}
              </DropdownMenu.Item>
            {/each}
          </DropdownMenu.Content>
        </DropdownMenu.Root>
      </div>
      {#if inline}
        <div class="hidden max-w-4/5 min-w-0 items-center gap-1 @lg:flex">
          {#each parents as crumb, index}
            {#if index}{@render separator()}{/if}
            {const attributes = $derived({
              class:
                "min-w-0 cursor-pointer truncate rounded-control px-1.5 py-1 text-label text-text-muted hover:bg-white/4 hover:text-text-primary",
              title: crumb.label,
            })}
            {#if crumb.href}
              <a
                {...attributes}
                href={crumb.href}
              >
                {crumb.label}
              </a>
            {:else}
              <button
                {...attributes}
                type="button"
                onclick={crumb.onclick}
              >
                {crumb.label}
              </button>
            {/if}
          {/each}
        </div>
      {/if}
      {@render separator()}
    {/if}
    {#if current}
      <span
        aria-current="page"
        tabindex="-1"
        class="min-w-0 truncate rounded-control text-label font-semibold text-text-primary"
        title={current.label}
      >
        {current.label}
      </span>
    {/if}
  </nav>
</div>
