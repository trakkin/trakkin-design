<script lang="ts">
import Search from "@lucide/svelte/icons/search";
import X from "@lucide/svelte/icons/x";
import type { Snippet } from "svelte";
import IconButton from "./button/IconButton.svelte";
import TextInput from "./input/TextInput.svelte";
import PageToolbar from "./PageToolbar.svelte";

type Props = {
  label: string;
  searchLabel: string;
  placeholder?: string;
  clearLabel?: string;
  disabled?: boolean;
  value?: string;
  before?: Snippet;
  filters?: Snippet;
  actions?: Snippet;
};

let {
  label,
  searchLabel,
  placeholder = searchLabel,
  clearLabel = "Clear search",
  disabled = false,
  value = $bindable(""),
  before,
  filters,
  actions,
}: Props = $props();

let input = $state<HTMLInputElement>();

function clear() {
  value = "";
  input?.focus();
}
</script>

<PageToolbar {label}>
  {@render before?.()}
  <div class="flex min-w-0 flex-wrap items-center gap-2">
    <div class={["relative w-full min-w-0 sm:w-auto sm:min-w-48 sm:flex-1", actions && "sm:max-w-sm"]}>
      <Search
        aria-hidden="true"
        class="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-text-muted"
        size={14}
      />
      <TextInput
        aria-label={searchLabel}
        {placeholder}
        {disabled}
        class="pr-8 pl-8"
        autocomplete="off"
        onkeydown={(event) => {
          if (event.key !== "Escape" || event.isComposing || !value) return;
          event.preventDefault();
          clear();
        }}
        bind:ref={input}
        bind:value
      />
      {#if value}
        <div class="absolute top-1/2 right-1 -translate-y-1/2">
          <IconButton
            label={clearLabel}
            size="xs"
            variant="ghost"
            icon={X}
            {disabled}
            onclick={clear}
          />
        </div>
      {/if}
    </div>
    {@render filters?.()}
    {#if actions}<div class="ml-auto flex shrink-0 items-center gap-2">{@render actions()}</div>{/if}
  </div>
</PageToolbar>
