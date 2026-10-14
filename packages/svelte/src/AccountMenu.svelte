<script lang="ts">
import ChevronsUpDown from "@lucide/svelte/icons/chevrons-up-down";
import LogOut from "@lucide/svelte/icons/log-out";
import type { Snippet } from "svelte";
import * as DropdownMenu from "./dropdown-menu";
import { controlSizes, menuTrigger } from "./input/styles";

type Props = {
  name: string;
  avatar?: Snippet;
  compact?: boolean;
  disabled?: boolean;
  children?: Snippet;
  onsignout: () => void;
};

let { name, avatar, compact = false, disabled, children, onsignout }: Props = $props();
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}
      <button
        {...props}
        type="button"
        aria-label="Account"
        {disabled}
        data-size="md"
        class={[menuTrigger, compact ? "control-size px-1.5" : controlSizes.md]}
      >
        {@render avatar?.()}
        {#if !compact || !avatar}
          <span class="min-w-0 flex-1 truncate text-left">{name}</span>
          <ChevronsUpDown
            size={14}
            aria-hidden="true"
            class="shrink-0 text-text-muted"
          />
        {/if}
      </button>
    {/snippet}
  </DropdownMenu.Trigger>
  <DropdownMenu.Content
    align={compact ? "end" : "start"}
    side={compact ? "bottom" : "top"}
    class="w-(--bits-dropdown-menu-anchor-width)"
  >
    {@render children?.()}
    <DropdownMenu.Item onSelect={onsignout}>
      <LogOut
        size={14}
        aria-hidden="true"
      />Sign out
    </DropdownMenu.Item>
  </DropdownMenu.Content>
</DropdownMenu.Root>
