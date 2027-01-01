<script lang="ts">
import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
import SearchX from "@lucide/svelte/icons/search-x";
import Button from "./button/Button.svelte";
import EmptyState from "./EmptyState.svelte";

type Props = {
  title: string;
  description?: string;
  clearLabel?: string;
  fill?: boolean;
  /** Where clearing leads, if the filters are part of the address. */
  href?: string;
  onclear?: () => void;
};

let { title, description, clearLabel = "Clear filters", fill = false, href, onclear }: Props = $props();
</script>

<EmptyState
  {title}
  {description}
  {fill}
  icon={SearchX}
  role="status"
>
  {#snippet actions()}
    <Button
      size="sm"
      icon={RotateCcw}
      {href}
      onclick={onclear}
    >
      {clearLabel}
    </Button>
  {/snippet}
</EmptyState>
