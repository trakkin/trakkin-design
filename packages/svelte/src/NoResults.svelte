<script lang="ts">
import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
import SearchX from "@lucide/svelte/icons/search-x";
import Button from "./button/Button.svelte";
import EmptyState from "./EmptyState.svelte";

type Props = {
  title: string;
  fill?: boolean;
  onclear: () => void;
  clearLabel?: string;
};

let { title, fill = false, onclear, clearLabel = "Clear filters" }: Props = $props();
</script>

<EmptyState
  {title}
  {fill}
  icon={SearchX}
  role="status"
>
  {#snippet actions()}<Button
      size="sm"
      icon={RotateCcw}
      onclick={onclear}
    >
      {clearLabel}
    </Button>{/snippet}
</EmptyState>
