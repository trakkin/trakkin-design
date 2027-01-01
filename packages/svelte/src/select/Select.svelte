<script lang="ts">
import Check from "@lucide/svelte/icons/check";
import ChevronsUpDown from "@lucide/svelte/icons/chevrons-up-down";
import { Select as Primitive } from "bits-ui";
import { controlSizes, menuTrigger } from "../input/styles";
import type { SelectProps as Props } from "./types";

let {
  allowDeselect = false,
  ariaInvalid = false,
  ariaLabel,
  autocomplete,
  class: className,
  contentClass,
  controlSize = "md",
  disabled = false,
  items,
  loop = true,
  name,
  onOpenChange,
  onValueChange,
  open = $bindable(false),
  placeholder = "Select an option",
  required = false,
  triggerClass,
  value = $bindable(""),
}: Props = $props();

const selectedItem = $derived(items.find((item) => item.value === value));
</script>

<div class={className}>
  <Primitive.Root
    {allowDeselect}
    {autocomplete}
    {disabled}
    {items}
    {loop}
    {name}
    {onOpenChange}
    {onValueChange}
    {required}
    type="single"
    bind:open
    bind:value
  >
    <Primitive.Trigger
      aria-invalid={ariaInvalid}
      aria-label={ariaLabel}
      title={ariaLabel}
      data-size={controlSize}
      class={[
        menuTrigger,
        "group data-placeholder:text-text-muted",
        selectedItem?.description ? "min-h-10 px-2.5 py-1.5" : controlSizes[controlSize],
        triggerClass,
      ]}
    >
      <span class="min-w-0 flex-1 text-left">
        <Primitive.Value
          class="block truncate"
          {placeholder}
        >
          {#snippet children()}{selectedItem?.label ?? placeholder}{/snippet}
        </Primitive.Value>
        {#if selectedItem?.description}
          <span class="mt-0.5 block truncate text-meta text-text-muted">{selectedItem.description}</span>
        {/if}
      </span>
      <ChevronsUpDown
        aria-hidden="true"
        class="shrink-0 text-text-muted transition-transform duration-(--motion-emphasis) ease-kinetic group-data-[state=open]:rotate-180"
        size={15}
        strokeWidth={2}
      />
    </Primitive.Trigger>

    <Primitive.Portal>
      <Primitive.Content
        class={[
          "menu-content min-w-(--bits-select-anchor-width) origin-(--bits-select-content-transform-origin)",
          contentClass,
        ]}
        collisionPadding={8}
        hideWhenDetached
        sideOffset={4}
        sticky="always"
        strategy="fixed"
        updatePositionStrategy="always"
      >
        <Primitive.Viewport class="max-h-[min(16rem,var(--bits-select-content-available-height))] overflow-y-auto">
          {#each items as item (item.value)}
            <Primitive.Item
              class="menu-item data-selected:text-text-primary"
              disabled={item.disabled}
              label={item.label}
              value={item.value}
            >
              {#snippet children({ selected })}
                <span class="min-w-0 flex-1">
                  <span class="block truncate">{item.label}</span>
                  {#if item.description}<span class="mt-0.5 block truncate text-meta text-text-muted">
                      {item.description}
                    </span>{/if}
                </span>
                {#if selected}
                  <Check
                    aria-hidden="true"
                    class="shrink-0 text-accent"
                    size={14}
                    strokeWidth={2.25}
                  />
                {/if}
              {/snippet}
            </Primitive.Item>
          {/each}
        </Primitive.Viewport>
      </Primitive.Content>
    </Primitive.Portal>
  </Primitive.Root>
</div>
